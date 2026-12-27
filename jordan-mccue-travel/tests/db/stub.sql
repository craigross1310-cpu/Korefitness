create role anon; create role authenticated;
create schema auth; create schema extensions; create schema tests;
grant usage on schema auth, tests to anon, authenticated;
alter database postgres set search_path = public, extensions;
set search_path = public, extensions;
create table auth.users (id uuid primary key);
create function auth.uid() returns uuid language sql stable as
  $$ select nullif(current_setting('request.uid', true), '')::uuid $$;
-- Supabase's old default: everything granted to the API roles, so the migration must take it away.
alter default privileges in schema public grant all on tables to anon, authenticated;

create function tests.booking(email text, days int, at text, extra jsonb default '{}') returns jsonb language sql as $$
  select jsonb_build_object('email', email, 'full_name', 'Test Person', 'phone', '07700 900000', 'consent', true,
    'journey_type', 'airport_dropoff', 'pickup', 'Glasgow', 'destination', 'Glasgow Airport',
    'travel_date', (now() at time zone 'Europe/London')::date + days, 'pickup_time', at,
    'passengers', 2, 'luggage', 'hand', 'flight_number', null, 'requirements', null) || extra $$;
create function tests.enquiry(email text, extra jsonb default '{}') returns jsonb language sql as $$
  select jsonb_build_object('email', email, 'full_name', 'Test Person', 'phone', '07700 900000', 'consent', true,
    'destinations', jsonb_build_array('Crete'), 'departure_airport', 'Glasgow', 'depart_date', current_date + 30,
    'return_date', current_date + 37, 'adults', 2, 'child_ages', '[]'::jsonb, 'rooms', 1,
    'preferences', '["Luxury"]'::jsonb, 'budget', '1000_2000') || extra $$;
-- Runs a statement and checks that it fails with the expected message.
create function tests.refuses(statement text, expected text) returns void language plpgsql as $$
begin
  begin execute statement;
  exception when others then
    if sqlerrm not like '%' || expected || '%' then raise exception 'wrong error for [%]: %', statement, sqlerrm; end if;
    return;
  end;
  raise exception 'should have been refused: %', statement;
end $$;
