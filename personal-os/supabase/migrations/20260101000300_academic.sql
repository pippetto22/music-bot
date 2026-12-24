-- Module: University & Academic Hub

create table public.universities (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 200),
  country text,
  city text,
  program text,
  fit text not null default 'undecided' check (fit in ('undecided', 'reach', 'match', 'safety')),
  status text not null default 'researching' check (status in ('researching', 'shortlisted', 'applying', 'ruled_out')),
  website_url text check (website_url ~* '^https?://'),
  acceptance_rate numeric(5, 2) check (acceptance_rate between 0 and 100),
  annual_cost numeric(14, 2) check (annual_cost >= 0),
  currency text not null default 'USD' check (currency ~ '^[A-Z]{3}$'),
  admission_requirements text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
select private.setup_owned_table('public.universities');

create table public.applications (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  university_id uuid,
  title text not null check (char_length(title) between 1 and 300),
  round text not null default 'regular' check (round in ('early_decision', 'early_action', 'regular', 'rolling', 'ucas', 'other')),
  status text not null default 'not_started' check (status in ('not_started', 'in_progress', 'submitted', 'interview', 'accepted', 'waitlisted', 'rejected', 'withdrawn')),
  deadline date,
  submitted_on date,
  portal_url text check (portal_url ~* '^https?://'),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
select private.setup_owned_table('public.applications');
select private.add_ref('public.applications', 'university_id', 'public.universities');

create table public.application_requirements (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  application_id uuid not null,
  title text not null check (char_length(title) between 1 and 300),
  done boolean not null default false,
  due_date date,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
select private.setup_owned_table('public.application_requirements');
select private.add_ref('public.application_requirements', 'application_id', 'public.applications', 'cascade');

create table public.essays (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  application_id uuid,
  title text not null check (char_length(title) between 1 and 300),
  kind text not null default 'personal_statement' check (kind in ('personal_statement', 'supplemental', 'scholarship', 'other')),
  status text not null default 'brainstorm' check (status in ('brainstorm', 'draft', 'review', 'final')),
  word_limit integer check (word_limit > 0),
  due_date date,
  prompt text,
  content text,
  feedback text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
select private.setup_owned_table('public.essays');
select private.add_ref('public.essays', 'application_id', 'public.applications');

create table public.recommendations (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  application_id uuid,
  recommender text not null check (char_length(recommender) between 1 and 200),
  relationship text,
  email text,
  status text not null default 'to_ask' check (status in ('to_ask', 'asked', 'agreed', 'submitted', 'declined')),
  due_date date,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
select private.setup_owned_table('public.recommendations');
select private.add_ref('public.recommendations', 'application_id', 'public.applications');

create table public.scholarships (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  university_id uuid,
  name text not null check (char_length(name) between 1 and 300),
  provider text,
  amount numeric(14, 2) check (amount >= 0),
  currency text not null default 'USD' check (currency ~ '^[A-Z]{3}$'),
  deadline date,
  status text not null default 'researching' check (status in ('researching', 'preparing', 'submitted', 'awarded', 'rejected')),
  url text check (url ~* '^https?://'),
  eligibility text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
select private.setup_owned_table('public.scholarships');
select private.add_ref('public.scholarships', 'university_id', 'public.universities');

create table public.exams (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 200),
  kind text not null default 'other' check (kind in ('sat', 'toefl', 'ielts', 'act', 'ap', 'language', 'certification', 'other')),
  status text not null default 'preparing' check (status in ('planned', 'preparing', 'registered', 'completed')),
  target_score numeric,
  current_score numeric,
  max_score numeric,
  exam_date date,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
select private.setup_owned_table('public.exams');

create table public.practice_sessions (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  exam_id uuid not null,
  practiced_on date not null,
  kind text not null default 'full_test' check (kind in ('full_test', 'section', 'drill', 'official')),
  score numeric,
  minutes integer check (minutes between 1 and 1440),
  focus text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
select private.setup_owned_table('public.practice_sessions');
select private.add_ref('public.practice_sessions', 'exam_id', 'public.exams', 'cascade');

create table public.subjects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 200),
  term text,
  teacher text,
  status text not null default 'active' check (status in ('active', 'completed')),
  current_grade numeric,
  target_grade numeric,
  max_grade numeric,
  credits numeric check (credits >= 0),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
select private.setup_owned_table('public.subjects');

create table public.study_sessions (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  subject_id uuid,
  topic text not null check (char_length(topic) between 1 and 300),
  studied_on date not null,
  minutes integer not null check (minutes between 1 and 1440),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
select private.setup_owned_table('public.study_sessions');
select private.add_ref('public.study_sessions', 'subject_id', 'public.subjects');

create table public.assignments (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  subject_id uuid,
  title text not null check (char_length(title) between 1 and 300),
  kind text not null default 'homework' check (kind in ('homework', 'essay', 'test', 'presentation', 'lab', 'other')),
  status text not null default 'todo' check (status in ('todo', 'in_progress', 'submitted', 'graded')),
  due_date date,
  grade numeric,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
select private.setup_owned_table('public.assignments');
select private.add_ref('public.assignments', 'subject_id', 'public.subjects');

create table public.learning_resources (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  subject_id uuid,
  title text not null check (char_length(title) between 1 and 300),
  kind text not null default 'website' check (kind in ('book', 'course', 'video', 'article', 'website', 'practice', 'other')),
  status text not null default 'to_start' check (status in ('to_start', 'in_progress', 'finished')),
  url text check (url ~* '^https?://'),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
select private.setup_owned_table('public.learning_resources');
select private.add_ref('public.learning_resources', 'subject_id', 'public.subjects');
