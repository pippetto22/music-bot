-- Module: Goals & personal development

create table public.goals (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 300),
  description text,
  why text,
  horizon text not null default 'short' check (horizon in ('short', 'medium', 'long')),
  area text not null default 'personal' check (area in ('education', 'business', 'career', 'learning', 'health', 'finance', 'travel', 'personal')),
  status text not null default 'active' check (status in ('active', 'paused', 'achieved', 'dropped')),
  target_date date,
  metric_unit text,
  metric_start numeric not null default 0,
  metric_current numeric,
  metric_target numeric,
  parent_id uuid check (parent_id <> id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
select private.setup_owned_table('public.goals');
select private.add_ref('public.goals', 'parent_id', 'public.goals');

create table public.habits (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  goal_id uuid,
  target_per_week smallint not null default 7 check (target_per_week between 1 and 7),
  status text not null default 'active' check (status in ('active', 'paused')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
select private.setup_owned_table('public.habits');
select private.add_ref('public.habits', 'goal_id', 'public.goals');

create table public.habit_logs (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  habit_id uuid not null,
  logged_on date not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (habit_id, logged_on)
);
select private.setup_owned_table('public.habit_logs');
select private.add_ref('public.habit_logs', 'habit_id', 'public.habits', 'cascade');

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  kind text not null default 'weekly' check (kind in ('weekly', 'monthly')),
  period_start date not null,
  wins text,
  challenges text,
  lessons text,
  next_focus text,
  satisfaction smallint check (satisfaction between 1 and 5),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (owner_id, kind, period_start)
);
select private.setup_owned_table('public.reviews');
