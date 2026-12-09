-- =============================================================================
-- KORE Fitness — Pro: goals & weekly check-ins; Premium: insights & churn risk
-- (Which features are shown is decided per deployment by KORE_TIER; the
-- database supports all of them.)
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Goals & check-ins
-- ---------------------------------------------------------------------------
create type public.goal_status as enum ('active', 'achieved', 'archived');

create table public.member_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null check (char_length(title) between 2 and 120),
  category text not null default 'fitness'
    check (category in ('strength', 'fitness', 'body', 'habit', 'other')),
  unit text check (unit is null or char_length(unit) <= 20),
  start_value numeric(8, 2),
  current_value numeric(8, 2),
  target_value numeric(8, 2),
  lower_is_better boolean not null default false,
  target_date date,
  status public.goal_status not null default 'active',
  achieved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index member_goals_user_idx on public.member_goals (user_id, status);
create trigger member_goals_updated_at before update on public.member_goals
  for each row execute function public.set_updated_at();

create table public.check_ins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  week_start date not null,                       -- Monday of the London week
  energy smallint not null check (energy between 1 and 5),
  sleep smallint not null check (sleep between 1 and 5),
  mood smallint not null check (mood between 1 and 5),
  body_weight_kg numeric(5, 1) check (body_weight_kg is null or body_weight_kg between 30 and 300),
  wins text check (wins is null or char_length(wins) <= 1000),
  struggles text check (struggles is null or char_length(struggles) <= 1000),
  coach_reply text check (coach_reply is null or char_length(coach_reply) <= 2000),
  coach_replied_at timestamptz,
  coach_id uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, week_start)
);
create index check_ins_week_idx on public.check_ins (week_start desc);
create index check_ins_unreplied_idx on public.check_ins (created_at) where coach_reply is null;
create trigger check_ins_updated_at before update on public.check_ins
  for each row execute function public.set_updated_at();

