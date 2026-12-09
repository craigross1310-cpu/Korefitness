-- =============================================================================
-- KORE Fitness — core schema
-- =============================================================================
-- All class times are stored as timestamptz and interpreted in Europe/London.
-- Weekdays use ISO numbering: 1 = Monday … 7 = Sunday.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
create type public.user_role as enum ('member', 'admin');
create type public.account_status as enum ('active', 'suspended');
create type public.subscription_status as enum (
  'incomplete', 'incomplete_expired', 'trialing', 'active',
  'past_due', 'canceled', 'unpaid', 'paused'
);
create type public.session_status as enum ('scheduled', 'cancelled');
create type public.booking_status as enum ('confirmed', 'cancelled', 'attended', 'no_show');
create type public.waitlist_status as enum ('waiting', 'promoted', 'cancelled', 'expired');
create type public.payment_status as enum ('pending', 'paid', 'failed', 'refunded', 'void');
create type public.notification_status as enum ('pending', 'processing', 'sent', 'failed', 'skipped');
create type public.notification_channel as enum ('email', 'sms');

-- ---------------------------------------------------------------------------
-- updated_at helper
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Profiles (one per auth user)
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text not null default '',
  phone text,
  emergency_contact_name text,
  emergency_contact_phone text,
  role public.user_role not null default 'member',
  status public.account_status not null default 'active',
  stripe_customer_id text unique,
  notify_email boolean not null default true,
  notify_sms boolean not null default false,
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index profiles_email_idx on public.profiles (lower(email));
create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Membership plans
-- ---------------------------------------------------------------------------
create table public.membership_plans (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  tagline text,
  description text,
  price_pence integer not null check (price_pence >= 0),
  currency text not null default 'gbp',
  billing_interval text not null default 'month' check (billing_interval in ('month', 'year')),
  features text[] not null default '{}',
  -- Access rules: either every scheduled class, or only classes on these ISO weekdays.
  access_all_classes boolean not null default false,
  allowed_weekdays smallint[] not null default '{}',
  pt_sessions_per_month integer not null default 0 check (pt_sessions_per_month >= 0),
  is_featured boolean not null default false,
  is_active boolean not null default true, -- open to new sign-ups
  sort_order integer not null default 0,
  stripe_product_id text,
  stripe_price_id text, -- price used for NEW subscriptions
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint allowed_weekdays_valid check (allowed_weekdays <@ array[1,2,3,4,5,6,7]::smallint[])
);
create trigger membership_plans_updated_at before update on public.membership_plans
  for each row execute function public.set_updated_at();

-- Every Stripe price ever used for a plan. Lets webhooks map any historical
-- price back to its plan, and keeps a record of price changes.
create table public.plan_prices (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.membership_plans (id) on delete cascade,
  stripe_price_id text not null unique,
  amount_pence integer not null,
  currency text not null default 'gbp',
  is_current boolean not null default true,
  created_at timestamptz not null default now()
);
create index plan_prices_plan_idx on public.plan_prices (plan_id);

-- ---------------------------------------------------------------------------
-- Subscriptions
-- ---------------------------------------------------------------------------
create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  plan_id uuid not null references public.membership_plans (id),
  status public.subscription_status not null,
  provider text not null default 'stripe' check (provider in ('stripe', 'manual')),
  stripe_subscription_id text unique,
  stripe_price_id text,
  price_pence integer,
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  canceled_at timestamptz,
  ended_at timestamptz,
  started_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index subscriptions_user_idx on public.subscriptions (user_id, status);
