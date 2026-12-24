-- Modules: Projects and Tasks. These connect every other module.

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 300),
  summary text,
  kind text not null default 'personal' check (kind in ('software', 'ai', 'business', 'content', 'academic', 'personal')),
  status text not null default 'planned' check (status in ('planned', 'active', 'paused', 'completed', 'archived')),
  start_date date,
  end_date date,
  goal_id uuid,
  startup_id uuid,
  url text check (url ~* '^https?://'),
  objectives text,
  notes text,
  is_public boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint dates_in_order check (end_date is null or start_date is null or end_date >= start_date)
);
select private.setup_owned_table('public.projects');
select private.add_ref('public.projects', 'goal_id', 'public.goals');
select private.add_ref('public.projects', 'startup_id', 'public.startups');

-- A milestone belongs to a project or to a goal.
create table public.milestones (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  project_id uuid,
  goal_id uuid,
  title text not null check (char_length(title) between 1 and 300),
  done boolean not null default false,
  due_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint one_parent check (num_nonnulls(project_id, goal_id) = 1)
);
select private.setup_owned_table('public.milestones');
select private.add_ref('public.milestones', 'project_id', 'public.projects', 'cascade');
select private.add_ref('public.milestones', 'goal_id', 'public.goals', 'cascade');

create table public.project_resources (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  project_id uuid not null,
  title text not null check (char_length(title) between 1 and 300),
  kind text not null default 'link' check (kind in ('link', 'document', 'design', 'repository', 'tool', 'other')),
  url text check (url ~* '^https?://'),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
select private.setup_owned_table('public.project_resources');
select private.add_ref('public.project_resources', 'project_id', 'public.projects', 'cascade');

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 500),
  notes text,
  status text not null default 'todo' check (status in ('todo', 'in_progress', 'waiting', 'done')),
  priority text not null default 'normal' check (priority in ('urgent', 'high', 'normal', 'low')),
  category text not null default 'personal' check (category in ('university', 'school', 'business', 'personal', 'learning', 'projects', 'administration')),
  due_date date,
  -- Pinned as a daily priority for this date.
  focus_on date,
  recurrence text check (recurrence in ('daily', 'weekdays', 'weekly', 'biweekly', 'monthly', 'yearly')),
  -- The date the series counts from, so "the 31st" survives February.
  recurrence_anchor date,
  -- The occurrence this one was created from.
  previous_id uuid,
  parent_id uuid check (parent_id <> id),
  project_id uuid,
  goal_id uuid,
  startup_id uuid,
  subject_id uuid,
  application_id uuid,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint subtasks_do_not_recur check (parent_id is null or recurrence is null)
);
select private.setup_owned_table('public.tasks');
select private.add_ref('public.tasks', 'previous_id', 'public.tasks');
select private.add_ref('public.tasks', 'parent_id', 'public.tasks', 'cascade');
select private.add_ref('public.tasks', 'project_id', 'public.projects');
select private.add_ref('public.tasks', 'goal_id', 'public.goals');
select private.add_ref('public.tasks', 'startup_id', 'public.startups');
select private.add_ref('public.tasks', 'subject_id', 'public.subjects');
select private.add_ref('public.tasks', 'application_id', 'public.applications');
create index on public.tasks (owner_id, due_date) where status <> 'done';
create index on public.tasks (owner_id, completed_at desc) where status = 'done';

-- First date in the series that is after both the current occurrence and today.
create function private.next_occurrence(anchor date, current_due date, recurrence text, today date)
returns date language plpgsql immutable set search_path = '' as $$
declare
  floor_date date := greatest(current_due, today);
  candidate date := floor_date;
  n integer := 0;
begin
  if recurrence = 'daily' then return floor_date + 1; end if;
  if recurrence = 'weekdays' then
    loop
      candidate := candidate + 1;
      exit when extract(isodow from candidate) < 6;
    end loop;
    return candidate;
  end if;
  loop
    n := n + 1;
    candidate := case recurrence
      when 'weekly' then anchor + 7 * n
      when 'biweekly' then anchor + 14 * n
      when 'monthly' then (anchor + make_interval(months => n))::date
      when 'yearly' then (anchor + make_interval(years => n))::date
    end;
    if candidate is null then raise exception 'unknown recurrence: %', recurrence; end if;
    exit when candidate > floor_date;
  end loop;
  return candidate;
