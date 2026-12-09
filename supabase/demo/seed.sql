-- =============================================================================
-- KORE Fitness — demo data (for a demo/staging project only, never production)
--
-- Creates two logins plus 20 sample members, six weeks of class history and
-- upcoming bookings so every screen has something to show:
--   Owner:  owner@kore.test  / KoreOwner123!
--   Member: member@kore.test / KoreMember123!
-- Safe to run more than once: it does nothing if the demo owner already exists.
-- =============================================================================
do $seed$
declare
  v_first text[] := array['Aisha','Callum','Eilidh','Fraser','Isla','Jamie','Kirsty','Lewis','Morven','Niall','Rory','Skye','Euan','Hannah','Ross','Megan','Ewan','Lucy','Andrew','Freya'];
  v_last  text[] := array['MacLeod','Campbell','Stewart','Robertson','Murray','Reid','Fraser','Ross','Morrison','Kerr','Grant','Hamilton','Scott','Paterson','Watson','Young','Mitchell','Gray','Hughes','Wallace'];
  v_slugs text[] := array['kore-unlimited','kore-unlimited','kore-four','kore-three','kore-four','kore-three'];
  v_owner uuid; v_member uuid; v_id uuid; v_sub uuid; v_plan record; v_ids uuid[] := '{}';
  v_day date; v_iso int; v_t time; v_times time[]; v_cap int; v_sess uuid; v_starts timestamptz; v_n int; v_sched uuid;
  i int; m int; d int; k int; r record;
  v_today date := (now() at time zone 'Europe/London')::date;
begin
  if exists (select 1 from auth.users where email = 'owner@kore.test') then
    raise notice 'Demo data already present — nothing to do.';
    return;
  end if;

  create temporary table _demo_users (email text, pw text, name text, id uuid) on commit drop;
  insert into _demo_users values ('owner@kore.test', 'KoreOwner123!', 'KORE Owner', gen_random_uuid()),
                                 ('member@kore.test', 'KoreMember123!', 'Jamie Robertson', gen_random_uuid());
  for i in 1..20 loop
    insert into _demo_users values (lower(v_first[i] || '.' || v_last[i]) || '@kore.test', 'KoreMember123!', v_first[i] || ' ' || v_last[i], gen_random_uuid());
  end loop;

  insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
                          raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
                          confirmation_token, recovery_token, email_change_token_new, email_change)
  select '00000000-0000-0000-0000-000000000000', u.id, 'authenticated', 'authenticated', u.email,
         extensions.crypt(u.pw, extensions.gen_salt('bf')), now(),
         '{"provider":"email","providers":["email"]}', jsonb_build_object('full_name', u.name),
         now() - interval '150 days', now(), '', '', '', ''
    from _demo_users u;

  insert into auth.identities (id, provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  select gen_random_uuid(), u.id::text, u.id,
         jsonb_build_object('sub', u.id::text, 'email', u.email, 'email_verified', true),
         'email', now(), now(), now()
    from _demo_users u;

  select id into v_owner from _demo_users where email = 'owner@kore.test';
  select id into v_member from _demo_users where email = 'member@kore.test';
  update public.profiles set role = 'admin' where id = v_owner;
  update public.profiles set phone = '07700 900123' where id = v_member;

  insert into public.subscriptions (user_id, plan_id, status, provider, price_pence, started_at, current_period_end)
  select v_member, id, 'active', 'manual', price_pence, now() - interval '120 days', now() + interval '18 days'
    from public.membership_plans where slug = 'kore-four';

  -- 20 sample members with memberships and payment history.
  for i in 1..20 loop
    select id into v_id from _demo_users where email = lower(v_first[i] || '.' || v_last[i]) || '@kore.test';
    v_ids := v_ids || v_id;
    select * into v_plan from public.membership_plans where slug = v_slugs[((i - 1) % 6) + 1];
    insert into public.subscriptions (user_id, plan_id, status, provider, price_pence, started_at, cancel_at_period_end, canceled_at)
    values (v_id, v_plan.id,
            (case when i = 8 then 'past_due' when i = 14 then 'canceled' else 'active' end)::public.subscription_status,
            'manual', v_plan.price_pence, now() - make_interval(days => 20 + i * 9), i = 5,
            case when i = 14 then now() - interval '5 days' end)
    returning id into v_sub;
    for m in 0..2 loop
      insert into public.payments (user_id, subscription_id, amount_pence, status, description, billing_reason, paid_at, created_at)
      values (v_id, v_sub, v_plan.price_pence,
              (case when i = 8 and m = 0 then 'failed' else 'paid' end)::public.payment_status,
              'Monthly membership', case when m = 2 then 'subscription_create' else 'subscription_cycle' end,
              case when i = 8 and m = 0 then null else now() - make_interval(days => 2 + m * 30 + i) end,
              now() - make_interval(days => 2 + m * 30 + i));
    end loop;
  end loop;

  -- Six weeks of past classes with attendance (for history and charts).
  for d in 1..42 loop
    v_day := v_today - d;
    v_iso := extract(isodow from v_day)::int;
    continue when v_iso = 7;
    v_times := case when v_iso = 6 then array['08:30'::time]
                    when v_iso in (2, 4) then array['05:45'::time, '06:45', '18:00']
                    else array['05:45'::time, '06:45'] end;
    foreach v_t in array v_times loop
      v_cap := case when v_iso = 6 then 30 else 16 end;
      v_starts := (v_day + v_t) at time zone 'Europe/London';
      select id into v_sched from public.class_schedules
       where weekday = v_iso and start_time = v_t order by created_at limit 1;
      insert into public.class_sessions (class_id, schedule_id, session_date, starts_at, ends_at, capacity)
      values ('00000000-0000-4000-8000-000000000001', v_sched, v_day, v_starts,
              v_starts + make_interval(mins => case when v_iso = 6 then 60 else 45 end), v_cap)
      on conflict do nothing
      returning id into v_sess;
      continue when v_sess is null;
      v_n := least(20, floor(v_cap * (0.45 + ((d * 7 + v_iso) % 5) / 10.0))::int);
      k := 0;
      for r in select u from unnest(v_ids) u order by random() limit v_n loop
        k := k + 1;
        insert into public.bookings (session_id, user_id, status, booked_at)
        values (v_sess, r.u, (case when k % 9 = 0 then 'no_show' else 'attended' end)::public.booking_status, v_starts - interval '2 days');
      end loop;
      if d < 21 and random() > 0.4 then
        insert into public.bookings (session_id, user_id, status, booked_at)
        values (v_sess, v_member, 'attended', v_starts - interval '2 days') on conflict do nothing;
      end if;
    end loop;
  end loop;

  -- Upcoming bookings, respecting each member's plan and status.
  perform public.generate_sessions(28);
  i := 0;
  for r in select id, capacity from public.class_sessions
            where starts_at > now() and status = 'scheduled' order by starts_at limit 14 loop
    i := i + 1;
    v_n := case when i = 2 then r.capacity else floor(r.capacity * (0.3 + (i % 4) * 0.15))::int end;
    insert into public.bookings (session_id, user_id, source)
    select r.id, u, 'admin'
      from unnest(v_ids) u
     where public.booking_ineligibility_reason(u, r.id) is null
     limit v_n;
  end loop;

  -- Don't email anyone about demo data.
  update public.notifications set status = 'skipped' where status = 'pending';
  raise notice 'Demo data ready. Owner: owner@kore.test / KoreOwner123!  Member: member@kore.test / KoreMember123!';
end
$seed$;
