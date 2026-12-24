-- Backup and restore. Both discover tables from the catalog (anything in public with an
-- owner_id), so new modules are included without touching this file.
-- They run as the caller, so Row Level Security still decides what is readable and writable.

create function private.owned_tables() returns setof text
language sql stable set search_path = '' as $$
  select c.relname::text
  from pg_catalog.pg_class c
  join pg_catalog.pg_attribute a on a.attrelid = c.oid and a.attname = 'owner_id' and not a.attisdropped
  where c.relnamespace = 'public'::regnamespace and c.relkind = 'r'
  order by c.relname
$$;
grant execute on function private.owned_tables() to authenticated;

create function public.export_backup() returns jsonb
language plpgsql stable set search_path = '' as $$
declare
  t text;
  rows jsonb;
  tables jsonb := '{}';
begin
  if auth.uid() is null then raise exception 'not authenticated' using errcode = '42501'; end if;
  for t in select private.owned_tables() loop
    execute format('select coalesce(jsonb_agg(to_jsonb(x)), ''[]'') from public.%I x where owner_id = $1', t)
      into rows using auth.uid();
    tables := tables || jsonb_build_object(t, rows);
  end loop;
  return jsonb_build_object('format', 'personal-os-backup', 'version', 1, 'exported_at', now(), 'tables', tables);
end $$;

-- Merges a backup into the current account: rows with the same id are overwritten, others are
-- added, nothing is deleted. All or nothing.
create function public.restore_backup(backup jsonb) returns jsonb
language plpgsql set search_path = '' as $$
declare
  me uuid := auth.uid();
  t text;
  key_col text;
  cols text;
  updates text;
  rows jsonb;
  n integer;
  restored jsonb := '{}';
begin
  if me is null then raise exception 'not authenticated' using errcode = '42501'; end if;
  if backup ->> 'format' is distinct from 'personal-os-backup' or (backup ->> 'version') is distinct from '1'
     or jsonb_typeof(backup -> 'tables') is distinct from 'object' then
    raise exception 'This file is not a Personal OS backup' using errcode = '22023';
  end if;
  perform set_config('app.restoring', 'on', true);
  set constraints all deferred;

  for t in select private.owned_tables() loop
    rows := backup -> 'tables' -> t;
    continue when rows is null or jsonb_typeof(rows) <> 'array' or jsonb_array_length(rows) = 0;
    key_col := case when t = 'profiles' then 'owner_id' else 'id' end;
    -- Whoever restores becomes the owner, whatever the file says.
    select jsonb_agg(r || jsonb_build_object('owner_id', me)) into rows from jsonb_array_elements(rows) r;
    -- Only columns the file has, so older backups pick up defaults for newer columns.
    select string_agg(format('%I', a.attname), ', '),
           string_agg(format('%1$I = excluded.%1$I', a.attname), ', ') filter (where a.attname not in ('id', 'owner_id'))
      into cols, updates
    from pg_catalog.pg_attribute a
    where a.attrelid = format('public.%I', t)::regclass and a.attnum > 0 and not a.attisdropped
      and a.attgenerated = ''
      and exists (select 1 from jsonb_array_elements(rows) r where r ? a.attname);
    execute format(
      'insert into public.%1$I (%2$s) select %2$s from jsonb_populate_recordset(null::public.%1$I, $1)
       on conflict (%3$I) do update set %4$s', t, cols, key_col, updates) using rows;
    get diagnostics n = row_count;
    restored := restored || jsonb_build_object(t, n);
  end loop;

  set constraints all immediate;
  perform set_config('app.restoring', 'off', true);
  return restored;
end $$;

revoke all on function public.export_backup(), public.restore_backup(jsonb) from public, anon;
grant execute on function public.export_backup(), public.restore_backup(jsonb) to authenticated;

-- Public portfolio. The only thing in the system an anonymous visitor can read.
-- It returns nothing unless the owner switched the page on, only rows marked public,
-- and only the columns listed here. Contacts, notes and the rest can never leak
-- because no anonymous table access exists.
create function public.get_public_portfolio(slug text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'display_name', p.display_name, 'headline', p.headline, 'bio', p.bio, 'location', p.location,
    'contact_email', p.contact_email, 'website_url', p.website_url,
    'linkedin_url', p.linkedin_url, 'github_url', p.github_url,
    'projects', (select coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'title', x.title, 'summary', x.summary,
        'kind', x.kind, 'url', x.url, 'start_date', x.start_date, 'end_date', x.end_date)
        order by x.start_date desc nulls last), '[]') from public.projects x where x.owner_id = p.owner_id and x.is_public),
    'experiences', (select coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'role', x.role, 'organization', x.organization,
        'kind', x.kind, 'location', x.location, 'start_date', x.start_date, 'end_date', x.end_date, 'description', x.description)
        order by x.start_date desc nulls last), '[]') from public.experiences x where x.owner_id = p.owner_id and x.is_public),
    'activities', (select coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'title', x.title, 'organization', x.organization,
        'role', x.role, 'start_date', x.start_date, 'end_date', x.end_date, 'description', x.description)
        order by x.start_date desc nulls last), '[]') from public.activities x where x.owner_id = p.owner_id and x.is_public),
    'achievements', (select coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'title', x.title, 'kind', x.kind,
        'achieved_on', x.achieved_on, 'description', x.description)
        order by x.achieved_on desc nulls last), '[]') from public.achievements x where x.owner_id = p.owner_id and x.is_public),
    'certifications', (select coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'title', x.title, 'issuer', x.issuer,
        'issued_on', x.issued_on, 'url', x.url)
        order by x.issued_on desc nulls last), '[]') from public.certifications x where x.owner_id = p.owner_id and x.is_public and x.status = 'earned'),
    'skills', (select coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'name', x.name, 'kind', x.kind, 'level', x.level)
        order by x.name), '[]') from public.skills x where x.owner_id = p.owner_id and x.is_public)
  )
  from public.profiles p
  where p.public_enabled and p.public_slug = get_public_portfolio.slug
$$;
revoke all on function public.get_public_portfolio(text) from public;
grant execute on function public.get_public_portfolio(text) to anon, authenticated;