end $$;
grant execute on function private.next_occurrence(date, date, text, date) to authenticated;

create function private.task_before_write() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.status = 'done' then
    new.completed_at := coalesce(new.completed_at, now());
  else
    new.completed_at := null;
  end if;
  if new.recurrence is null then
    new.recurrence_anchor := null;
  elsif tg_op = 'INSERT' then
    new.recurrence_anchor := coalesce(new.recurrence_anchor, new.due_date);
  elsif new.due_date is distinct from old.due_date or old.recurrence is null then
    new.recurrence_anchor := new.due_date;
  end if;
  return new;
end $$;
create trigger task_before_write before insert or update on public.tasks
  for each row execute function private.task_before_write();

-- Completing a recurring task creates the next occurrence with fresh subtasks.
-- Reopening it removes that occurrence again, unless work on it has started.
create function private.task_after_status() returns trigger
language plpgsql set search_path = '' as $$
declare
  today date;
  next_id uuid;
begin
  if current_setting('app.restoring', true) = 'on' then return null; end if;
  if new.status = 'done' and new.recurrence is not null then
    today := private.local_today();
    insert into public.tasks (owner_id, title, notes, priority, category, due_date, recurrence,
      recurrence_anchor, previous_id, project_id, goal_id, startup_id, subject_id, application_id)
    values (new.owner_id, new.title, new.notes, new.priority, new.category,
      private.next_occurrence(coalesce(new.recurrence_anchor, today), coalesce(new.due_date, today), new.recurrence, today),
      new.recurrence, new.recurrence_anchor, new.id, new.project_id, new.goal_id, new.startup_id,
      new.subject_id, new.application_id)
    returning id into next_id;
    insert into public.tasks (owner_id, title, notes, priority, category, parent_id)
    select s.owner_id, s.title, s.notes, s.priority, s.category, next_id
    from public.tasks s where s.parent_id = new.id order by s.created_at;
  elsif old.status = 'done' then
    delete from public.tasks n where n.previous_id = new.id and n.status = 'todo';
  end if;
  return null;
end $$;
create trigger task_after_status after update of status on public.tasks
  for each row when (old.status is distinct from new.status and (old.status = 'done' or new.status = 'done'))
  execute function private.task_after_status();

-- Subtasks together with what matters about their parent, so they can be found through it.
-- "s.*" is fixed when the view is created: recreate it when tasks gains a column.
create view public.subtasks with (security_invoker = true) as
select s.*, p.status as parent_status, p.project_id as parent_project_id, p.goal_id as parent_goal_id,
  p.startup_id as parent_startup_id, p.subject_id as parent_subject_id, p.application_id as parent_application_id
from public.tasks s join public.tasks p on p.id = s.parent_id;
revoke all on public.subtasks from anon, authenticated;
grant select on public.subtasks to authenticated;

-- Progress is always derived from real work, never typed in by hand.
create view public.project_stats with (security_invoker = true) as
select p.id as project_id, p.owner_id,
  (select count(*)::int from public.tasks t where t.project_id = p.id and t.parent_id is null) as tasks_total,
  (select count(*)::int from public.tasks t where t.project_id = p.id and t.parent_id is null and t.status = 'done') as tasks_done,
  (select count(*)::int from public.milestones m where m.project_id = p.id) as milestones_total,
  (select count(*)::int from public.milestones m where m.project_id = p.id and m.done) as milestones_done
from public.projects p;

create view public.goal_stats with (security_invoker = true) as
select g.id as goal_id, g.owner_id,
  (select count(*)::int from public.milestones m where m.goal_id = g.id) as milestones_total,
  (select count(*)::int from public.milestones m where m.goal_id = g.id and m.done) as milestones_done
from public.goals g;

revoke all on public.project_stats, public.goal_stats from anon, authenticated;
grant select on public.project_stats, public.goal_stats to authenticated;
