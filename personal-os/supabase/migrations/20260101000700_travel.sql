-- Module: Travel & Experiences

create table public.trips (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 300),
  destination text,
  country text,
  -- Unused by the interface today; here so a map can be added without a migration.
  latitude numeric(9, 6) check (latitude between -90 and 90),
  longitude numeric(9, 6) check (longitude between -180 and 180),
  status text not null default 'wishlist' check (status in ('wishlist', 'planning', 'booked', 'completed')),
  start_date date,
  end_date date,
  budget numeric(14, 2) check (budget >= 0),
  currency text not null default 'EUR' check (currency ~ '^[A-Z]{3}$'),
  rating smallint check (rating between 1 and 5),
  plan text,
  experience text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint dates_in_order check (end_date is null or start_date is null or end_date >= start_date)
);
select private.setup_owned_table('public.trips');

create table public.itinerary_items (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  trip_id uuid not null,
  title text not null check (char_length(title) between 1 and 300),
  day date,
  start_time time,
  location text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
select private.setup_owned_table('public.itinerary_items');
select private.add_ref('public.itinerary_items', 'trip_id', 'public.trips', 'cascade');

create table public.reservations (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  trip_id uuid not null,
  title text not null check (char_length(title) between 1 and 300),
  kind text not null default 'other' check (kind in ('flight', 'train', 'accommodation', 'car', 'activity', 'other')),
  status text not null default 'to_book' check (status in ('to_book', 'booked', 'cancelled')),
  starts_on date,
  ends_on date,
  confirmation_code text,
  url text check (url ~* '^https?://'),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
select private.setup_owned_table('public.reservations');
select private.add_ref('public.reservations', 'trip_id', 'public.trips', 'cascade');

create table public.trip_expenses (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  trip_id uuid not null,
  title text not null check (char_length(title) between 1 and 300),
  kind text not null default 'other' check (kind in ('transport', 'accommodation', 'food', 'activities', 'shopping', 'other')),
  amount numeric(14, 2) not null check (amount >= 0),
  spent_on date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on column public.trip_expenses.amount is 'In the currency of the trip';
select private.setup_owned_table('public.trip_expenses');
select private.add_ref('public.trip_expenses', 'trip_id', 'public.trips', 'cascade');

create table public.trip_documents (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  trip_id uuid not null,
  title text not null check (char_length(title) between 1 and 300),
  done boolean not null default false,
  expires_on date,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
select private.setup_owned_table('public.trip_documents');
select private.add_ref('public.trip_documents', 'trip_id', 'public.trips', 'cascade');
