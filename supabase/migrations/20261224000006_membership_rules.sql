-- =============================================================================
-- Membership rules for real-world gyms, plus configurable check-ins.
--   * Billing every N weeks (e.g. a 4-week block) as well as monthly/yearly.
--   * Class types per membership (e.g. "everything except small group PT").
--   * A weekly session allowance (e.g. "any 3 sessions a week").
--   * Drop-in prices per class type (shown on the website).
--   * A cancellation notice period, opening hours.
--   * Weekly check-ins with steps, protein, water and sessions completed.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Memberships
-- ---------------------------------------------------------------------------
alter table public.membership_plans drop constraint if exists membership_plans_billing_interval_check;
alter table public.membership_plans
  add constraint membership_plans_billing_interval_check check (billing_interval in ('week', 'month', 'year')),
  add column billing_interval_count integer not null default 1 check (billing_interval_count between 1 and 52),
  add column allowed_class_ids uuid[] not null default '{}',   -- empty = every class type
  add column sessions_per_week integer check (sessions_per_week is null or sessions_per_week between 1 and 21);

comment on column public.membership_plans.allowed_class_ids is 'Class types this membership can book. Empty means all.';
comment on column public.membership_plans.sessions_per_week is 'Most sessions bookable per Monday–Sunday week. Null means no limit.';

-- Drop-in price per class type (display only; drop-ins are arranged with the gym).
alter table public.classes add column drop_in_price_pence integer check (drop_in_price_pence is null or drop_in_price_pence >= 0);

-- When a member cancels, the membership runs until the first billing date at
-- least this many days away (0 = end of the current period).
alter table public.gym_settings
  add column cancellation_notice_days integer not null default 0 check (cancellation_notice_days between 0 and 120),
  add column opening_hours text;

-- Stripe can schedule a cancellation for a specific date (notice periods).
alter table public.subscriptions add column cancel_at timestamptz;

-- Normalise any billing interval to a monthly figure (for MRR).
create or replace function public.monthly_pence(p_price integer, p_interval text, p_count integer)
returns numeric
language sql
immutable
as $$
  select case coalesce(p_interval, 'month')
           when 'week' then p_price * 52.0 / 12.0 / greatest(coalesce(p_count, 1), 1)
           when 'year' then p_price / 12.0 / greatest(coalesce(p_count, 1), 1)
           else p_price::numeric / greatest(coalesce(p_count, 1), 1)
         end;
$$;

drop function if exists public.active_subscription(uuid);
create function public.active_subscription(p_user uuid)
returns table (
  subscription_id uuid,
  plan_id uuid,
  plan_name text,
  access_all_classes boolean,
  allowed_weekdays smallint[],
  allowed_class_ids uuid[],
  sessions_per_week integer
)
language sql
stable
security definer
set search_path = public
as $$
  select s.id, p.id, p.name, p.access_all_classes, p.allowed_weekdays, p.allowed_class_ids, p.sessions_per_week
  from public.subscriptions s
  join public.membership_plans p on p.id = s.plan_id
  where s.user_id = p_user
    and s.status in ('active', 'trialing')
  order by p.access_all_classes desc, p.sessions_per_week desc nulls first, cardinality(p.allowed_weekdays) desc, s.created_at desc
  limit 1;
$$;

-- Sessions a member has booked in the London Monday–Sunday week of a date.
create or replace function public.member_week_booking_count(p_user uuid, p_day date, p_exclude uuid default null)
returns integer
language sql
stable
security definer
set search_path = public
as $$
  select count(*)::integer
    from public.bookings b
    join public.class_sessions cs on cs.id = b.session_id
   where b.user_id = p_user
     and b.status in ('confirmed', 'attended', 'no_show')
     and cs.status = 'scheduled'
     and cs.session_date between p_day - (extract(isodow from p_day)::integer - 1)
                             and p_day - (extract(isodow from p_day)::integer - 1) + 6
     and (p_exclude is null or cs.id <> p_exclude);
