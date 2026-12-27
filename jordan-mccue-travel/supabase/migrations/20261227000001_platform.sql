-- Jordan McCue Travel & Transport: platform schema
--
-- Anything bookable is a "resource" and anything that occupies it is a
-- "reservation". Today there is one resource (the vehicle). Later phases can
-- add other kinds of resource without changing the tables below.
-- See docs/architecture.md.

create extension if not exists btree_gist with schema extensions;

-- ---------------------------------------------------------------- people --

create table public.admin_users (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  full_name  text not null default '',
  created_at timestamptz not null default now()
);

create table public.customers (
  id         uuid primary key default gen_random_uuid(),
  email      text not null unique check (email = lower(email) and char_length(email) between 5 and 200),
  full_name  text not null check (char_length(full_name) between 2 and 100),
  phone      text not null check (char_length(phone) between 10 and 30),
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------- resources --

create table public.resources (
  id         uuid primary key default gen_random_uuid(),
  kind       text not null check (kind in ('vehicle')),
  name       text not null,
  capacity   int  not null check (capacity > 0),
  is_active  boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.availability_hours (
  resource_id  uuid not null references public.resources (id) on delete cascade,
  weekday      int not null check (weekday between 0 and 6), -- 0 = Monday
  is_open      boolean not null default true,
  from_minutes int not null check (from_minutes between 0 and 1440),
  to_minutes   int not null check (to_minutes between 0 and 1440),
  primary key (resource_id, weekday),
  check (from_minutes <= to_minutes)
);

create table public.availability_blocks (
  id           uuid primary key default gen_random_uuid(),
  resource_id  uuid not null references public.resources (id) on delete cascade,
  on_date      date not null,
  from_minutes int not null check (from_minutes between 0 and 1440),
  to_minutes   int not null check (to_minutes between 0 and 1440),
  reason       text not null default '' check (char_length(reason) <= 120),
  created_at   timestamptz not null default now(),
  check (from_minutes < to_minutes)
);
create index on public.availability_blocks (resource_id, on_date);

-- ------------------------------------------------------ holiday enquiries --

create table public.holiday_enquiries (
  id                  uuid primary key default gen_random_uuid(),
  reference           text not null unique,
  customer_id         uuid not null references public.customers (id) on delete cascade,
  status              text not null default 'new'
                      check (status in ('new', 'contacted', 'quote_sent', 'booked', 'not_proceeding')),
  -- contact details as given with this enquiry
  full_name           text not null check (char_length(full_name) between 2 and 100),
  phone               text not null check (char_length(phone) between 10 and 30),
  destinations        text[] not null default '{}' check (cardinality(destinations) <= 8),
  open_to_suggestions boolean not null default false,
  departure_airport   text not null check (char_length(departure_airport) between 1 and 80),
  depart_date         date not null,
  return_date         date not null,
  dates_flexible      boolean not null default false,
  flexibility         text check (flexibility in ('3_days', '1_week', '2_weeks', 'month')),
  adults              int not null check (adults between 1 and 20),
  children            int not null default 0 check (children between 0 and 12),
  child_ages          int[] not null default '{}' check (cardinality(child_ages) <= 12),
  rooms               int not null check (rooms between 1 and 12),
  preferences         text[] not null default '{}' check (cardinality(preferences) <= 12),
  preference_other    text not null default '' check (char_length(preference_other) <= 200),
  budget              text not null
                      check (budget in ('under_1000', '1000_2000', '2000_3000', '3000_5000', '5000_7500', '7500_plus')),
  budget_flexible     boolean not null default false,
  requirements        text not null default '' check (char_length(requirements) <= 1000),
  anything_else       text not null default '' check (char_length(anything_else) <= 1000),
  wants_transfer      boolean not null default false,
  consented_at        timestamptz not null default now(),
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  check (return_date > depart_date),
  check (open_to_suggestions or cardinality(destinations) > 0)
);
create index on public.holiday_enquiries (customer_id);
create index on public.holiday_enquiries (created_at desc);

-- ------------------------------------------------------ transfer bookings --

create table public.transfer_bookings (
  id                   uuid primary key default gen_random_uuid(),
  reference            text not null unique,
  customer_id          uuid not null references public.customers (id) on delete cascade,
  resource_id          uuid not null references public.resources (id),
  status               text not null default 'requested'
                       check (status in ('requested', 'confirmed', 'completed', 'declined', 'cancelled')),
  full_name            text not null check (char_length(full_name) between 2 and 100),
  phone                text not null check (char_length(phone) between 10 and 30),
  journey_type         text not null
                       check (journey_type in ('airport_dropoff', 'airport_pickup', 'return_transfer', 'chauffeur', 'other')),
  occasion             text not null default '' check (char_length(occasion) <= 60),
  pickup               text not null check (char_length(pickup) between 3 and 160),
  destination          text not null check (char_length(destination) between 3 and 160),
  travel_date          date not null,
  pickup_time          time not null,
  hours                int check (hours between 2 and 12),
  return_date          date,
  return_time          time,
  passengers           int not null check (passengers >= 1),
  child_seats          int not null default 0 check (child_seats >= 0),
  luggage              text not null check (luggage in ('hand', 'one_each', 'more', 'bulky')),
  flight_number        text not null default '' check (char_length(flight_number) <= 12),
  return_flight_number text not null default '' check (char_length(return_flight_number) <= 12),
  requirements         text not null default '' check (char_length(requirements) <= 1000),
  consented_at         timestamptz not null default now(),
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now(),
  check (child_seats <= passengers),
  check (journey_type <> 'chauffeur' or hours is not null),
  check (journey_type <> 'return_transfer'
         or (return_date is not null and return_time is not null
             and return_date + return_time > travel_date + pickup_time))
);
create index on public.transfer_bookings (customer_id);
create index on public.transfer_bookings (travel_date);

-- The time a booking holds a resource (one row per leg). The exclusion
-- constraint is what makes a double booking impossible, even when two people
-- press the button in the same instant. Times are UK local.
create table public.reservations (
  id                uuid primary key default gen_random_uuid(),
  resource_id       uuid not null references public.resources (id),
  booking_id        uuid not null references public.transfer_bookings (id) on delete cascade,
  period            tsrange not null check (not isempty(period)),
  is_active         boolean not null default true,
  external_event_id text, -- for a future calendar sync
  constraint reservations_no_overlap
    exclude using gist (resource_id with =, period with &&) where (is_active)
);
create index on public.reservations (booking_id);

-- ------------------------------------------------------ messages and notes --

create table public.contact_messages (
  id           uuid primary key default gen_random_uuid(),
  customer_id  uuid not null references public.customers (id) on delete cascade,
  full_name    text not null check (char_length(full_name) between 2 and 100),
  phone        text not null check (char_length(phone) between 10 and 30),
  topic        text not null check (char_length(topic) between 1 and 80),
  message      text not null check (char_length(message) between 10 and 2000),
  handled      boolean not null default false,
  consented_at timestamptz not null default now(),
  created_at   timestamptz not null default now()
);
create index on public.contact_messages (customer_id);

create table public.internal_notes (
  id         uuid primary key default gen_random_uuid(),
  enquiry_id uuid references public.holiday_enquiries (id) on delete cascade,
  booking_id uuid references public.transfer_bookings (id) on delete cascade,
  author_id  uuid default auth.uid() references auth.users (id) on delete set null,
  body       text not null check (char_length(btrim(body)) between 1 and 2000),
  created_at timestamptz not null default now(),
  check (num_nonnulls(enquiry_id, booking_id) = 1)
);
create index on public.internal_notes (enquiry_id);
create index on public.internal_notes (booking_id);

create function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;
create trigger touch before update on public.holiday_enquiries for each row execute function public.touch_updated_at();
create trigger touch before update on public.transfer_bookings for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------- helpers --

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admin_users where user_id = (select auth.uid()));
$$;

create function public.make_reference(prefix text) returns text
language sql volatile set search_path = '' as $$
  select prefix || '-' || string_agg(substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789', 1 + floor(random() * 31)::int, 1), '')
  from generate_series(1, 6);
$$;

create function public.the_vehicle() returns uuid
language sql stable security definer set search_path = '' as $$
  select id from public.resources where kind = 'vehicle' and is_active order by created_at limit 1;
$$;

-- Finds or creates the customer, and stops one address flooding the inbox.
create function public.customer_for(p jsonb) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_email text := lower(btrim(p ->> 'email'));
  v_id uuid;
begin
  if v_email is null or v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'invalid_email';
  end if;
  insert into public.customers (email, full_name, phone)
  values (v_email, btrim(p ->> 'full_name'), btrim(p ->> 'phone'))
  on conflict (email) do nothing;
  select id into v_id from public.customers where email = v_email;

  if (select count(*) from public.holiday_enquiries where customer_id = v_id and created_at > now() - interval '1 hour')
   + (select count(*) from public.transfer_bookings where customer_id = v_id and created_at > now() - interval '1 hour')
   + (select count(*) from public.contact_messages where customer_id = v_id and created_at > now() - interval '1 hour') >= 6
  then
    raise exception 'too_many_requests';
  end if;
  return v_id;
end $$;

-- --------------------------------------------------------- public actions --

create function public.submit_holiday_enquiry(p jsonb) returns text
language plpgsql security definer set search_path = '' as $$
declare
  r public.holiday_enquiries;
begin
  if (p ->> 'consent')::boolean is not true then raise exception 'consent_required'; end if;
  r := jsonb_populate_record(null::public.holiday_enquiries, p);
  if r.depart_date < (now() at time zone 'Europe/London')::date then raise exception 'date_in_past'; end if;

  insert into public.holiday_enquiries (
    reference, customer_id, full_name, phone, destinations, open_to_suggestions, departure_airport,
    depart_date, return_date, dates_flexible, flexibility, adults, children, child_ages, rooms,
    preferences, preference_other, budget, budget_flexible, requirements, anything_else, wants_transfer)
  values (
    public.make_reference('HL'), public.customer_for(p), btrim(r.full_name), btrim(r.phone),
    coalesce(r.destinations, '{}'), coalesce(r.open_to_suggestions, false), r.departure_airport,
    r.depart_date, r.return_date, coalesce(r.dates_flexible, false), r.flexibility,
    r.adults, coalesce(r.children, 0), coalesce(r.child_ages, '{}'), r.rooms,
    coalesce(r.preferences, '{}'), coalesce(r.preference_other, ''), r.budget, coalesce(r.budget_flexible, false),
    coalesce(r.requirements, ''), coalesce(r.anything_else, ''), coalesce(r.wants_transfer, false))
  returning * into r;
  return r.reference;
end $$;

-- Minutes the vehicle is held for one leg. Keep in step with
-- journeyMinutes() in src/lib/availability.ts.
create function public.journey_minutes(p_type text, p_hours int) returns int
language sql immutable set search_path = '' as $$
  select case when p_type = 'chauffeur' then p_hours * 60 + 30 else 150 end;
$$;

-- Holds the vehicle for every leg of a booking, or raises 'slot_taken'.
create function public.hold_booking(p_booking uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  b public.transfer_bookings;
  v_start timestamp;
  v_period tsrange;
begin
  select * into strict b from public.transfer_bookings where id = p_booking;
  foreach v_start in array array_remove(array[
      b.travel_date + b.pickup_time,
      case when b.journey_type = 'return_transfer' then b.return_date + b.return_time end], null)
  loop
    v_period := tsrange(v_start, v_start + make_interval(mins => public.journey_minutes(b.journey_type, b.hours)));
    if exists (
      select 1 from public.availability_blocks x
      where x.resource_id = b.resource_id
        and tsrange(x.on_date + make_interval(mins => x.from_minutes), x.on_date + make_interval(mins => x.to_minutes)) && v_period
    ) then
      raise exception 'slot_taken';
    end if;
    insert into public.reservations (resource_id, booking_id, period) values (b.resource_id, b.id, v_period);
  end loop;
exception when exclusion_violation then
  raise exception 'slot_taken';
end $$;

create function public.submit_transfer_booking(p jsonb) returns text
language plpgsql security definer set search_path = '' as $$
declare
  r public.transfer_bookings;
  v_vehicle uuid := public.the_vehicle();
  v_now timestamp := now() at time zone 'Europe/London';
  v_start timestamp;
  v_minutes int;
begin
  if (p ->> 'consent')::boolean is not true then raise exception 'consent_required'; end if;
  r := jsonb_populate_record(null::public.transfer_bookings, p);
  if r.passengers > (select capacity from public.resources where id = v_vehicle) then
    raise exception 'too_many_passengers';
  end if;
  if r.journey_type <> 'return_transfer' then r.return_date := null; r.return_time := null; end if;
  if r.journey_type <> 'chauffeur' then r.hours := null; end if;

  foreach v_start in array array_remove(array[r.travel_date + r.pickup_time, r.return_date + r.return_time], null) loop
    v_minutes := extract(hour from v_start) * 60 + extract(minute from v_start);
    if v_start < v_now + interval '12 hours' or v_start::date > v_now::date + 180
       or v_minutes % 30 <> 0
       or not exists (
         select 1 from public.availability_hours h
         where h.resource_id = v_vehicle and h.is_open
           and h.weekday = extract(isodow from v_start) - 1
           and v_minutes between h.from_minutes and h.to_minutes)
    then
      raise exception 'slot_taken';
    end if;
  end loop;

  insert into public.transfer_bookings (
    reference, customer_id, resource_id, full_name, phone, journey_type, occasion, pickup, destination,
    travel_date, pickup_time, hours, return_date, return_time, passengers, child_seats, luggage,
    flight_number, return_flight_number, requirements)
  values (
    public.make_reference('TR'), public.customer_for(p), v_vehicle, btrim(r.full_name), btrim(r.phone),
    r.journey_type, coalesce(r.occasion, ''), btrim(r.pickup), btrim(r.destination),
    r.travel_date, r.pickup_time, r.hours, r.return_date, r.return_time, r.passengers, coalesce(r.child_seats, 0),
    r.luggage, coalesce(r.flight_number, ''), coalesce(r.return_flight_number, ''), coalesce(r.requirements, ''))
  returning * into r;

  perform public.hold_booking(r.id);
  return r.reference;
end $$;

create function public.submit_contact_message(p jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if (p ->> 'consent')::boolean is not true then raise exception 'consent_required'; end if;
  insert into public.contact_messages (customer_id, full_name, phone, topic, message)
  values (public.customer_for(p), btrim(p ->> 'full_name'), btrim(p ->> 'phone'), p ->> 'topic', btrim(p ->> 'message'));
end $$;

-- When the vehicle is busy, with nothing about who has booked it or why.
create function public.vehicle_busy()
returns table (on_date date, from_minutes int, to_minutes int)
language sql stable security definer set search_path = '' as $$
  select lower(period)::date,
         (extract(epoch from lower(period) - lower(period)::date::timestamp) / 60)::int,
         (extract(epoch from upper(period) - lower(period)::date::timestamp) / 60)::int
  from public.reservations
  where is_active and resource_id = public.the_vehicle()
    and upper(period) > (now() at time zone 'Europe/London')::date - 1
  union all
  select b.on_date, b.from_minutes, b.to_minutes
  from public.availability_blocks b
  where b.resource_id = public.the_vehicle() and b.on_date >= (now() at time zone 'Europe/London')::date - 1;
$$;

-- ---------------------------------------------------------- owner actions --

create function public.set_booking_status(p_id uuid, p_status text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_current text;
begin
  if not public.is_admin() then raise exception 'not_allowed'; end if;
  select status into v_current from public.transfer_bookings where id = p_id for update;
  if not coalesce(case v_current
      when 'requested' then p_status in ('confirmed', 'declined')
      when 'confirmed' then p_status in ('completed', 'cancelled')
      when 'declined'  then p_status = 'requested'
      when 'cancelled' then p_status = 'requested'
    end, false)
  then
    raise exception 'invalid_status_change';
  end if;

  update public.transfer_bookings set status = p_status where id = p_id;
  if p_status in ('declined', 'cancelled') then
    delete from public.reservations where booking_id = p_id; -- frees the time
  elsif p_status = 'requested' then
    perform public.hold_booking(p_id); -- reopening: take the time back if it is still free
  end if;
end $$;

-- Opens part of a day again, trimming or splitting any block that covers it.
create function public.clear_time(p_date date, p_from int, p_to int) returns void
language plpgsql security definer set search_path = '' as $$
declare
  b record;
begin
  if not public.is_admin() then raise exception 'not_allowed'; end if;
  for b in
    delete from public.availability_blocks
    where resource_id = public.the_vehicle() and on_date = p_date and from_minutes < p_to and to_minutes > p_from
    returning *
  loop
    insert into public.availability_blocks (resource_id, on_date, from_minutes, to_minutes, reason)
    select b.resource_id, b.on_date, part.f, part.t, b.reason
    from (values (b.from_minutes, p_from), (p_to, b.to_minutes)) as part (f, t)
    where part.f < part.t;
  end loop;
end $$;

create function public.block_time(p_date date, p_from int, p_to int, p_reason text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'not_allowed'; end if;
  perform public.clear_time(p_date, p_from, p_to);
  insert into public.availability_blocks (resource_id, on_date, from_minutes, to_minutes, reason)
  values (public.the_vehicle(), p_date, p_from, p_to, coalesce(p_reason, ''));
end $$;

-- --------------------------------------------------------------- security --

alter table public.admin_users         enable row level security;
alter table public.customers           enable row level security;
alter table public.resources           enable row level security;
alter table public.availability_hours  enable row level security;
alter table public.availability_blocks enable row level security;
alter table public.holiday_enquiries   enable row level security;
alter table public.transfer_bookings   enable row level security;
alter table public.reservations        enable row level security;
alter table public.contact_messages    enable row level security;
alter table public.internal_notes      enable row level security;

-- Visitors have no table access at all beyond the opening hours. They write
-- only through the submit_* functions above.
create policy "hours are public" on public.availability_hours for select to anon, authenticated using (true);

create policy "own admin row"     on public.admin_users         for select to authenticated using (user_id = (select auth.uid()));
create policy "admins: customers" on public.customers           for select to authenticated using ((select public.is_admin()));
create policy "admins: resources" on public.resources           for select to authenticated using ((select public.is_admin()));
create policy "admins: hours"     on public.availability_hours  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admins: blocks"    on public.availability_blocks for select to authenticated using ((select public.is_admin()));
create policy "admins: enquiries" on public.holiday_enquiries   for select to authenticated using ((select public.is_admin()));
create policy "admins: enquiry status" on public.holiday_enquiries for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admins: bookings"  on public.transfer_bookings   for select to authenticated using ((select public.is_admin()));
create policy "admins: reservations" on public.reservations     for select to authenticated using ((select public.is_admin()));
create policy "admins: messages"  on public.contact_messages    for select to authenticated using ((select public.is_admin()));
create policy "admins: message handled" on public.contact_messages for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admins: read notes" on public.internal_notes     for select to authenticated using ((select public.is_admin()));
create policy "admins: add notes"  on public.internal_notes     for insert to authenticated
  with check ((select public.is_admin()) and author_id = (select auth.uid()));

revoke all on all tables in schema public from anon, authenticated;
grant select on public.availability_hours to anon, authenticated;
grant select on public.admin_users, public.customers, public.resources, public.availability_blocks,
  public.holiday_enquiries, public.transfer_bookings, public.reservations, public.contact_messages,
  public.internal_notes to authenticated;
grant update (is_open, from_minutes, to_minutes) on public.availability_hours to authenticated;
grant update (status) on public.holiday_enquiries to authenticated;
grant update (handled) on public.contact_messages to authenticated;
grant insert (enquiry_id, booking_id, body) on public.internal_notes to authenticated;

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.submit_holiday_enquiry(jsonb), public.submit_transfer_booking(jsonb),
  public.submit_contact_message(jsonb), public.vehicle_busy() to anon, authenticated;
grant execute on function public.the_vehicle() to authenticated;
grant execute on function public.is_admin(), public.set_booking_status(uuid, text),
  public.block_time(date, int, int, text), public.clear_time(date, int, int) to authenticated;

-- ------------------------------------------------------------ first set-up --

with vehicle as (
  insert into public.resources (kind, name, capacity) values ('vehicle', 'Ford Tourneo (9 seats)', 8) returning id
)
insert into public.availability_hours (resource_id, weekday, is_open, from_minutes, to_minutes)
select vehicle.id, d, true, 240, 1320 from vehicle, generate_series(0, 6) d;
