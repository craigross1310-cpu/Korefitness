-- =============================================================================
-- Kore Fitness & Nutrition — demo data (for a demo/staging project only, never production)
--
-- Creates two logins plus 48 sample members with a year of 4-weekly
-- memberships and payments, nine weeks of class attendance, upcoming bookings, goals and
-- weekly check-ins, so every screen in every package has something to show:
--   Owner:  owner@kore.test  / KoreOwner123!
--   Member: member@kore.test / KoreMember123!
--
-- The members behave like real ones: each trains a few times a week, some
-- classes are busier than others, a few have drifted away (so churn alerts
-- have something to find) and five have already left.
-- Safe to run more than once: it does nothing if the demo owner already exists.
-- =============================================================================
do $seed$
declare
  v_owner uuid; v_jamie uuid; r record; v_sess uuid; v_starts timestamptz; v_day date; v_iso int; v_t time;
  d int; w int; g1 uuid; g2 uuid; g3 uuid; g4 uuid; g5 uuid; v_ci uuid;
  v_today date := (now() at time zone 'Europe/London')::date;
  v_week date := public.london_week_start();
begin
  if exists (select 1 from auth.users where email = 'owner@kore.test') then
    raise notice 'Demo data already present — nothing to do.';
    return;
  end if;
  perform setseed(0.31);

  -- pattern: s steady · L lapsed (no class for `param` days) · d declining ·
  --          c cancelling · p payment failing · n new, slow start ·
  --          q stopped check-ins · x left `param` days ago
  create temporary table _m (
    i int, first text, last text, slug text, tenure int, freq numeric, pattern text, param int,
    id uuid default gen_random_uuid(), plan_id uuid, price int, all_days boolean, days smallint[],
    class_ids uuid[], per_week int,
    weight numeric, started timestamptz, ended timestamptz, months int, sub_id uuid
  ) on commit drop;
  insert into _m (i, first, last, slug, tenure, freq, pattern, param) values
    ( 0, 'Jamie',    'Robertson', 'kore-four',      122, 3,   's', 0),
    ( 1, 'Aisha',    'MacLeod',   'kore-unlimited', 380, 4,   's', 0),
    ( 2, 'Callum',   'Campbell',  'kore-unlimited', 341, 5,   's', 0),
    ( 3, 'Eilidh',   'Stewart',   'kore-four',      302, 3,   'L', 26),
    ( 4, 'Fraser',   'Gillespie', 'kore-three',     271, 2,   's', 0),
    ( 5, 'Isla',     'Murray',    'kore-four',      249, 3,   'c', 0),
    ( 6, 'Kirsty',   'Fraser',    'kore-unlimited', 233, 4,   's', 0),
    ( 7, 'Lewis',    'Rennie',    'kore-unlimited', 212, 4,   'p', 0),
    ( 8, 'Morven',   'Morrison',  'kore-three',     198, 2.5, 's', 0),
    ( 9, 'Niall',    'Kerr',      'kore-four',      187, 3,   's', 0),
    (10, 'Rory',     'Grant',     'kore-unlimited', 181, 3,   'L', 13),
    (11, 'Skye',     'Hamilton',  'kore-four',      172, 3,   's', 0),
    (12, 'Euan',     'Scott',     'kore-unlimited', 158, 5,   's', 0),
    (13, 'Hannah',   'Paterson',  'kore-three',     151, 3,   'd', 0),
    (14, 'Ross',     'Watson',    'kore-unlimited', 262, 3,   'x', 40),
    (15, 'Megan',    'Young',     'kore-four',      143, 3,   's', 0),
    (16, 'Ewan',     'Mitchell',  'kore-unlimited', 133, 4,   'L', 31),
    (17, 'Lucy',     'Gray',      'kore-three',     121, 2,   's', 0),
    (18, 'Andrew',   'Hughes',    'kore-four',      114, 3,   's', 0),
    (19, 'Freya',    'Wallace',   'kore-unlimited', 104, 4,   's', 0),
    (20, 'Ailsa',    'Anderson',  'kore-four',       96, 3.5, 'd', 0),
    (21, 'Gregor',   'Burns',     'kore-unlimited',  89, 4,   's', 0),
    (22, 'Catriona', 'Docherty',  'kore-three',      84, 2,   's', 0),
    (23, 'Duncan',   'Ferguson',  'kore-four',       77, 3,   'q', 0),
    (24, 'Mhairi',   'Henderson', 'kore-unlimited',  69, 4,   's', 0),
    (25, 'Struan',   'Johnston',  'kore-four',       61, 3,   's', 0),
    (26, 'Iona',     'Kennedy',   'kore-unlimited',  52, 4.5, 's', 0),
    (27, 'Kieran',   'Lindsay',   'kore-three',      41, 2,   's', 0),
    (28, 'Shona',    'McKenzie',  'kore-four',       33, 3,   's', 0),
    (29, 'Hamish',   'Munro',     'kore-unlimited',  27, 3,   'n', 0),
    (30, 'Rachel',   'Nicol',     'kore-four',       19, 3,   's', 0),
    (31, 'Connor',   'Ogilvie',   'kore-unlimited',  12, 3,   's', 0),
    (32, 'Amy',      'Simpson',   'kore-three',       8, 2,   's', 0),
    (33, 'Blair',    'Thomson',   'kore-unlimited', 300, 3,   'x', 158),
    (34, 'Zara',     'Urquhart',  'kore-four',      205, 2,   'x', 96),
    (35, 'Fiona',    'Buchanan',  'kore-three',     163, 2,   'x', 71),
    (36, 'Daniel',   'Reid',      'kore-four',      221, 2,   'x', 12),
    (37, 'Abbie',    'Baird',     'kore-unlimited', 365, 4,   's', 0),
    (38, 'Brodie',   'Cowan',     'kore-unlimited', 318, 3.5, 's', 0),
    (39, 'Cara',     'Dunn',      'kore-unlimited', 276, 4,   's', 0),
    (40, 'Dougie',   'Forbes',    'kore-unlimited', 229, 3,   's', 0),
    (41, 'Erin',     'Gordon',    'kore-four',      190, 2.5, 's', 0),
    (42, 'Finlay',   'Innes',     'kore-unlimited', 164, 4,   's', 0),
    (43, 'Gemma',    'Laing',     'kore-unlimited', 137, 3.5, 's', 0),
    (44, 'Harris',   'McBride',   'kore-three',     108, 2,   's', 0),
    (45, 'Katie',    'Pollock',   'kore-unlimited',  82, 4,   's', 0),
    (46, 'Liam',     'Russell',   'kore-unlimited',  58, 3.5, 's', 0),
    (47, 'Orla',     'Sinclair',  'kore-four',       37, 3,   's', 0),
    (48, 'Sean',     'Tait',      'kore-unlimited',  15, 3,   's', 0);

  -- How popular each regular class is (relative), used to vary class fill.
  create temporary table _slot (iso int, t time, w numeric, cls uuid) on commit drop;
  insert into _slot (iso, t, w) values
    (1, '05:45', 0.7), (1, '06:45', 1.2), (1, '18:00', 2.4),
    (2, '05:45', 0.5), (2, '06:45', 0.8), (2, '18:00', 1.5),
    (3, '05:45', 0.7), (3, '06:45', 1.1),
    (4, '05:45', 0.5), (4, '06:45', 0.8), (4, '18:00', 1.3),
    (5, '05:45', 0.4), (5, '12:00', 0.9),
    (6, '08:30', 2.8);
  update _slot s set cls = x.class_id
    from public.class_schedules x where x.weekday = s.iso and x.start_time = s.t and x.is_active;

  update _m m set plan_id = p.id, price = p.price_pence, all_days = p.access_all_classes, days = p.allowed_weekdays,
                  class_ids = p.allowed_class_ids, per_week = p.sessions_per_week,
                  started = date_trunc('minute', now() - make_interval(days => m.tenure, hours => 3 + m.i % 7)),
                  ended = case when m.pattern = 'x' then date_trunc('minute', now() - make_interval(days => m.param, hours => 5)) end
    from public.membership_plans p where p.slug = m.slug;
  -- `months` counts whole 4-week billing blocks since joining.
  update _m m set weight = (select sum(s.w) from _slot s where m.all_days or s.cls = any (m.class_ids)),
                  months = floor(extract(epoch from (coalesce(m.ended, now()) - m.started)) / (28 * 86400))::int;

  -- Logins (members sign in with the same demo password).
  insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
                          raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
                          confirmation_token, recovery_token, email_change_token_new, email_change)
  select '00000000-0000-0000-0000-000000000000', u.id, 'authenticated', 'authenticated', u.email,
         extensions.crypt(u.pw, extensions.gen_salt('bf')), u.at,
         '{"provider":"email","providers":["email"]}', jsonb_build_object('full_name', u.name),
         u.at, now(), '', '', '', ''
    from (select gen_random_uuid() as id, 'owner@kore.test' as email, 'KoreOwner123!' as pw, 'KORE Owner' as name,
                 now() - interval '400 days' as at
          union all
          select m.id, case when m.i = 0 then 'member@kore.test' else lower(m.first || '.' || m.last) || '@kore.test' end,
                 'KoreMember123!', m.first || ' ' || m.last, m.started - interval '1 day'
            from _m m) u;

  insert into auth.identities (id, provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  select gen_random_uuid(), u.id::text, u.id,
         jsonb_build_object('sub', u.id::text, 'email', u.email, 'email_verified', true),
         'email', now(), u.created_at, now()
    from auth.users u where u.email like '%@kore.test'
     and not exists (select 1 from auth.identities x where x.user_id = u.id);

  select id into v_owner from auth.users where email = 'owner@kore.test';
  select id into v_jamie from _m where i = 0;
  update public.profiles set role = 'admin' where id = v_owner;
  update public.profiles p set created_at = m.started - interval '1 day',
                               phone = case when m.i = 0 then '07700 900123'
                                            when m.i % 3 <> 1 then '07700 900' || lpad((200 + m.i)::text, 3, '0') end
    from _m m where p.id = m.id;

  -- Memberships: five members have left, one is cancelling, one has a failed payment.
  update _m m set sub_id = gen_random_uuid();
  insert into public.subscriptions (id, user_id, plan_id, status, provider, price_pence, started_at, created_at,
                                    current_period_start, current_period_end, cancel_at_period_end, canceled_at, ended_at)
  select m.sub_id, m.id, m.plan_id,
         (case m.pattern when 'x' then 'canceled' when 'p' then 'past_due' else 'active' end)::public.subscription_status,
         'manual', m.price, m.started, m.started,
         m.started + make_interval(days => 28 * m.months), m.started + make_interval(days => 28 * (m.months + 1)),
         m.pattern = 'c', m.ended, m.ended
    from _m m;

  -- One payment every four weeks since each member joined.
  insert into public.payments (user_id, subscription_id, amount_pence, status, description, billing_reason, paid_at, created_at)
  select m.id, m.sub_id, m.price,
         (case when m.pattern = 'p' and g = m.months then 'failed' else 'paid' end)::public.payment_status,
         'Membership (4 weeks)', case when g = 0 then 'subscription_create' else 'subscription_cycle' end,
         case when m.pattern = 'p' and g = m.months then null else m.started + make_interval(days => 28 * g) end,
         m.started + make_interval(days => 28 * g)
    from _m m, generate_series(0, m.months) g
   where m.started + make_interval(days => 28 * g) <= coalesce(m.ended, now());

  -- Nine weeks of past classes with attendance.
  for d in 1..63 loop
    v_day := v_today - d;
    v_iso := extract(isodow from v_day)::int;
    continue when v_iso = 7;
    for r in select s.t, s.w, s.cls, cs.id as sched, cs.capacity, cs.duration_minutes
               from _slot s
               left join lateral (select x.id, x.capacity, x.duration_minutes
                                    from public.class_schedules x
                                   where x.weekday = s.iso and x.start_time = s.t and x.is_active order by x.created_at limit 1) cs on true
              where s.iso = v_iso loop
      v_starts := (v_day + r.t) at time zone 'Europe/London';
      insert into public.class_sessions (class_id, schedule_id, session_date, starts_at, ends_at, capacity)
      values (coalesce(r.cls, '00000000-0000-4000-8000-000000000001'), r.sched, v_day, v_starts,
              v_starts + make_interval(mins => coalesce(r.duration_minutes, 60)), coalesce(r.capacity, 16))
      on conflict do nothing
      returning id into v_sess;
      continue when v_sess is null;
      insert into public.bookings (session_id, user_id, status, booked_at, source)
      select v_sess, a.id, (case when random() < 0.04 then 'no_show' else 'attended' end)::public.booking_status,
             v_starts - make_interval(hours => 6 + (random() * 60)::int), 'member'
        from (select m.id
                from _m m
               where m.started <= v_starts and (m.ended is null or m.ended > v_starts)
                 and (m.all_days or r.cls = any (m.class_ids))
                 and (m.per_week is null or (select count(*) from public.bookings b join public.class_sessions x on x.id = b.session_id
                                               where b.user_id = m.id and x.session_date between v_day - (v_iso - 1) and v_day - (v_iso - 1) + 6) < m.per_week)
                 and not (m.pattern = 'L' and d <= m.param)
                 and not (m.pattern = 'n' and d <= 12)
                 and random() < (case when m.pattern = 'd' and d <= 28 then m.freq * 0.4
                                      when m.pattern = 'c' and d <= 28 then 0.7
                                      when m.pattern = 'n' then 1.2
                                      else m.freq end) * r.w / m.weight
               order by random()
               limit coalesce(r.capacity, 16)) a;
    end loop;
  end loop;

  -- Upcoming bookings for the next eight days, respecting each member's plan.
  perform public.generate_sessions(28);
  for r in select cs.id, cs.capacity, cs.starts_at, extract(isodow from (cs.starts_at at time zone 'Europe/London'))::int as iso
             from public.class_sessions cs
            where cs.starts_at > now() and cs.starts_at < now() + interval '8 days' and cs.status = 'scheduled'
            order by cs.starts_at loop
    insert into public.bookings (session_id, user_id, source, booked_at)
    select r.id, a.id, 'member', least(now(), r.starts_at - interval '3 days')
      from (select m.id
              from _m m join _slot s on s.iso = r.iso and s.t = (r.starts_at at time zone 'Europe/London')::time
             where m.pattern not in ('x', 'L', 'n', 'c')
               and public.booking_ineligibility_reason(m.id, r.id) is null
               and (m.i = 0 and r.iso in (1, 3) or random() < (case when m.pattern = 'd' then 0.6 else m.freq end) * s.w / m.weight * 0.85)
             order by (m.i = 0) desc, random()
             limit r.capacity) a;
  end loop;

  -- Jamie's goals and six weeks of check-ins (this week left open for the demo).
  insert into public.member_goals (user_id, title, category, unit, start_value, current_value, target_value, lower_is_better, target_date, created_at)
  values (v_jamie, 'Deadlift 100 kg', 'strength', 'kg', 70, 85, 100, false, v_today + 70, v_week - 45) returning id into g1;
  insert into public.member_goals (user_id, title, category, unit, start_value, current_value, target_value, lower_is_better, target_date, created_at)
  values (v_jamie, 'Average 8,000 steps a day', 'habit', 'steps', 5200, 7900, 8000, false, v_today + 40, v_week - 45) returning id into g2;
  insert into public.member_goals (user_id, title, category, unit, start_value, current_value, target_value, lower_is_better, target_date, created_at)
  values (v_jamie, '5k in under 25 minutes', 'fitness', 'min', 28.5, 26.4, 25, true, v_today + 90, v_week - 45) returning id into g3;
  insert into public.member_goals (user_id, title, category, unit, start_value, current_value, target_value, lower_is_better, created_at)
  values (v_jamie, 'Train 3 times a week for 8 weeks', 'habit', 'weeks', 0, 6, 8, false, v_week - 45) returning id into g4;
  insert into public.member_goals (user_id, title, category, unit, start_value, current_value, target_value, status, achieved_at, created_at)
  values (v_jamie, 'Hold a 2-minute deep squat', 'mobility', 'sec', 45, 120, 120, 'achieved', ((v_week - 15) + time '19:40') at time zone 'Europe/London', v_week - 45) returning id into g5;

  for r in select * from (values
      (6, 6100, 3, 1.5, 3, 83.6, 72.5, 28.1, 'Got back into a routine: three sessions this week.', 'Lower back felt tight after deadlifts.',
          'Great start Jamie. Drop the deadlift back to 70 for a week and focus on bracing. I''ll show you on Monday.', 60),
      (5, 6500, 4, 1.8, 3, 83.1, 75.0, 27.8, 'Back felt fine. Hit 75 kg for 5.', 'Sleep has been poor with work.',
          'Nice work. On short-sleep nights swap the 05:45 for 06:45, it still counts. Aim for protein at breakfast.', 90),
      (4, 7000, 5, 2.0, 3, 82.9, 77.5, 27.5, 'Ran 5k in 27:30 on Saturday.', null,
          'That''s a minute off already. Five protein days is a big jump, keep it going.', 75),
      (3, 6800, 3, 2.0, 2, 82.4, 80.0, 27.0, 'Deep squat hold for 2 minutes, done!', 'Ate badly over the weekend.',
          'Huge, that''s a goal ticked. One weekend doesn''t undo a good week; back to normal on Monday.', 50),
      (2, 7600, 5, 2.4, 3, 82.0, 82.5, 26.8, 'Deadlift 82.5 felt smooth.', 'Knees a bit sore after Saturday.',
          'Good. Five minutes on the bike before Saturday''s class, and tell me if it sticks around.', 110),
      (1, 7900, 6, 2.5, 3, 81.8, 85.0, 26.4, 'Best week yet: three sessions and under 82 kg.', 'Want to push the deadlift but not sure how fast.',
          null, 0)
    ) as x(wk, steps, protein, water, sessions, weight, dl, run, wins, struggles, reply, reply_after) loop
    insert into public.check_ins (user_id, week_start, avg_daily_steps, protein_days, water_litres, sessions_completed, body_weight_kg, wins, struggles,
                                  coach_reply, coach_replied_at, coach_id, created_at)
    values (v_jamie, v_week - 7 * r.wk, r.steps, r.protein, r.water, r.sessions, r.weight, r.wins, r.struggles,
            r.reply, case when r.reply is not null then ((v_week - 7 * r.wk + 6) + time '20:00' + make_interval(mins => r.reply_after)) at time zone 'Europe/London' end,
            case when r.reply is not null then v_owner end,
            ((v_week - 7 * r.wk + 6) + time '17:30') at time zone 'Europe/London')
    returning id into v_ci;
    insert into public.goal_progress (goal_id, user_id, check_in_id, value, recorded_at)
    values (g1, v_jamie, v_ci, r.dl, ((v_week - 7 * r.wk + 6) + time '19:30') at time zone 'Europe/London'),
           (g2, v_jamie, v_ci, r.steps, ((v_week - 7 * r.wk + 6) + time '19:30') at time zone 'Europe/London'),
           (g3, v_jamie, v_ci, r.run, ((v_week - 7 * r.wk + 6) + time '19:30') at time zone 'Europe/London'),
           (g4, v_jamie, v_ci, 7 - r.wk, ((v_week - 7 * r.wk + 6) + time '19:30') at time zone 'Europe/London');
  end loop;

  -- A few other members set goals and check in too; some are waiting for a reply.
  insert into public.member_goals (user_id, title, category, unit, start_value, current_value, target_value, lower_is_better, target_date, created_at)
  select m.id, x.title, x.cat, x.unit, x.s, x.c, x.t, x.lower, v_today + x.days, now() - interval '40 days'
    from (values (1, 'Back squat 1.5× bodyweight', 'strength', 'kg', 80, 92.5, 100, false, 60),
                 (1, 'Ten strict pull-ups', 'strength', 'reps', 4, 7, 10, false, 45),
                 (12, 'Half marathon under 1:50', 'fitness', 'min', 125, 116, 110, true, 120),
                 (19, 'Deep squat hold for 2 minutes', 'mobility', 'sec', 40, 75, 120, false, 150),
                 (23, 'Train four times a week', 'habit', 'sessions', 2, 3, 4, false, 30),
                 (26, 'Row 2k under 8 minutes', 'fitness', 'min', 8.9, 8.4, 8, true, 50)) as x(i, title, cat, unit, s, c, t, lower, days)
    join _m m on m.i = x.i;

  insert into public.check_ins (user_id, week_start, avg_daily_steps, protein_days, water_litres, sessions_completed, wins, struggles, coach_reply, coach_replied_at, coach_id, created_at)
  select m.id, v_week - 7 * x.wk, x.steps, x.protein, x.water, x.sessions, x.wins, x.struggles, x.reply,
         case when x.reply is not null then ((v_week - 7 * x.wk + 7) + time '08:15') at time zone 'Europe/London' end,
         case when x.reply is not null then v_owner end,
         least(now() - interval '2 hours', ((v_week - 7 * x.wk + 6) + time '17:45') at time zone 'Europe/London')
    from (values
      (1, 0, 9400, 6, 2.5, 4, 'Squatted 92.5 for a triple.', null, null),
      (12, 0, 14200, 4, 3.0, 3, 'Long run of 16 km on Sunday.', 'Shins sore, wondering if I should rest.', null),
      (19, 0, 7100, 2, 1.4, 3, 'Deep squat hold up to 75 seconds.', 'Struggling with evening snacking.', null),
      (1, 1, 8800, 5, 2.2, 3, 'Seven pull-ups in a row!', 'Busy week, only made three sessions.', 'Seven is brilliant. Three sessions in a busy week is still a win.'),
      (6, 1, 8000, 5, 2.0, 4, 'Made every session I booked.', 'Shoulder niggle on overhead press.', 'Let''s swap to landmine press for two weeks. Mention it to me on the floor.'),
      (9, 1, 6900, 4, 2.0, 3, 'Felt strong on the Saturday session.', null, null),
      (12, 1, 12800, 5, 2.8, 3, 'Half-marathon pace run felt easy.', null, 'Great sign. Keep one easy week before race day.'),
      (24, 1, 4300, 1, 1.0, 1, null, 'Work has been brutal, energy is low.', null),
      (19, 2, 7600, 4, 1.8, 3, 'Tried the Monday evening session.', 'Hard to get there on time from work.', 'Glad you tried it. Friday 12:00 might suit you too if you can get out at lunch.'),
      (23, 4, 9100, 6, 2.6, 4, 'Four sessions this week.', null, 'Superb, that''s your goal hit for the week.'),
      (23, 5, 7300, 4, 2.0, 2, 'Back into it after a holiday.', 'Legs very sore.', 'Expected after a break. It settles within a week.'),
      (23, 6, 8200, 5, 2.2, 3, 'Joined and loving it.', null, 'Welcome to Kore, Duncan!')
    ) as x(i, wk, steps, protein, water, sessions, wins, struggles, reply)
    join _m m on m.i = x.i;

  -- Don't email anyone about demo data.
  update public.notifications set status = 'skipped' where status = 'pending';
  raise notice 'Demo data ready. Owner: owner@kore.test / KoreOwner123!  Member: member@kore.test / KoreMember123!';
end
$seed$;