$$;

create or replace function public.booking_ineligibility_reason(p_user uuid, p_session_id uuid)
returns text
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_profile public.profiles;
  v_session public.class_sessions;
  v_sub record;
  v_weekday integer;
  v_window integer;
begin
  select * into v_profile from public.profiles where id = p_user;
  if not found then
    return 'profile_not_found';
  end if;
  if v_profile.status = 'suspended' then
    return 'account_suspended';
  end if;

  select * into v_session from public.class_sessions where id = p_session_id;
  if not found then
    return 'session_not_found';
  end if;
  if v_session.status = 'cancelled' then
    return 'class_cancelled';
  end if;
  if v_session.starts_at <= now() then
    return 'class_started';
  end if;

  v_window := public.gym_setting_int('booking_window_days', 14);
  if v_session.session_date > ((now() at time zone 'Europe/London')::date + v_window) then
    return 'outside_booking_window';
  end if;

  select * into v_sub from public.active_subscription(p_user);
  if v_sub.subscription_id is null then
    if exists (
      select 1 from public.subscriptions
      where user_id = p_user and status in ('past_due', 'unpaid', 'incomplete')
    ) then
      return 'payment_issue';
    end if;
    return 'no_active_membership';
  end if;

  if not v_sub.access_all_classes then
    v_weekday := extract(isodow from (v_session.starts_at at time zone 'Europe/London'))::integer;
    if not (v_weekday = any (v_sub.allowed_weekdays)) then
      return 'not_included_in_plan';
    end if;
    if cardinality(v_sub.allowed_class_ids) > 0 and not (v_session.class_id = any (v_sub.allowed_class_ids)) then
      return 'not_included_in_plan';
    end if;
  end if;

  if v_sub.sessions_per_week is not null
     and public.member_week_booking_count(p_user, v_session.session_date, p_session_id) >= v_sub.sessions_per_week then
    return 'weekly_limit_reached';
  end if;

  return null;
end;
$$;

-- ---------------------------------------------------------------------------
-- Check-ins: the gym's own weekly metrics. Energy/sleep/mood become optional.
-- ---------------------------------------------------------------------------
alter table public.check_ins
  alter column energy drop not null,
  alter column sleep drop not null,
  alter column mood drop not null,
  add column avg_daily_steps integer check (avg_daily_steps is null or avg_daily_steps between 0 and 100000),
  add column protein_days smallint check (protein_days is null or protein_days between 0 and 7),
  add column water_litres numeric(3, 1) check (water_litres is null or water_litres between 0 and 10),
  add column sessions_completed smallint check (sessions_completed is null or sessions_completed between 0 and 30);

alter table public.member_goals drop constraint if exists member_goals_category_check;
alter table public.member_goals add constraint member_goals_category_check
  check (category in ('strength', 'fitness', 'habit', 'mobility', 'body', 'other'));