create index subscriptions_plan_idx on public.subscriptions (plan_id, status);
create trigger subscriptions_updated_at before update on public.subscriptions
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Classes, recurring schedules and concrete sessions
-- ---------------------------------------------------------------------------
create table public.classes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  default_duration_minutes integer not null default 45 check (default_duration_minutes > 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger classes_updated_at before update on public.classes
  for each row execute function public.set_updated_at();

-- A recurring weekly slot. Sessions are generated from these.
create table public.class_schedules (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes (id) on delete restrict,
  weekday smallint not null check (weekday between 1 and 7),
  start_time time not null,
  duration_minutes integer not null default 45 check (duration_minutes between 5 and 600),
  capacity integer not null check (capacity between 1 and 500),
  effective_from date not null default current_date,
  effective_until date,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint schedule_dates_valid check (effective_until is null or effective_until >= effective_from)
);
create index class_schedules_weekday_idx on public.class_schedules (weekday, start_time);
create trigger class_schedules_updated_at before update on public.class_schedules
  for each row execute function public.set_updated_at();

-- An individual, bookable occurrence of a class.
create table public.class_sessions (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes (id) on delete restrict,
  schedule_id uuid references public.class_schedules (id) on delete set null,
  session_date date not null, -- local (Europe/London) date
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  capacity integer not null check (capacity between 1 and 500),
  booked_count integer not null default 0 check (booked_count >= 0),
  waitlist_count integer not null default 0 check (waitlist_count >= 0),
  status public.session_status not null default 'scheduled',
  is_one_off boolean not null default false,
  title text, -- optional override of the class name (e.g. one-off specials)
  notes text,
  cancellation_reason text,
  cancelled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint session_times_valid check (ends_at > starts_at)
);
create unique index class_sessions_schedule_date_uidx
  on public.class_sessions (schedule_id, session_date) where schedule_id is not null;
create index class_sessions_starts_idx on public.class_sessions (starts_at);
create trigger class_sessions_updated_at before update on public.class_sessions
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Bookings & waiting lists
-- ---------------------------------------------------------------------------
create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.class_sessions (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  status public.booking_status not null default 'confirmed',
  source text not null default 'member' check (source in ('member', 'admin', 'waitlist')),
  booked_at timestamptz not null default now(),
  cancelled_at timestamptz,
  cancelled_by text check (cancelled_by in ('member', 'admin', 'system')),
  cancellation_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
-- A member can hold at most one live booking per session (prevents duplicates).
create unique index bookings_one_live_per_member
  on public.bookings (session_id, user_id) where status <> 'cancelled';
create index bookings_user_idx on public.bookings (user_id, status);
create index bookings_session_idx on public.bookings (session_id, status);
create trigger bookings_updated_at before update on public.bookings
  for each row execute function public.set_updated_at();

create table public.waitlist_entries (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.class_sessions (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  status public.waitlist_status not null default 'waiting',
  created_at timestamptz not null default now(),
  promoted_at timestamptz,
  cancelled_at timestamptz,
  notified_at timestamptz
);
create unique index waitlist_one_per_member
  on public.waitlist_entries (session_id, user_id) where status = 'waiting';
create index waitlist_session_idx on public.waitlist_entries (session_id, status, created_at);
create index waitlist_user_idx on public.waitlist_entries (user_id, status);

-- ---------------------------------------------------------------------------
-- Payments (mirrors Stripe invoices — never card details)
-- ---------------------------------------------------------------------------
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete set null,
  subscription_id uuid references public.subscriptions (id) on delete set null,
  stripe_invoice_id text unique,
  stripe_payment_intent_id text,
  amount_pence integer not null default 0,
  currency text not null default 'gbp',
  status public.payment_status not null default 'pending',
  description text,
  billing_reason text,
  hosted_invoice_url text,
  invoice_pdf_url text,
  failure_message text,
  period_start timestamptz,
  period_end timestamptz,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index payments_user_idx on public.payments (user_id, created_at desc);
create index payments_status_idx on public.payments (status, created_at desc);
create trigger payments_updated_at before update on public.payments
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Notifications outbox (email now, SMS-ready)
-- ---------------------------------------------------------------------------
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete cascade,
  type text not null,
  channel public.notification_channel not null default 'email',
  payload jsonb not null default '{}'::jsonb,
  status public.notification_status not null default 'pending',
  attempts integer not null default 0,
  last_error text,
  dedupe_key text unique,
  scheduled_for timestamptz not null default now(),
  sent_at timestamptz,
  read_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index notifications_queue_idx on public.notifications (status, scheduled_for);
create index notifications_user_idx on public.notifications (user_id, created_at desc);
create trigger notifications_updated_at before update on public.notifications
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Gym settings (single row, editable by the owner)
-- ---------------------------------------------------------------------------
create table public.gym_settings (
  id smallint primary key default 1 check (id = 1),
  gym_name text not null default 'KORE Fitness',
  tagline text,
  about text,
  contact_email text,
  phone text,
  whatsapp_number text,
  address_line1 text,
  address_line2 text,
  city text,
  postcode text,
  google_maps_url text,
  instagram_url text not null default 'https://www.instagram.com/korefitnessglasgow/',
  instagram_handle text not null default 'korefitnessglasgow',
  booking_window_days integer not null default 14 check (booking_window_days between 1 and 90),
  cancellation_cutoff_minutes integer not null default 0 check (cancellation_cutoff_minutes between 0 and 2880),
  waitlist_auto_promote_cutoff_minutes integer not null default 120
    check (waitlist_auto_promote_cutoff_minutes between 0 and 2880),
  sessions_generated_through date,
  updated_at timestamptz not null default now()
);
create trigger gym_settings_updated_at before update on public.gym_settings
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Stripe webhook idempotency
-- ---------------------------------------------------------------------------
create table public.stripe_events (
  id text primary key,
  type text not null,
  received_at timestamptz not null default now(),
  processed_at timestamptz
);
