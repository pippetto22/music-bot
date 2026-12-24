-- Module: Business & Startup Lab

create table public.startups (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 200),
  one_liner text,
  stage text not null default 'idea' check (stage in ('idea', 'validation', 'mvp', 'launch', 'growth', 'paused', 'closed')),
  potential smallint check (potential between 1 and 5),
  website_url text check (website_url ~* '^https?://'),
  currency text not null default 'USD' check (currency ~ '^[A-Z]{3}$'),
  problem text,
  customer_segments text,
  value_proposition text,
  solution text,
  channels text,
  revenue_streams text,
  cost_structure text,
  key_metrics text,
  unfair_advantage text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
select private.setup_owned_table('public.startups');

create table public.competitors (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  startup_id uuid not null,
  name text not null check (char_length(name) between 1 and 200),
  url text check (url ~* '^https?://'),
  threat text not null default 'medium' check (threat in ('low', 'medium', 'high')),
  pricing text,
  strengths text,
  weaknesses text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
select private.setup_owned_table('public.competitors');
select private.add_ref('public.competitors', 'startup_id', 'public.startups', 'cascade');

create table public.customer_profiles (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  startup_id uuid not null,
  name text not null check (char_length(name) between 1 and 200),
  description text,
  goals text,
  pains text,
  willingness_to_pay text,
  where_to_find text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
select private.setup_owned_table('public.customer_profiles');
select private.add_ref('public.customer_profiles', 'startup_id', 'public.startups', 'cascade');

create table public.market_research (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  startup_id uuid,
  title text not null check (char_length(title) between 1 and 300),
  kind text not null default 'desk' check (kind in ('desk', 'interview', 'survey', 'data', 'trend')),
  researched_on date,
  source_url text check (source_url ~* '^https?://'),
  findings text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
select private.setup_owned_table('public.market_research');
select private.add_ref('public.market_research', 'startup_id', 'public.startups', 'cascade');

create table public.experiments (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  startup_id uuid not null,
  title text not null check (char_length(title) between 1 and 300),
  hypothesis text,
  method text,
  success_criteria text,
  result text,
  status text not null default 'planned' check (status in ('planned', 'running', 'validated', 'invalidated', 'inconclusive')),
  started_on date,
  ended_on date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
select private.setup_owned_table('public.experiments');
select private.add_ref('public.experiments', 'startup_id', 'public.startups', 'cascade');

create table public.business_opportunities (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  startup_id uuid,
  title text not null check (char_length(title) between 1 and 300),
  kind text not null default 'market_gap' check (kind in ('market_gap', 'partnership', 'client', 'funding', 'trend', 'other')),
  status text not null default 'spotted' check (status in ('spotted', 'evaluating', 'pursuing', 'won', 'passed')),
  potential smallint check (potential between 1 and 5),
  deadline date,
  source_url text check (source_url ~* '^https?://'),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
select private.setup_owned_table('public.business_opportunities');
select private.add_ref('public.business_opportunities', 'startup_id', 'public.startups');

create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  startup_id uuid not null,
  title text not null check (char_length(title) between 1 and 300),
  kind text not null check (kind in ('revenue', 'expense')),
  amount numeric(14, 2) not null check (amount >= 0),
  occurred_on date not null,
  category text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on column public.transactions.amount is 'In the currency of the startup';
select private.setup_owned_table('public.transactions');
select private.add_ref('public.transactions', 'startup_id', 'public.startups', 'cascade');

create table public.roadmap_items (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  startup_id uuid not null,
  title text not null check (char_length(title) between 1 and 300),
  stage text not null default 'validation' check (stage in ('idea', 'validation', 'mvp', 'launch', 'growth')),
  status text not null default 'planned' check (status in ('planned', 'in_progress', 'done')),
  target_date date,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
select private.setup_owned_table('public.roadmap_items');
select private.add_ref('public.roadmap_items', 'startup_id', 'public.startups', 'cascade');