drop function if exists public.submit_check_in(integer, integer, integer, numeric, text, text, jsonb);
create function public.submit_check_in(
  p_steps integer,
  p_protein_days integer,
  p_water_litres numeric,
  p_sessions integer,
  p_body_weight numeric,
  p_wins text,
  p_struggles text,
  p_progress jsonb default '[]'::jsonb
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_week date := public.london_week_start();
  v_existing public.check_ins;
  v_id uuid;
  r record;
  v_goal public.member_goals;
  v_value numeric;
begin
  if auth.uid() is null then
    raise exception 'not_authenticated';
  end if;
  if p_steps is null or p_protein_days is null or p_water_litres is null or p_sessions is null
     or p_steps not between 0 and 100000 or p_protein_days not between 0 and 7
     or p_water_litres not between 0 and 10 or p_sessions not between 0 and 30
     or (p_body_weight is not null and p_body_weight not between 30 and 300) then
    raise exception 'invalid_check_in';
  end if;

  select * into v_existing from public.check_ins where user_id = auth.uid() and week_start = v_week for update;
  if found and v_existing.coach_reply is not null then
    raise exception 'check_in_locked';
  end if;

  insert into public.check_ins (user_id, week_start, avg_daily_steps, protein_days, water_litres, sessions_completed,
                                body_weight_kg, wins, struggles)
  values (auth.uid(), v_week, p_steps, p_protein_days, round(p_water_litres, 1), p_sessions, p_body_weight,
          nullif(trim(p_wins), ''), nullif(trim(p_struggles), ''))
  on conflict (user_id, week_start) do update
     set avg_daily_steps = excluded.avg_daily_steps, protein_days = excluded.protein_days,
         water_litres = excluded.water_litres, sessions_completed = excluded.sessions_completed,
         body_weight_kg = excluded.body_weight_kg, wins = excluded.wins, struggles = excluded.struggles
  returning id into v_id;

  delete from public.goal_progress where check_in_id = v_id;
  for r in select * from jsonb_to_recordset(coalesce(p_progress, '[]'::jsonb)) as x(goal_id uuid, value numeric) loop
    continue when r.value is null;
    select * into v_goal from public.member_goals where id = r.goal_id and user_id = auth.uid() and status = 'active';
    continue when not found;
    v_value := r.value;
    insert into public.goal_progress (goal_id, user_id, check_in_id, value) values (v_goal.id, auth.uid(), v_id, v_value);
    update public.member_goals set current_value = v_value where id = v_goal.id;
    if v_goal.target_value is not null
       and ((not v_goal.lower_is_better and v_value >= v_goal.target_value)
            or (v_goal.lower_is_better and v_value <= v_goal.target_value)) then
      update public.member_goals set status = 'achieved', achieved_at = now() where id = v_goal.id;
      perform public.enqueue_notification(
        auth.uid(), 'goal_achieved',
        jsonb_build_object('goal_title', v_goal.title, 'value', v_value, 'unit', v_goal.unit),
        'goal_achieved:' || v_goal.id
      );
    end if;
  end loop;

  return v_id;
end;
$$;

-- Weekly reminder (run by the Sunday job) for members who haven't checked in.
create or replace function public.enqueue_check_in_reminders()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_week date := public.london_week_start();
  v_count integer;
begin
  with targets as (
    select distinct s.user_id
      from public.subscriptions s
      join public.profiles p on p.id = s.user_id and p.status = 'active' and p.role = 'member'
     where s.status in ('active', 'trialing')
       and not exists (select 1 from public.check_ins c where c.user_id = s.user_id and c.week_start = v_week)
  )
  select count(*) into v_count from (
    select public.enqueue_notification(t.user_id, 'check_in_reminder',
             jsonb_build_object('week_start', v_week), 'check_in_reminder:' || t.user_id || ':' || v_week)
      from targets t
  ) x;
  return v_count;
end;
$$;

revoke execute on function public.monthly_pence(integer, text, integer) from public, anon;
revoke execute on function public.member_week_booking_count(uuid, date, uuid) from public, anon, authenticated;
revoke execute on function public.active_subscription(uuid) from public, anon, authenticated;
revoke execute on function public.submit_check_in(integer, integer, numeric, integer, numeric, text, text, jsonb) from public, anon;
revoke execute on function public.enqueue_check_in_reminders() from public, anon, authenticated;
grant execute on function public.monthly_pence(integer, text, integer) to authenticated, service_role;
grant execute on function public.submit_check_in(integer, integer, numeric, integer, numeric, text, text, jsonb) to authenticated;
grant execute on function public.enqueue_check_in_reminders() to service_role;

-- ---------------------------------------------------------------------------
-- Revenue figures now normalise 4-weekly (and yearly) memberships to monthly.
-- ---------------------------------------------------------------------------
create or replace function public.admin_overview_stats()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v jsonb;
begin
  perform public.assert_admin();
  select jsonb_build_object(
    'total_members', (select count(*) from public.profiles where role = 'member'),
    'active_memberships', (select count(distinct user_id) from public.subscriptions where status in ('active', 'trialing')),
    'mrr_pence', (select coalesce(round(sum(public.monthly_pence(coalesce(s.price_pence, p.price_pence), p.billing_interval, p.billing_interval_count))), 0)
                    from public.subscriptions s join public.membership_plans p on p.id = s.plan_id
                   where s.status in ('active', 'trialing') and not s.cancel_at_period_end),
    'past_due', (select count(*) from public.subscriptions where status in ('past_due', 'unpaid')),
    'failed_payments_30d', (select count(*) from public.payments
                             where status = 'failed' and created_at > now() - interval '30 days'),
    'cancelled_30d', (select count(*) from public.subscriptions
                       where (status = 'canceled' and coalesce(canceled_at, updated_at) > now() - interval '30 days')
                          or (cancel_at_period_end and status in ('active', 'trialing'))),
    'bookings_upcoming', (select count(*) from public.bookings b join public.class_sessions s on s.id = b.session_id
                           where b.status = 'confirmed' and s.starts_at > now()),
    'bookings_30d', (select count(*) from public.bookings b join public.class_sessions s on s.id = b.session_id
                      where b.status <> 'cancelled' and s.starts_at between now() - interval '30 days' and now()),
    'attended_30d', (select count(*) from public.bookings b join public.class_sessions s on s.id = b.session_id
                      where b.status = 'attended' and s.starts_at > now() - interval '30 days'),
    'no_show_30d', (select count(*) from public.bookings b join public.class_sessions s on s.id = b.session_id
                     where b.status = 'no_show' and s.starts_at > now() - interval '30 days'),
    'avg_fill_30d', (select coalesce(round(avg(least(booked_count::numeric / capacity, 1)) * 100), 0)
                       from public.class_sessions
                      where status = 'scheduled' and starts_at between now() - interval '30 days' and now()),
    'plan_breakdown', (select coalesce(jsonb_agg(x order by x.sort_order), '[]'::jsonb) from (
                         select p.id, p.name, p.sort_order, p.price_pence,
                                count(s.id) filter (where s.status in ('active', 'trialing')) as active
                           from public.membership_plans p
                           left join public.subscriptions s on s.plan_id = p.id
                          group by p.id) x),
    'weekly_bookings', (select coalesce(jsonb_agg(x order by x.week_start), '[]'::jsonb) from (
                          select gs::date as week_start,
                                 (select count(*) from public.bookings b
                                    join public.class_sessions s on s.id = b.session_id
                                   where b.status <> 'cancelled'
                                     and s.starts_at >= (gs at time zone 'Europe/London')
                                     and s.starts_at < ((gs + interval '7 days') at time zone 'Europe/London')) as bookings
                            from generate_series(
                                   date_trunc('week', now() at time zone 'Europe/London') - interval '7 weeks',
                                   date_trunc('week', now() at time zone 'Europe/London'),
                                   interval '1 week') gs) x)
  ) into v;
  return v;
end;
$$;

create or replace function public.admin_insights()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_today date := (now() at time zone 'Europe/London')::date;
  v_month0 date := date_trunc('month', v_today)::date;
  v_result jsonb;
begin
  perform public.assert_admin();

  with months as (
    select (v_month0 - make_interval(months => g))::date as m from generate_series(5, 0, -1) g
  ),
  revenue as (
    select m.m,
           coalesce(sum(p.amount_pence) filter (where p.status = 'paid'), 0)::int as revenue,
           count(distinct p.user_id) filter (where p.status = 'paid')::int as payers
      from months m
      left join public.payments p
        on (coalesce(p.paid_at, p.created_at) at time zone 'Europe/London')::date >= m.m
       and (coalesce(p.paid_at, p.created_at) at time zone 'Europe/London')::date < (m.m + interval '1 month')::date
     group by m.m
  ),
  joins as (
    select m.m,
           (select count(*) from public.subscriptions s
             where (s.started_at at time zone 'Europe/London')::date >= m.m
               and (s.started_at at time zone 'Europe/London')::date < (m.m + interval '1 month')::date)::int as joined,
           (select count(*) from public.subscriptions s
             where s.status = 'canceled' and s.canceled_at is not null
               and (s.canceled_at at time zone 'Europe/London')::date >= m.m
               and (s.canceled_at at time zone 'Europe/London')::date < (m.m + interval '1 month')::date)::int as left_
      from months m
  ),
  live as (
    select s.*, public.monthly_pence(coalesce(s.price_pence, p.price_pence), p.billing_interval, p.billing_interval_count) as monthly
      from public.subscriptions s join public.membership_plans p on p.id = s.plan_id
     where s.status in ('active', 'trialing', 'past_due', 'unpaid')
  ),
  churn as (
    select
      (select count(*) from public.subscriptions s
        where s.started_at < now() - interval '90 days'
          and (s.canceled_at is null or s.canceled_at >= now() - interval '90 days'))::numeric as base,
      (select count(*) from public.subscriptions s
        where s.status = 'canceled' and s.canceled_at >= now() - interval '90 days')::numeric as lost
  ),
  slots as (
    select extract(isodow from (cs.starts_at at time zone 'Europe/London'))::int as weekday,
           to_char(cs.starts_at at time zone 'Europe/London', 'HH24:MI') as start_time,
           round(avg(least(1.0, (select count(*) from public.bookings b
                                  where b.session_id = cs.id and b.status in ('attended', 'confirmed', 'no_show'))::numeric
                            / nullif(cs.capacity, 0))) * 100)::int as fill_pct,
           count(*)::int as sessions
      from public.class_sessions cs
     where cs.starts_at < now() and cs.starts_at >= now() - interval '56 days' and cs.status = 'scheduled'
     group by 1, 2
  ),
  attendance as (
    select count(*) filter (where b.status = 'attended')::numeric as attended,
           count(*) filter (where b.status = 'no_show')::numeric as no_show
      from public.bookings b join public.class_sessions cs on cs.id = b.session_id
     where cs.starts_at < now() and cs.starts_at >= now() - interval '56 days'
  )
  select jsonb_build_object(
    'revenue_by_month', (select jsonb_agg(jsonb_build_object('month', r.m, 'revenue_pence', r.revenue, 'payers', r.payers) order by r.m) from revenue r),
    'members_by_month', (select jsonb_agg(jsonb_build_object('month', j.m, 'joined', j.joined, 'left', j.left_) order by j.m) from joins j),
    -- Same definitions as the overview: paying members, excluding scheduled cancellations from MRR.
    'active_members', (select count(distinct user_id) from live where status in ('active', 'trialing')),
    'mrr_pence', (select coalesce(round(sum(monthly)), 0) from live where status in ('active', 'trialing') and not cancel_at_period_end),
    'avg_revenue_per_member_pence', (select coalesce(round(avg(monthly)), 0) from live where status in ('active', 'trialing') and not cancel_at_period_end),
    'avg_tenure_days', (select coalesce(round(avg(now()::date - started_at::date)), 0) from live),
    'churn_rate_90d', (select case when base > 0 then round(lost / base * 100, 1) else 0 end from churn),
    'lost_90d', (select lost from churn),
    'attendance_rate_8w', (select case when attended + no_show > 0 then round(attended / (attended + no_show) * 100) else null end from attendance),
    'slot_fill', (select coalesce(jsonb_agg(jsonb_build_object('weekday', weekday, 'start_time', start_time, 'fill_pct', fill_pct, 'sessions', sessions) order by weekday, start_time), '[]'::jsonb) from slots),
    'check_ins_this_week', (select count(*) from public.check_ins where week_start = public.london_week_start()),
    'check_ins_awaiting_reply', (select count(*) from public.check_ins where coach_reply is null)
  ) into v_result;

  return v_result;
end;
$$;
