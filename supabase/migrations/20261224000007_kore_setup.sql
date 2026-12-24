-- =============================================================================
-- Kore Fitness & Nutrition — the gym's real set-up, from the owner's
-- onboarding form (24 December 2026). Everything here stays editable in the
-- owner dashboard; this only provides the starting point.
-- Safe to re-run: it updates by fixed ids, slugs and weekday/time.
-- =============================================================================

-- Gym details & booking rules ------------------------------------------------
update public.gym_settings set
  gym_name = 'Kore Fitness & Nutrition',
  tagline = 'Coached training and nutrition support in Glasgow.',
  about = 'Kore Fitness & Nutrition is a coached training studio in Glasgow. Large group, small group PT and Saturday conditioning sessions, with online training plans, regular check-ins and access to a registered dietitian.',
  contact_email = 'korefitnessandnutrition@gmail.com',
  whatsapp_number = '07467468955',
  address_line1 = '150 Shuna Street',
  city = 'Glasgow',
  postcode = 'G20 9RL',
  instagram_handle = 'korefitnessglasgow',
  instagram_url = 'https://www.instagram.com/korefitnessglasgow/',
  opening_hours = E'Monday to Friday: 05:45 – 21:00\nSaturday and Sunday: 08:30 – 15:00',
  cancellation_cutoff_minutes = 12 * 60,          -- cancel at least 12 hours before
  waitlist_auto_promote_cutoff_minutes = 2 * 60,  -- waiting list moves up until 2 hours before
  cancellation_notice_days = 30                   -- one month's notice to leave
where id = 1;

-- Class types -----------------------------------------------------------------
update public.classes set
  name = 'Large Group',
  description = 'Coached large group training. Sessions rotate between upper body, lower body and conditioning.',
  default_duration_minutes = 60,
  drop_in_price_pence = 1500
where id = '00000000-0000-4000-8000-000000000001';

insert into public.classes (id, name, description, default_duration_minutes, drop_in_price_pence) values
  ('00000000-0000-4000-8000-000000000002', 'Small Group PT', 'Small group personal training.', 60, null),
  ('00000000-0000-4000-8000-000000000003', 'Saturday Conditioning', 'Saturday morning conditioning class.', 60, 1000)
on conflict (id) do update set name = excluded.name, description = excluded.description,
  default_duration_minutes = excluded.default_duration_minutes, drop_in_price_pence = excluded.drop_in_price_pence;

-- Weekly timetable (all sessions are one hour) ------------------------------
create temporary table _kore_slots (weekday smallint, start_time time, class_id uuid, capacity integer) on commit drop;
insert into _kore_slots values
  (1, '05:45', '00000000-0000-4000-8000-000000000001', 16),
  (1, '06:45', '00000000-0000-4000-8000-000000000001', 16),
  (1, '18:00', '00000000-0000-4000-8000-000000000001', 16),
  (2, '05:45', '00000000-0000-4000-8000-000000000002', 8),
  (2, '06:45', '00000000-0000-4000-8000-000000000002', 8),
  (2, '18:00', '00000000-0000-4000-8000-000000000002', 8),
  (3, '05:45', '00000000-0000-4000-8000-000000000001', 16),
  (3, '06:45', '00000000-0000-4000-8000-000000000001', 16),
  (4, '05:45', '00000000-0000-4000-8000-000000000002', 8),
  (4, '06:45', '00000000-0000-4000-8000-000000000002', 8),
  (4, '18:00', '00000000-0000-4000-8000-000000000002', 8),
  (5, '05:45', '00000000-0000-4000-8000-000000000001', 16),
  (5, '12:00', '00000000-0000-4000-8000-000000000001', 16),   -- lunchtime large group
  (6, '08:30', '00000000-0000-4000-8000-000000000003', 30);

-- Update matching slots in place, add new ones, switch off the rest.
update public.class_schedules s
   set class_id = k.class_id, duration_minutes = 60, capacity = k.capacity
  from _kore_slots k
 where s.weekday = k.weekday and s.start_time = k.start_time and s.is_active;

insert into public.class_schedules (class_id, weekday, start_time, duration_minutes, capacity)
select k.class_id, k.weekday, k.start_time, 60, k.capacity
  from _kore_slots k
 where not exists (select 1 from public.class_schedules s
                    where s.weekday = k.weekday and s.start_time = k.start_time and s.is_active);

update public.class_schedules s set is_active = false
 where s.is_active
   and not exists (select 1 from _kore_slots k where k.weekday = s.weekday and k.start_time = s.start_time);

-- Upcoming sessions follow their slot; unbooked ones from removed slots go.
delete from public.class_sessions cs
 using public.class_schedules s
 where cs.schedule_id = s.id and not s.is_active and cs.starts_at > now()
   and cs.booked_count = 0 and cs.waitlist_count = 0;

update public.class_sessions cs
   set class_id = s.class_id,
       capacity = greatest(s.capacity, cs.booked_count),
       ends_at = cs.starts_at + make_interval(mins => s.duration_minutes)
  from public.class_schedules s
 where cs.schedule_id = s.id and s.is_active and cs.starts_at > now();

-- Memberships (billed every 4 weeks) -----------------------------------------
-- Slugs are internal and stay the same; names and rules are Kore's.
update public.membership_plans set
  name = 'Small Group Training',
  tagline = 'Everything Kore offers',
  description = 'Every session in the week, including small group PT on Tuesday and Thursday, with nutrition support.',
  price_pence = 12500,
  billing_interval = 'week', billing_interval_count = 4,
  features = array['Access to every session in the week',
                   'Small group PT sessions on Tuesday and Thursday',
                   '2 check-ins per month',
                   'Access to a registered dietitian',
                   'Online training plan'],
  access_all_classes = true, allowed_weekdays = array[1,2,3,4,5,6,7]::smallint[],
  allowed_class_ids = '{}', sessions_per_week = null, pt_sessions_per_month = 0,
  is_featured = true, sort_order = 1, stripe_price_id = null
where slug = 'kore-unlimited';

update public.membership_plans set
  name = 'Group Training',
  tagline = 'All sessions except small group PT',
  description = 'Every large group and Saturday conditioning session in the week.',
  price_pence = 10000,
  billing_interval = 'week', billing_interval_count = 4,
  features = array['Every session in the week except small group PT',
                   '1 check-in per 4-week block',
                   'Online training plan'],
  access_all_classes = false, allowed_weekdays = array[1,2,3,4,5,6,7]::smallint[],
  allowed_class_ids = array['00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000003']::uuid[],
  sessions_per_week = null, pt_sessions_per_month = 0,
  is_featured = false, sort_order = 2, stripe_price_id = null
where slug = 'kore-four';

update public.membership_plans set
  name = '3 Sessions a Week',
  tagline = 'Any 3 sessions each week',
  description = 'Choose any 3 large group or Saturday conditioning sessions each week.',
  price_pence = 8000,
  billing_interval = 'week', billing_interval_count = 4,
  features = array['Any 3 sessions of your choice each week',
                   'Online training plan'],
  access_all_classes = false, allowed_weekdays = array[1,2,3,4,5,6,7]::smallint[],
  allowed_class_ids = array['00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000003']::uuid[],
  sessions_per_week = 3, pt_sessions_per_month = 0,
  is_featured = false, sort_order = 3, stripe_price_id = null
where slug = 'kore-three';

-- Prices for Stripe are created fresh (4-weekly) the first time someone joins.
update public.plan_prices set is_current = false
 where plan_id in (select id from public.membership_plans where slug in ('kore-unlimited', 'kore-four', 'kore-three'));

select public.generate_sessions(null);
