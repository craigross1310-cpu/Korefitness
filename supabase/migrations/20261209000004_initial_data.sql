-- =============================================================================
-- KORE Fitness — launch data (plans, class, timetable, settings)
-- =============================================================================
-- Everything here can be changed later from the admin dashboard.

insert into public.gym_settings (id, gym_name, tagline, about, city)
values (
  1,
  'KORE Fitness',
  'Small group training, Glasgow.',
  'KORE Fitness is a small group training studio in Glasgow. Coached classes, capped numbers and a community that turns up for each other.',
  'Glasgow'
)
on conflict (id) do nothing;

insert into public.membership_plans
  (slug, name, tagline, description, price_pence, features, access_all_classes, allowed_weekdays,
   pt_sessions_per_month, is_featured, sort_order)
values
  ('kore-unlimited', 'KORE Unlimited', 'Everything KORE has to offer',
   'Unlimited access to every scheduled class plus two small group PT sessions each month.',
   12500,
   array['2 small group PT sessions per month', 'Unlimited access to all scheduled classes', 'Priority on new sessions'],
   true, array[1,2,3,4,5,6,7]::smallint[], 2, true, 1),
  ('kore-four', 'KORE Four', 'Four days a week',
   'Train Monday, Wednesday, Friday and Saturday.',
   10000,
   array['Monday classes', 'Wednesday classes', 'Friday classes', 'Saturday classes'],
   false, array[1,3,5,6]::smallint[], 0, false, 2),
  ('kore-three', 'KORE Three', 'Three days a week',
   'Train Monday, Wednesday and Friday.',
   8000,
   array['Monday classes', 'Wednesday classes', 'Friday classes'],
   false, array[1,3,5]::smallint[], 0, false, 3)
on conflict (slug) do nothing;

insert into public.classes (id, name, description, default_duration_minutes)
values (
  '00000000-0000-4000-8000-000000000001',
  'KORE Class',
  'Coached small group strength and conditioning.',
  45
)
on conflict (id) do nothing;

-- Launch timetable. Mon–Fri capacity 16, Saturday 30.
insert into public.class_schedules (class_id, weekday, start_time, duration_minutes, capacity, effective_from)
select '00000000-0000-4000-8000-000000000001', v.weekday, v.start_time::time, v.duration, v.capacity,
       (now() at time zone 'Europe/London')::date
from (values
  (1, '05:45', 45, 16), (1, '06:45', 45, 16),
  (2, '05:45', 45, 16), (2, '06:45', 45, 16), (2, '18:00', 45, 16),
  (3, '05:45', 45, 16), (3, '06:45', 45, 16),
  (4, '05:45', 45, 16), (4, '06:45', 45, 16), (4, '18:00', 45, 16),
  (5, '05:45', 45, 16), (5, '06:45', 45, 16),
  (6, '08:30', 60, 30)
) as v(weekday, start_time, duration, capacity)
where not exists (select 1 from public.class_schedules);

select public.generate_sessions(null);
