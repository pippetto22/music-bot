-- Foundation: helpers that every module migration builds on.
--
-- Every user-owned table goes through private.setup_owned_table(), so security
-- is applied the same way everywhere and cannot be forgotten halfway.

create extension if not exists pg_trgm with schema extensions;

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

-- Keeps updated_at current. Skipped during a restore so original dates survive.
create function private.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  if current_setting('app.restoring', true) is distinct from 'on' then
    new.updated_at := now();
  end if;
  return new;
end $$;

-- Applies ownership, Row Level Security, privileges and triggers to a table that has
-- (id uuid, owner_id uuid, created_at, updated_at).
create function private.setup_owned_table(t regclass) returns void
language plpgsql set search_path = '' as $$
declare
  tname text := (select relname from pg_catalog.pg_class where oid = t);
begin
  execute format('alter table %s enable row level security', t);
  execute format('revoke all on %s from anon, authenticated', t);
  execute format('grant select, insert, update, delete on %s to authenticated', t);
  execute format(
    'create policy "owner only" on %s for all to authenticated
       using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()))', t);
  -- Target for the composite foreign keys created by private.add_ref().
  execute format('alter table %s add constraint %I unique (owner_id, id)', t, tname || '_owner_id_id_key');
  execute format(
    'create trigger touch_updated_at before update on %s
       for each row execute function private.touch_updated_at()', t);
end $$;

-- Adds a reference that includes owner_id, so a row can only ever point at another row
-- of the same owner. (Plain foreign keys bypass RLS and would allow cross-account links.)
create function private.add_ref(t regclass, col text, target regclass, on_delete text default 'set null')
returns void language plpgsql set search_path = '' as $$
declare
  tname text := (select relname from pg_catalog.pg_class where oid = t);
  action text := case on_delete
    when 'cascade' then 'cascade'
    when 'set null' then format('set null (%I)', col)
  end;
begin
  if action is null then raise exception 'unsupported on_delete: %', on_delete; end if;
  execute format(
    'alter table %s add constraint %I foreign key (owner_id, %I) references %s (owner_id, id)
       on delete %s deferrable initially immediate',
    t, tname || '_' || col || '_fkey', col, target, action);
  execute format('create index on %s (owner_id, %I)', t, col);
end $$;

revoke all on all functions in schema private from public;

-- ---------------------------------------------------------------------------
-- Profile: one row per account, created automatically at sign-up.
-- ---------------------------------------------------------------------------
create table public.profiles (
  owner_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  display_name text not null default '' check (char_length(display_name) <= 120),
  headline text check (char_length(headline) <= 200),
  bio text check (char_length(bio) <= 4000),
  location text check (char_length(location) <= 120),
  contact_email text check (char_length(contact_email) <= 254),
  website_url text check (website_url ~* '^https?://'),
  linkedin_url text check (linkedin_url ~* '^https?://'),
  github_url text check (github_url ~* '^https?://'),
  -- null until the first visit, when the browser's zone is saved.
  timezone text check (char_length(timezone) <= 64),
  week_starts_on smallint not null default 1 check (week_starts_on in (0, 1)),
  public_enabled boolean not null default false,
  public_slug text unique check (public_slug ~ '^[a-z0-9](?:[a-z0-9-]{1,38})[a-z0-9]$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint public_needs_slug check (not public_enabled or public_slug is not null)
);
alter table public.profiles enable row level security;
revoke all on public.profiles from anon, authenticated;
grant select, insert, update on public.profiles to authenticated;
create policy "owner only" on public.profiles for all to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create trigger touch_updated_at before update on public.profiles
  for each row execute function private.touch_updated_at();

create function private.create_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (owner_id, display_name)
  values (new.id, left(coalesce(new.raw_user_meta_data ->> 'display_name', ''), 120));
  return new;
end $$;
revoke all on function private.create_profile() from public;
create trigger create_profile after insert on auth.users
  for each row execute function private.create_profile();

-- Today's date where the user lives.
create function private.local_today() returns date
language sql stable set search_path = '' as $$
  select (now() at time zone coalesce(
    (select p.timezone from public.profiles p where p.owner_id = auth.uid()), 'UTC'))::date
$$;
grant execute on function private.local_today() to authenticated;
