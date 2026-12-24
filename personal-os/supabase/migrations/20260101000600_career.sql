-- Module: Career & Personal Brand
-- is_public marks a row for the optional public portfolio. Everything is private by default.

create table public.skills (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  kind text not null default 'technical' check (kind in ('technical', 'business', 'language', 'creative', 'interpersonal')),
  level text not null default 'beginner' check (level in ('beginner', 'intermediate', 'advanced', 'expert')),
  evidence text,
  is_public boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
select private.setup_owned_table('public.skills');

create table public.certifications (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 300),
  issuer text,
  status text not null default 'in_progress' check (status in ('planned', 'in_progress', 'earned')),
  issued_on date,
  expires_on date,
  url text check (url ~* '^https?://'),
  is_public boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
select private.setup_owned_table('public.certifications');

create table public.achievements (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 300),
  kind text not null default 'award' check (kind in ('award', 'competition', 'publication', 'milestone', 'other')),
  achieved_on date,
  description text,
  is_public boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
select private.setup_owned_table('public.achievements');

create table public.activities (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 300),
  organization text,
  role text,
  start_date date,
  end_date date,
  hours_per_week numeric check (hours_per_week between 0 and 168),
  weeks_per_year smallint check (weeks_per_year between 0 and 52),
  description text,
  is_public boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
select private.setup_owned_table('public.activities');

create table public.experiences (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  role text not null check (char_length(role) between 1 and 300),
  organization text,
  kind text not null default 'job' check (kind in ('job', 'internship', 'freelance', 'volunteer', 'education')),
  location text,
  start_date date,
  end_date date,
  description text,
  is_public boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
select private.setup_owned_table('public.experiences');

create table public.contacts (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 200),
  organization text,
  role text,
  kind text not null default 'peer' check (kind in ('peer', 'mentor', 'teacher', 'recruiter', 'founder', 'client', 'other')),
  email text,
  profile_url text check (profile_url ~* '^https?://'),
  last_contacted_on date,
  follow_up_on date,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
select private.setup_owned_table('public.contacts');

create table public.opportunities (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 300),
  organization text,
  kind text not null default 'internship' check (kind in ('internship', 'job', 'program', 'competition', 'other')),
  status text not null default 'saved' check (status in ('saved', 'applying', 'applied', 'interview', 'offer', 'rejected', 'declined')),
  deadline date,
  location text,
  url text check (url ~* '^https?://'),
  contact_id uuid,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
select private.setup_owned_table('public.opportunities');
select private.add_ref('public.opportunities', 'contact_id', 'public.contacts');
