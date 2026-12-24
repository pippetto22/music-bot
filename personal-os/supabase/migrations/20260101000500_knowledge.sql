-- Module: Knowledge Vault

create table public.notes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 300),
  content text,
  kind text not null default 'note' check (kind in ('note', 'article', 'book', 'course', 'video', 'business', 'marketing', 'technical', 'vocabulary', 'research')),
  tags text[] not null default '{}',
  source_url text check (source_url ~* '^https?://'),
  author text,
  is_favorite boolean not null default false,
  subject_id uuid,
  project_id uuid,
  startup_id uuid,
  excerpt text generated always as (left(coalesce(content, ''), 280)) stored,
  search_text text generated always as (lower(title || ' ' || coalesce(content, ''))) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
select private.setup_owned_table('public.notes');
select private.add_ref('public.notes', 'subject_id', 'public.subjects');
select private.add_ref('public.notes', 'project_id', 'public.projects');
select private.add_ref('public.notes', 'startup_id', 'public.startups');
create index on public.notes using gin (search_text extensions.gin_trgm_ops);
create index on public.notes using gin (tags);
create index on public.notes (owner_id, updated_at desc);

-- Notes link to each other by title: [[Title]]. Renaming a note updates every link to it.
create function private.note_renamed() returns trigger
language plpgsql set search_path = '' as $$
begin
  if current_setting('app.restoring', true) = 'on' then return null; end if;
  update public.notes n
  set content = replace(n.content, '[[' || old.title || ']]', '[[' || new.title || ']]')
  where n.owner_id = new.owner_id and strpos(n.content, '[[' || old.title || ']]') > 0;
  return null;
end $$;
create trigger note_renamed after update of title on public.notes
  for each row when (old.title is distinct from new.title)
  execute function private.note_renamed();