create table public.goal_progress (
  id uuid primary key default gen_random_uuid(),
  goal_id uuid not null references public.member_goals (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  check_in_id uuid references public.check_ins (id) on delete set null,
  value numeric(8, 2) not null,
  recorded_at timestamptz not null default now()
);
create index goal_progress_goal_idx on public.goal_progress (goal_id, recorded_at);

-- Monday of the current London week.
create or replace function public.london_week_start(p_at timestamptz default now())
returns date
language sql
stable
as $$
  select (p_at at time zone 'Europe/London')::date
         - (extract(isodow from (p_at at time zone 'Europe/London'))::int - 1);
$$;

-- Create or edit one of the signed-in member's goals.
create or replace function public.save_goal(
  p_goal_id uuid,
  p_title text,
  p_category text,
  p_unit text,
  p_start_value numeric,
  p_target_value numeric,
  p_lower_is_better boolean,
  p_target_date date
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
begin
  if auth.uid() is null then
    raise exception 'not_authenticated';
  end if;

  if p_goal_id is null then
    if (select count(*) from public.member_goals where user_id = auth.uid() and status = 'active') >= 6 then
      raise exception 'too_many_goals';
    end if;
    insert into public.member_goals (user_id, title, category, unit, start_value, current_value,
                                     target_value, lower_is_better, target_date)
    values (auth.uid(), trim(p_title), coalesce(p_category, 'fitness'), nullif(trim(p_unit), ''),
            p_start_value, p_start_value, p_target_value, coalesce(p_lower_is_better, false), p_target_date)
    returning id into v_id;
  else
    update public.member_goals
       set title = trim(p_title),
           category = coalesce(p_category, category),
           unit = nullif(trim(p_unit), ''),
           start_value = p_start_value,
           current_value = coalesce(current_value, p_start_value),
           target_value = p_target_value,
           lower_is_better = coalesce(p_lower_is_better, false),
           target_date = p_target_date
     where id = p_goal_id and user_id = auth.uid()
    returning id into v_id;
    if v_id is null then
      raise exception 'goal_not_found';
    end if;
  end if;
  return v_id;
end;
$$;

-- Mark a goal achieved / archived / active again.
create or replace function public.set_goal_status(p_goal_id uuid, p_status public.goal_status)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'not_authenticated';
  end if;
  if p_status = 'active'
     and (select count(*) from public.member_goals where user_id = auth.uid() and status = 'active') >= 6 then
    raise exception 'too_many_goals';
  end if;
  update public.member_goals
     set status = p_status,
         achieved_at = case when p_status = 'achieved' then coalesce(achieved_at, now()) else null end
   where id = p_goal_id and user_id = auth.uid();
  if not found then
    raise exception 'goal_not_found';
  end if;
end;
$$;

-- Submit (or edit, until the coach replies) this week's check-in.
-- p_progress: [{"goal_id": "...", "value": 92.5}, ...]
create or replace function public.submit_check_in(
  p_energy integer,
  p_sleep integer,
  p_mood integer,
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
  if p_energy not between 1 and 5 or p_sleep not between 1 and 5 or p_mood not between 1 and 5 then
    raise exception 'invalid_check_in';
  end if;

  select * into v_existing from public.check_ins where user_id = auth.uid() and week_start = v_week for update;
  if found and v_existing.coach_reply is not null then
    raise exception 'check_in_locked';
  end if;

  insert into public.check_ins (user_id, week_start, energy, sleep, mood, body_weight_kg, wins, struggles)
  values (auth.uid(), v_week, p_energy, p_sleep, p_mood, p_body_weight,
          nullif(trim(p_wins), ''), nullif(trim(p_struggles), ''))
  on conflict (user_id, week_start) do update
     set energy = excluded.energy, sleep = excluded.sleep, mood = excluded.mood,
         body_weight_kg = excluded.body_weight_kg, wins = excluded.wins, struggles = excluded.struggles
  returning id into v_id;

  -- Goal progress: replace this check-in's entries, update current values.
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

-- Coach (owner) replies to a check-in; the member is emailed.
create or replace function public.admin_reply_check_in(p_check_in_id uuid, p_reply text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_ci public.check_ins;
begin
  perform public.assert_admin();
  if coalesce(trim(p_reply), '') = '' then
    raise exception 'reply_required';
  end if;
  update public.check_ins
     set coach_reply = trim(p_reply), coach_replied_at = now(), coach_id = auth.uid()
   where id = p_check_in_id
  returning * into v_ci;
  if not found then
    raise exception 'check_in_not_found';
  end if;
  perform public.enqueue_notification(
    v_ci.user_id, 'check_in_reply',
    jsonb_build_object('week_start', v_ci.week_start, 'reply', left(v_ci.coach_reply, 600)),
    'check_in_reply:' || v_ci.id || ':' || to_char(now(), 'YYYYMMDDHH24MISS')
  );
end;
$$;

-- ---------------------------------------------------------------------------
-- Churn risk
-- ---------------------------------------------------------------------------
-- Scores every member with a live membership from 0–100 using signals an
-- owner would notice: fewer visits, a long gap, nothing booked, a failing
-- payment, a scheduled cancellation, a slow start or lapsed check-ins.
create or replace function public.admin_churn_risk()
returns table (
  user_id uuid,
  full_name text,
  email text,
  phone text,
  plan_name text,
  price_pence integer,
  subscription_status public.subscription_status,
  cancel_at_period_end boolean,
  score integer,
  level text,
  reasons text[],
  last_visit timestamptz,
  days_since_visit integer,
  visits_recent integer,
  visits_prior integer,
  upcoming integer,
  tenure_days integer
)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  perform public.assert_admin();
  return query
  with subs as (
    select distinct on (s.user_id) s.*
      from public.subscriptions s
     where s.status in ('active', 'trialing', 'past_due', 'unpaid')
     order by s.user_id, s.created_at desc
  ),
  att as (
    select b.user_id,
           max(cs.starts_at) filter (where b.status in ('attended', 'confirmed') and cs.starts_at < now()) as last_visit,
           count(*) filter (where b.status in ('attended', 'confirmed') and cs.starts_at < now()
                              and cs.starts_at >= now() - interval '28 days')::int as recent,
           count(*) filter (where b.status in ('attended', 'confirmed')
                              and cs.starts_at < now() - interval '28 days'
                              and cs.starts_at >= now() - interval '56 days')::int as prior,
           count(*) filter (where b.status = 'confirmed' and cs.starts_at >= now())::int as upcoming,
           count(*) filter (where b.status = 'no_show' and cs.starts_at >= now() - interval '28 days')::int as no_shows
      from public.bookings b
      join public.class_sessions cs on cs.id = b.session_id
     group by b.user_id
  ),
  ci as (
    select c.user_id, max(c.week_start) as last_week, count(*)::int as n
      from public.check_ins c group by c.user_id
  ),
  base as (
    select p.id, p.full_name, p.email, p.phone, mp.name as plan_name, s.price_pence, s.status,
           s.cancel_at_period_end,
           a.last_visit,
           case when a.last_visit is null then null
                else ((now() at time zone 'Europe/London')::date - (a.last_visit at time zone 'Europe/London')::date) end as gap,
           coalesce(a.recent, 0) as recent, coalesce(a.prior, 0) as prior,
           coalesce(a.upcoming, 0) as upcoming, coalesce(a.no_shows, 0) as no_shows,
           (now()::date - s.started_at::date) as tenure,
           ci.last_week, coalesce(ci.n, 0) as ci_count
      from subs s
      join public.profiles p on p.id = s.user_id and p.status = 'active' and p.role = 'member'
      join public.membership_plans mp on mp.id = s.plan_id
      left join att a on a.user_id = s.user_id
      left join ci on ci.user_id = s.user_id
  ),
  signals as (
    select b.*,
      array_remove(array[
        case when b.cancel_at_period_end then 'Cancelling at the end of this period' end,
        case when b.status in ('past_due', 'unpaid') then 'Payment failing' end,
        case when b.last_visit is null and b.tenure >= 14 then 'Hasn''t attended a class yet'
             when b.gap >= 14 then 'No class in ' || b.gap || ' days' end,
        case when b.prior >= 4 and b.recent <= b.prior * 0.5 then
               'Attendance down ' || round((1 - b.recent::numeric / b.prior) * 100) || '% on last month' end,
        case when b.upcoming = 0 then 'Nothing booked' end,
        case when b.tenure between 14 and 60 and b.recent < 4 then 'New member, slow start' end,
        case when b.no_shows >= 2 then b.no_shows || ' no-shows this month' end,
        case when b.ci_count > 0 and b.last_week < public.london_week_start() - 14 then 'Stopped weekly check-ins' end
      ], null) as why,
      least(100,
          (case when b.cancel_at_period_end then 45 else 0 end)
        + (case when b.status in ('past_due', 'unpaid') then 35 else 0 end)
        + (case when b.last_visit is null and b.tenure >= 14 then 35
                when b.gap >= 21 then 35
                when b.gap >= 14 then 25
                when b.gap >= 10 then 10 else 0 end)
        + (case when b.prior >= 4 and b.recent <= b.prior * 0.5 then 25 else 0 end)
        + (case when b.upcoming = 0 then 10 else 0 end)
        + (case when b.tenure between 14 and 60 and b.recent < 4 then 15 else 0 end)
        + (case when b.no_shows >= 2 then 10 else 0 end)
        + (case when b.ci_count > 0 and b.last_week < public.london_week_start() - 14 then 10 else 0 end)
      )::int as pts
      from base b
  )
  select s.id, s.full_name, s.email, s.phone, s.plan_name, s.price_pence, s.status, s.cancel_at_period_end,
         s.pts,
         case when s.pts >= 60 then 'high' when s.pts >= 30 then 'medium' else 'low' end,
         s.why, s.last_visit, s.gap, s.recent, s.prior, s.upcoming, s.tenure
    from signals s
   order by s.pts desc, s.gap desc nulls first;
end;
$$;

-- ---------------------------------------------------------------------------
-- Business insights
-- ---------------------------------------------------------------------------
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
    select s.* from public.subscriptions s where s.status in ('active', 'trialing', 'past_due', 'unpaid')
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
    'mrr_pence', (select coalesce(sum(price_pence), 0) from live where status in ('active', 'trialing') and not cancel_at_period_end),
    'avg_revenue_per_member_pence', (select coalesce(round(avg(price_pence)), 0) from live where status in ('active', 'trialing') and not cancel_at_period_end),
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

-- ---------------------------------------------------------------------------
-- Security
-- ---------------------------------------------------------------------------
alter table public.member_goals enable row level security;
alter table public.check_ins enable row level security;
alter table public.goal_progress enable row level security;

create policy "goals: read own or admin" on public.member_goals
  for select to authenticated using (user_id = auth.uid() or public.is_admin());
create policy "check_ins: read own or admin" on public.check_ins
  for select to authenticated using (user_id = auth.uid() or public.is_admin());
create policy "goal_progress: read own or admin" on public.goal_progress
  for select to authenticated using (user_id = auth.uid() or public.is_admin());

-- All writes go through the functions above.
revoke all on public.member_goals, public.check_ins, public.goal_progress from anon;
revoke insert, update, delete on public.member_goals, public.check_ins, public.goal_progress from authenticated;
grant select on public.member_goals, public.check_ins, public.goal_progress to authenticated;
grant all on public.member_goals, public.check_ins, public.goal_progress to service_role;

revoke execute on function public.london_week_start(timestamptz) from public, anon;
revoke execute on function public.save_goal(uuid, text, text, text, numeric, numeric, boolean, date) from public, anon;
revoke execute on function public.set_goal_status(uuid, public.goal_status) from public, anon;
revoke execute on function public.submit_check_in(integer, integer, integer, numeric, text, text, jsonb) from public, anon;
revoke execute on function public.admin_reply_check_in(uuid, text) from public, anon;
revoke execute on function public.admin_churn_risk() from public, anon;
revoke execute on function public.admin_insights() from public, anon;

grant execute on function public.london_week_start(timestamptz) to authenticated, service_role;
grant execute on function public.save_goal(uuid, text, text, text, numeric, numeric, boolean, date) to authenticated;
grant execute on function public.set_goal_status(uuid, public.goal_status) to authenticated;
grant execute on function public.submit_check_in(integer, integer, integer, numeric, text, text, jsonb) to authenticated;
grant execute on function public.admin_reply_check_in(uuid, text) to authenticated, service_role;
grant execute on function public.admin_churn_risk() to authenticated, service_role;
grant execute on function public.admin_insights() to authenticated, service_role;
