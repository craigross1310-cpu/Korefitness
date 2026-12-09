-- =============================================================================
-- KORE Fitness — business logic
-- =============================================================================
-- Booking rules are enforced here, inside the database, so they hold no matter
-- which client calls them. Every booking path locks the class_sessions row
-- (SELECT … FOR UPDATE) before checking capacity, which serialises concurrent
-- attempts on the same class and makes overbooking impossible.
--
-- Errors are raised with a short machine-readable code as the message
-- (e.g. 'class_full'); the app maps these to friendly copy.

-- ---------------------------------------------------------------------------
-- Roles
-- ---------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin' and status = 'active'
  );
$$;

create or replace function public.assert_admin()
returns void
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if coalesce(auth.role(), '') = 'service_role' then
    return;
  end if;
  if not public.is_admin() then
    raise exception 'not_authorised' using errcode = '42501';
  end if;
end;
$$;

-- ---------------------------------------------------------------------------
-- New users → profile
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, phone)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), ''),
    nullif(trim(new.raw_user_meta_data ->> 'phone'), '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.handle_user_email_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.email is distinct from old.email then
    update public.profiles set email = coalesce(new.email, '') where id = new.id;
  end if;
  return new;
end;
$$;

create trigger on_auth_user_email_changed
  after update of email on auth.users
  for each row execute function public.handle_user_email_change();

-- ---------------------------------------------------------------------------
-- Settings helper
-- ---------------------------------------------------------------------------
create or replace function public.gym_setting_int(p_key text, p_default integer)
returns integer
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v integer;
begin
  execute format('select %I from public.gym_settings where id = 1', p_key) into v;
  return coalesce(v, p_default);
end;
$$;

-- ---------------------------------------------------------------------------
-- Notifications
-- ---------------------------------------------------------------------------
-- Admin actions can suppress notifications for the current transaction with:
--   perform set_config('kore.suppress_notifications', 'on', true);
create or replace function public.enqueue_notification(
  p_user uuid,
  p_type text,
  p_payload jsonb default '{}'::jsonb,
  p_dedupe_key text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_profile public.profiles;
begin
  if p_user is null then
    return;
  end if;
  if coalesce(current_setting('kore.suppress_notifications', true), '') = 'on' then
    return;
  end if;

  select * into v_profile from public.profiles where id = p_user;
  if not found then
    return;
  end if;

  insert into public.notifications (user_id, type, channel, payload, dedupe_key, status)
  values (
    p_user, p_type, 'email', coalesce(p_payload, '{}'::jsonb), p_dedupe_key,
    case when v_profile.notify_email then 'pending' else 'skipped' end::public.notification_status
  )
  on conflict (dedupe_key) do nothing;

  -- SMS channel: rows are queued only for members who opted in; a dispatcher
  -- for this channel can be plugged in later without schema changes.
  if v_profile.notify_sms and v_profile.phone is not null then
    insert into public.notifications (user_id, type, channel, payload, dedupe_key)
    values (
      p_user, p_type, 'sms', coalesce(p_payload, '{}'::jsonb),
      case when p_dedupe_key is null then null else p_dedupe_key || ':sms' end
    )
    on conflict (dedupe_key) do nothing;
  end if;
end;
$$;

-- Human-friendly description of a session, embedded in notification payloads.
create or replace function public.session_payload(p_session_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'session_id', s.id,
    'class_name', coalesce(s.title, c.name),
    'starts_at', s.starts_at,
    'ends_at', s.ends_at,
    'date_label', to_char(s.starts_at at time zone 'Europe/London', 'FMDay FMDD FMMonth'),
    'time_label', to_char(s.starts_at at time zone 'Europe/London', 'HH24:MI'),
    'status', s.status
  )
  from public.class_sessions s
  join public.classes c on c.id = s.class_id
  where s.id = p_session_id;
$$;

-- Atomically claim a batch of pending notifications for delivery.
create or replace function public.claim_notifications(p_limit integer default 25, p_channel text default 'email')
returns setof public.notifications
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Recover rows stuck in 'processing' (e.g. a crashed worker).
  update public.notifications
     set status = 'pending'
   where status = 'processing'
     and updated_at < now() - interval '10 minutes'
     and attempts < 5;

  return query
  update public.notifications n
     set status = 'processing', attempts = n.attempts + 1
   where n.id in (
     select id from public.notifications
      where status = 'pending'
        and channel = p_channel::public.notification_channel
        and scheduled_for <= now()
      order by created_at
      limit p_limit
      for update skip locked
   )
  returning n.*;
end;
$$;

-- ---------------------------------------------------------------------------
-- Membership access
-- ---------------------------------------------------------------------------
-- The member's best currently-valid subscription (if any).
create or replace function public.active_subscription(p_user uuid)
returns table (
  subscription_id uuid,
  plan_id uuid,
  plan_name text,
  access_all_classes boolean,
  allowed_weekdays smallint[]
)
language sql
stable
security definer
set search_path = public
as $$
  select s.id, p.id, p.name, p.access_all_classes, p.allowed_weekdays
  from public.subscriptions s
  join public.membership_plans p on p.id = s.plan_id
  where s.user_id = p_user
    and s.status in ('active', 'trialing')
  order by p.access_all_classes desc, cardinality(p.allowed_weekdays) desc, s.created_at desc
  limit 1;
$$;

-- Returns NULL when the member may book the session, otherwise a reason code.
-- Capacity is checked separately (by the caller, under lock).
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
  end if;

  return null;
end;
$$;

-- ---------------------------------------------------------------------------
-- Counters (kept in sync by triggers, always recomputed — never drift)
-- ---------------------------------------------------------------------------
create or replace function public.refresh_session_counts(p_session_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update public.class_sessions s
     set booked_count = (
           select count(*) from public.bookings b
            where b.session_id = s.id and b.status <> 'cancelled'
         ),
         waitlist_count = (
           select count(*) from public.waitlist_entries w
            where w.session_id = s.id and w.status = 'waiting'
         )
   where s.id = p_session_id;
$$;

create or replace function public.bookings_after_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'DELETE' then
    perform public.refresh_session_counts(old.session_id);
    return old;
  end if;

  perform public.refresh_session_counts(new.session_id);

  -- Notifications driven by the data change itself.
  if tg_op = 'INSERT' and new.status = 'confirmed' then
    perform public.enqueue_notification(
      new.user_id,
      case when new.source = 'waitlist' then 'waitlist_promoted' else 'booking_confirmed' end,
      public.session_payload(new.session_id) || jsonb_build_object('booking_id', new.id, 'source', new.source)
    );
  elsif tg_op = 'UPDATE'
        and old.status <> 'cancelled' and new.status = 'cancelled'
        and coalesce(new.cancelled_by, 'member') in ('member', 'admin') then
    perform public.enqueue_notification(
      new.user_id,
      'booking_cancelled',
      public.session_payload(new.session_id)
        || jsonb_build_object('booking_id', new.id, 'cancelled_by', new.cancelled_by,
                              'reason', new.cancellation_reason)
    );
  end if;
  return new;
end;
$$;

create trigger bookings_after_change
  after insert or update of status or delete on public.bookings
  for each row execute function public.bookings_after_change();

create or replace function public.waitlist_after_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'DELETE' then
    perform public.refresh_session_counts(old.session_id);
    return old;
  end if;
  perform public.refresh_session_counts(new.session_id);
  if tg_op = 'INSERT' and new.status = 'waiting' then
    perform public.enqueue_notification(
      new.user_id, 'waitlist_joined',
      public.session_payload(new.session_id) || jsonb_build_object(
        'position', (select count(*) from public.waitlist_entries w
                      where w.session_id = new.session_id and w.status = 'waiting'
                        and w.created_at <= new.created_at)
      )
    );
  end if;
  return new;
end;
$$;

create trigger waitlist_after_change
  after insert or update of status or delete on public.waitlist_entries
  for each row execute function public.waitlist_after_change();

-- Class cancelled / time changed → tell everyone booked (and waiting).
create or replace function public.class_sessions_after_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  r record;
  v_payload jsonb;
begin
  if old.status = 'scheduled' and new.status = 'cancelled' then
    v_payload := public.session_payload(new.id) || jsonb_build_object('reason', new.cancellation_reason);
    for r in
      select user_id from public.bookings where session_id = new.id and status = 'confirmed'
      union
      select user_id from public.waitlist_entries where session_id = new.id and status = 'waiting'
    loop
      perform public.enqueue_notification(r.user_id, 'class_cancelled', v_payload);
    end loop;
  elsif new.status = 'scheduled'
        and (old.starts_at is distinct from new.starts_at) then
    v_payload := public.session_payload(new.id) || jsonb_build_object(
      'previous_starts_at', old.starts_at,
      'previous_date_label', to_char(old.starts_at at time zone 'Europe/London', 'FMDay FMDD FMMonth'),
      'previous_time_label', to_char(old.starts_at at time zone 'Europe/London', 'HH24:MI')
    );
    for r in
      select user_id from public.bookings where session_id = new.id and status = 'confirmed'
      union
      select user_id from public.waitlist_entries where session_id = new.id and status = 'waiting'
    loop
      perform public.enqueue_notification(r.user_id, 'class_time_changed', v_payload);
    end loop;
  end if;
  return new;
end;
$$;

create trigger class_sessions_after_update
  after update of status, starts_at on public.class_sessions
  for each row execute function public.class_sessions_after_update();

-- Payment events.
create or replace function public.payments_after_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_payload jsonb;
  v_plan text;
begin
  if tg_op = 'UPDATE' and old.status = new.status then
    return new;
  end if;

  select p.name into v_plan
    from public.subscriptions s join public.membership_plans p on p.id = s.plan_id
   where s.id = new.subscription_id;

  v_payload := jsonb_build_object(
    'payment_id', new.id,
    'amount_pence', new.amount_pence,
    'currency', new.currency,
    'plan_name', v_plan,
    'hosted_invoice_url', new.hosted_invoice_url,
    'period_end', new.period_end,
    'failure_message', new.failure_message
  );

  if new.status = 'paid' then
    perform public.enqueue_notification(
      new.user_id,
      case when new.billing_reason = 'subscription_cycle' then 'subscription_renewed' else 'payment_succeeded' end,
      v_payload,
      'payment_paid:' || new.id
    );
  elsif new.status = 'failed' then
    perform public.enqueue_notification(
      new.user_id, 'payment_failed', v_payload,
      'payment_failed:' || new.id || ':' || to_char(now(), 'YYYYMMDDHH24')
    );
  end if;
  return new;
end;
$$;

create trigger payments_after_change
  after insert or update of status on public.payments
  for each row execute function public.payments_after_change();

-- Subscription lifecycle events.
create or replace function public.subscriptions_after_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_plan public.membership_plans;
  v_payload jsonb;
  v_was_live boolean;
  v_is_live boolean;
begin
  select * into v_plan from public.membership_plans where id = new.plan_id;
  v_payload := jsonb_build_object(
    'subscription_id', new.id,
    'plan_name', v_plan.name,
    'price_pence', coalesce(new.price_pence, v_plan.price_pence),
    'current_period_end', new.current_period_end,
    'status', new.status
  );
  v_is_live := new.status in ('active', 'trialing');
  v_was_live := tg_op = 'UPDATE' and old.status in ('active', 'trialing');

  if v_is_live and not v_was_live then
    perform public.enqueue_notification(new.user_id, 'membership_activated', v_payload,
      'membership_activated:' || new.id || ':' || coalesce(new.current_period_start::text, new.created_at::text));
  elsif tg_op = 'UPDATE' and v_is_live and old.plan_id <> new.plan_id then
    select jsonb_build_object('previous_plan_name', name) || v_payload into v_payload
      from public.membership_plans where id = old.plan_id;
    perform public.enqueue_notification(new.user_id, 'membership_changed', v_payload);
  end if;

  if tg_op = 'UPDATE' and v_is_live and not old.cancel_at_period_end and new.cancel_at_period_end then
    perform public.enqueue_notification(new.user_id, 'membership_cancellation_scheduled', v_payload);
  end if;

  if tg_op = 'UPDATE' and old.status <> 'canceled' and new.status = 'canceled' then
    perform public.enqueue_notification(new.user_id, 'membership_ended', v_payload,
      'membership_ended:' || new.id);
  end if;
  return new;
end;
$$;

create trigger subscriptions_after_change
  after insert or update of status, plan_id, cancel_at_period_end on public.subscriptions
  for each row execute function public.subscriptions_after_change();

-- ---------------------------------------------------------------------------
-- Session generation from recurring schedules
-- ---------------------------------------------------------------------------
create or replace function public.generate_sessions(p_days integer default null)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_today date := (now() at time zone 'Europe/London')::date;
  v_days integer := coalesce(p_days, public.gym_setting_int('booking_window_days', 14) + 14);
  v_count integer;
begin
  insert into public.class_sessions (class_id, schedule_id, session_date, starts_at, ends_at, capacity)
  select s.class_id,
         s.id,
         d::date,
         (d::date + s.start_time) at time zone 'Europe/London',
         (d::date + s.start_time + make_interval(mins => s.duration_minutes)) at time zone 'Europe/London',
         s.capacity
    from public.class_schedules s
    join public.classes c on c.id = s.class_id and c.is_active
   cross join generate_series(v_today, v_today + v_days, interval '1 day') as d
   where s.is_active
     and extract(isodow from d)::integer = s.weekday
     and d::date >= s.effective_from
     and (s.effective_until is null or d::date <= s.effective_until)
     and ((d::date + s.start_time) at time zone 'Europe/London') > now()
  on conflict (schedule_id, session_date) where schedule_id is not null do nothing;

  get diagnostics v_count = row_count;

  update public.gym_settings set sessions_generated_through = v_today + v_days where id = 1;
  return v_count;
end;
$$;

-- Cheap, idempotent top-up that any signed-in page can call.
create or replace function public.ensure_upcoming_sessions()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_through date;
  v_today date := (now() at time zone 'Europe/London')::date;
begin
  select sessions_generated_through into v_through from public.gym_settings where id = 1;
  if v_through is null or v_through < v_today + public.gym_setting_int('booking_window_days', 14) + 7 then
    perform public.generate_sessions(null);
  end if;
end;
$$;

-- ---------------------------------------------------------------------------
-- Waiting list processing
-- ---------------------------------------------------------------------------
-- Fills free spaces from the waiting list in join order. Close to class time
-- (inside the auto-promote cutoff) members are instead told a space is free,
-- so nobody is silently booked into a class minutes before it starts.
create or replace function public.process_waitlist(p_session_id uuid)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_session public.class_sessions;
  v_entry public.waitlist_entries;
  v_cutoff integer := public.gym_setting_int('waitlist_auto_promote_cutoff_minutes', 120);
  v_promoted integer := 0;
  r record;
begin
  select * into v_session from public.class_sessions where id = p_session_id for update;
  if not found or v_session.status <> 'scheduled' or v_session.starts_at <= now() then
    return 0;
  end if;

  loop
    select * into v_session from public.class_sessions where id = p_session_id;
    exit when v_session.booked_count >= v_session.capacity;

    if now() >= v_session.starts_at - make_interval(mins => v_cutoff) then
      for r in
        update public.waitlist_entries
           set notified_at = now()
         where session_id = p_session_id and status = 'waiting' and notified_at is null
        returning user_id
      loop
        perform public.enqueue_notification(r.user_id, 'waitlist_space_available',
          public.session_payload(p_session_id));
      end loop;
      exit;
    end if;

    select * into v_entry from public.waitlist_entries
     where session_id = p_session_id and status = 'waiting'
     order by created_at
     limit 1
     for update;
    exit when not found;

    if public.booking_ineligibility_reason(v_entry.user_id, p_session_id) is null
       and not exists (select 1 from public.bookings
                        where session_id = p_session_id and user_id = v_entry.user_id
                          and status <> 'cancelled') then
      update public.waitlist_entries
         set status = 'promoted', promoted_at = now()
       where id = v_entry.id;
      insert into public.bookings (session_id, user_id, source)
      values (p_session_id, v_entry.user_id, 'waitlist');
      v_promoted := v_promoted + 1;
    else
      update public.waitlist_entries set status = 'expired', cancelled_at = now() where id = v_entry.id;
    end if;
  end loop;

  return v_promoted;
end;
$$;

-- ---------------------------------------------------------------------------
-- Member actions
-- ---------------------------------------------------------------------------
create or replace function public.book_session(p_session_id uuid)
returns public.bookings
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_session public.class_sessions;
  v_reason text;
  v_booking public.bookings;
begin
  if v_uid is null then
    raise exception 'not_authenticated';
  end if;

  -- Serialise all booking attempts for this class.
  select * into v_session from public.class_sessions where id = p_session_id for update;
  if not found then
    raise exception 'session_not_found';
  end if;

  v_reason := public.booking_ineligibility_reason(v_uid, p_session_id);
  if v_reason is not null then
    raise exception '%', v_reason;
  end if;

  if exists (select 1 from public.bookings
              where session_id = p_session_id and user_id = v_uid and status <> 'cancelled') then
    raise exception 'already_booked';
  end if;

  if v_session.booked_count >= v_session.capacity then
    raise exception 'class_full';
  end if;

  insert into public.bookings (session_id, user_id, source)
  values (p_session_id, v_uid, 'member')
  returning * into v_booking;

  update public.waitlist_entries
     set status = 'cancelled', cancelled_at = now()
   where session_id = p_session_id and user_id = v_uid and status = 'waiting';

  return v_booking;
end;
$$;

create or replace function public.cancel_booking(p_booking_id uuid)
returns public.bookings
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_session_id uuid;
  v_session public.class_sessions;
  v_booking public.bookings;
  v_cutoff integer := public.gym_setting_int('cancellation_cutoff_minutes', 0);
begin
  if v_uid is null then
    raise exception 'not_authenticated';
  end if;

  select session_id into v_session_id from public.bookings where id = p_booking_id and user_id = v_uid;
  if v_session_id is null then
    raise exception 'booking_not_found';
  end if;

  select * into v_session from public.class_sessions where id = v_session_id for update;
  select * into v_booking from public.bookings where id = p_booking_id for update;

  if v_booking.status <> 'confirmed' then
    raise exception 'booking_not_active';
  end if;
  if v_session.starts_at <= now() then
    raise exception 'class_started';
  end if;
  if v_session.status = 'scheduled' and now() > v_session.starts_at - make_interval(mins => v_cutoff) then
    raise exception 'cancellation_window_closed';
  end if;

  update public.bookings
     set status = 'cancelled', cancelled_at = now(), cancelled_by = 'member'
   where id = p_booking_id
  returning * into v_booking;

  perform public.process_waitlist(v_session_id);
  return v_booking;
end;
$$;

create or replace function public.join_waitlist(p_session_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_session public.class_sessions;
  v_reason text;
  v_entry public.waitlist_entries;
  v_position integer;
begin
  if v_uid is null then
    raise exception 'not_authenticated';
  end if;

  select * into v_session from public.class_sessions where id = p_session_id for update;
  if not found then
    raise exception 'session_not_found';
  end if;

  v_reason := public.booking_ineligibility_reason(v_uid, p_session_id);
  if v_reason is not null then
    raise exception '%', v_reason;
  end if;

  if exists (select 1 from public.bookings
              where session_id = p_session_id and user_id = v_uid and status <> 'cancelled') then
    raise exception 'already_booked';
  end if;
  if exists (select 1 from public.waitlist_entries
              where session_id = p_session_id and user_id = v_uid and status = 'waiting') then
    raise exception 'already_on_waitlist';
  end if;
  if v_session.booked_count < v_session.capacity then
    raise exception 'spaces_available';
  end if;

  insert into public.waitlist_entries (session_id, user_id)
  values (p_session_id, v_uid)
  returning * into v_entry;

  select count(*) into v_position from public.waitlist_entries
   where session_id = p_session_id and status = 'waiting' and created_at <= v_entry.created_at;

  return jsonb_build_object('id', v_entry.id, 'position', v_position);
end;
$$;

create or replace function public.leave_waitlist(p_session_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'not_authenticated';
  end if;
  update public.waitlist_entries
     set status = 'cancelled', cancelled_at = now()
   where session_id = p_session_id and user_id = auth.uid() and status = 'waiting';
  if not found then
    raise exception 'not_on_waitlist';
  end if;
end;
$$;

-- Waiting list positions for the signed-in member.
create or replace function public.my_waitlist_positions()
returns table (session_id uuid, entry_id uuid, waitlist_position integer)
language sql
stable
security definer
set search_path = public
as $$
  select w.session_id, w.id,
         (select count(*)::integer from public.waitlist_entries w2
           where w2.session_id = w.session_id and w2.status = 'waiting'
             and w2.created_at <= w.created_at)
    from public.waitlist_entries w
   where w.user_id = auth.uid() and w.status = 'waiting';
$$;

-- ---------------------------------------------------------------------------
-- Admin: sessions
-- ---------------------------------------------------------------------------
-- Cancels (and detaches) future sessions of a schedule from a date. Sessions
-- with no bookings or waiting list are removed outright.
create or replace function public.retire_schedule_sessions(
  p_schedule_id uuid, p_from date, p_reason text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_cancelled integer := 0;
  v_deleted integer := 0;
  r record;
begin
  for r in
    select s.id,
           exists (select 1 from public.bookings b where b.session_id = s.id)
           or exists (select 1 from public.waitlist_entries w where w.session_id = s.id) as has_people
      from public.class_sessions s
     where s.schedule_id = p_schedule_id
       and s.session_date >= p_from
       and s.starts_at > now()
     for update
  loop
    if r.has_people then
      perform public.cancel_session_internal(r.id, p_reason);
      update public.class_sessions set schedule_id = null where id = r.id;
      v_cancelled := v_cancelled + 1;
    else
      delete from public.class_sessions where id = r.id;
      v_deleted := v_deleted + 1;
    end if;
  end loop;
  return jsonb_build_object('cancelled', v_cancelled, 'removed', v_deleted);
end;
$$;

create or replace function public.cancel_session_internal(p_session_id uuid, p_reason text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.class_sessions
     set status = 'cancelled', cancellation_reason = p_reason, cancelled_at = now()
   where id = p_session_id and status = 'scheduled';
  -- The trigger above has already notified members; release their places quietly.
  update public.bookings
     set status = 'cancelled', cancelled_at = now(), cancelled_by = 'system',
         cancellation_reason = coalesce(p_reason, 'Class cancelled')
   where session_id = p_session_id and status = 'confirmed';
  update public.waitlist_entries
     set status = 'cancelled', cancelled_at = now()
   where session_id = p_session_id and status = 'waiting';
end;
$$;

create or replace function public.admin_cancel_session(
  p_session_id uuid, p_reason text default null, p_notify boolean default true
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.assert_admin();
  if not p_notify then
    perform set_config('kore.suppress_notifications', 'on', true);
  end if;
  perform 1 from public.class_sessions where id = p_session_id for update;
  if not found then
    raise exception 'session_not_found';
  end if;
  perform public.cancel_session_internal(p_session_id, nullif(trim(p_reason), ''));
end;
$$;

create or replace function public.admin_reinstate_session(p_session_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.assert_admin();
  update public.class_sessions
     set status = 'scheduled', cancellation_reason = null, cancelled_at = null
   where id = p_session_id and status = 'cancelled' and starts_at > now();
  if not found then
    raise exception 'session_not_reinstatable';
  end if;
end;
$$;

create or replace function public.admin_create_session(
  p_class_id uuid,
  p_starts_at timestamptz,
  p_duration_minutes integer,
  p_capacity integer,
  p_title text default null,
  p_notes text default null
)
returns public.class_sessions
language plpgsql
security definer
set search_path = public
as $$
declare
  v_session public.class_sessions;
begin
  perform public.assert_admin();
  if p_starts_at <= now() then
    raise exception 'start_in_past';
  end if;
  insert into public.class_sessions
    (class_id, session_date, starts_at, ends_at, capacity, is_one_off, title, notes)
  values (
    p_class_id,
    (p_starts_at at time zone 'Europe/London')::date,
    p_starts_at,
    p_starts_at + make_interval(mins => p_duration_minutes),
    p_capacity, true, nullif(trim(p_title), ''), nullif(trim(p_notes), '')
  )
  returning * into v_session;
  return v_session;
end;
$$;

-- Edit a single occurrence (time, length, capacity, notes).
create or replace function public.admin_update_session(
  p_session_id uuid,
  p_starts_at timestamptz,
  p_duration_minutes integer,
  p_capacity integer,
  p_title text default null,
  p_notes text default null,
  p_notify boolean default true
)
returns public.class_sessions
language plpgsql
security definer
set search_path = public
as $$
declare
  v_old public.class_sessions;
  v_new public.class_sessions;
  v_new_date date := (p_starts_at at time zone 'Europe/London')::date;
begin
  perform public.assert_admin();
  if not p_notify then
    perform set_config('kore.suppress_notifications', 'on', true);
  end if;

  select * into v_old from public.class_sessions where id = p_session_id for update;
  if not found then
    raise exception 'session_not_found';
  end if;
  if v_old.starts_at <= now() then
    raise exception 'class_started';
  end if;
  if p_starts_at <= now() then
    raise exception 'start_in_past';
  end if;

  update public.class_sessions
     set starts_at = p_starts_at,
         ends_at = p_starts_at + make_interval(mins => p_duration_minutes),
         session_date = v_new_date,
         capacity = p_capacity,
         title = nullif(trim(p_title), ''),
         notes = nullif(trim(p_notes), ''),
         -- moving to another day detaches it from its weekly slot
         schedule_id = case when v_new_date = v_old.session_date then schedule_id else null end,
         is_one_off = case when v_new_date = v_old.session_date then is_one_off else true end
   where id = p_session_id
  returning * into v_new;

  if v_new.capacity > v_old.capacity then
    perform public.process_waitlist(p_session_id);
  end if;
  select * into v_new from public.class_sessions where id = p_session_id;
  return v_new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Admin: recurring schedules
-- ---------------------------------------------------------------------------
create or replace function public.admin_create_schedule(
  p_class_id uuid,
  p_weekday integer,
  p_start_time time,
  p_duration_minutes integer,
  p_capacity integer,
  p_effective_from date default null,
  p_effective_until date default null
)
returns public.class_schedules
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row public.class_schedules;
begin
  perform public.assert_admin();
  insert into public.class_schedules
    (class_id, weekday, start_time, duration_minutes, capacity, effective_from, effective_until)
  values (
    p_class_id, p_weekday, p_start_time, p_duration_minutes, p_capacity,
    coalesce(p_effective_from, (now() at time zone 'Europe/London')::date), p_effective_until
  )
  returning * into v_row;
  perform public.generate_sessions(null);
  return v_row;
end;
$$;

-- Change a weekly slot from a given date onwards.
--  * Same weekday, new time/length/capacity → upcoming sessions are moved and
--    existing bookings are kept (members are notified of the new time).
--  * Different weekday → upcoming sessions with bookings are cancelled
--    (members notified) and new sessions are created on the new day.
--  * A future effective date keeps the current slot until the day before.
create or replace function public.admin_update_schedule(
  p_schedule_id uuid,
  p_weekday integer,
  p_start_time time,
  p_duration_minutes integer,
  p_capacity integer,
  p_effective_from date default null,
  p_effective_until date default null,
  p_notify boolean default true
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_today date := (now() at time zone 'Europe/London')::date;
  v_from date := greatest(coalesce(p_effective_from, v_today), v_today);
  v_old public.class_schedules;
  v_target_id uuid;
  v_moved integer := 0;
  v_retired jsonb := '{}'::jsonb;
  r record;
  v_new_start timestamptz;
begin
  perform public.assert_admin();
  if not p_notify then
    perform set_config('kore.suppress_notifications', 'on', true);
  end if;

  select * into v_old from public.class_schedules where id = p_schedule_id for update;
  if not found then
    raise exception 'schedule_not_found';
  end if;

  if v_from > v_today and v_from > v_old.effective_from then
    -- Future-dated change: close the old slot, open a new one.
    update public.class_schedules set effective_until = v_from - 1 where id = p_schedule_id;
    insert into public.class_schedules
      (class_id, weekday, start_time, duration_minutes, capacity, effective_from, effective_until, is_active)
    values
      (v_old.class_id, p_weekday, p_start_time, p_duration_minutes, p_capacity, v_from,
       p_effective_until, v_old.is_active)
    returning id into v_target_id;
  else
    update public.class_schedules
       set weekday = p_weekday,
           start_time = p_start_time,
           duration_minutes = p_duration_minutes,
           capacity = p_capacity,
           effective_until = p_effective_until
     where id = p_schedule_id;
    v_target_id := p_schedule_id;
  end if;

  if p_weekday <> v_old.weekday then
    v_retired := public.retire_schedule_sessions(p_schedule_id, v_from, 'Class moved to a different day');
  else
    for r in
      select * from public.class_sessions
       where schedule_id = p_schedule_id
         and session_date >= v_from
         and starts_at > now()
         and status = 'scheduled'
       order by starts_at
       for update
    loop
      v_new_start := (r.session_date + p_start_time) at time zone 'Europe/London';
      update public.class_sessions
         set schedule_id = v_target_id,
             starts_at = v_new_start,
             ends_at = v_new_start + make_interval(mins => p_duration_minutes),
             capacity = p_capacity
       where id = r.id;
      if p_capacity > r.capacity then
        perform public.process_waitlist(r.id);
      end if;
      v_moved := v_moved + 1;
    end loop;
    -- cancelled future sessions follow the slot too (keeps generation unique)
    update public.class_sessions
       set schedule_id = v_target_id
     where schedule_id = p_schedule_id and session_date >= v_from and status = 'cancelled'
       and v_target_id <> p_schedule_id;
  end if;

  -- Sessions now outside the slot's end date are retired.
  if p_effective_until is not null then
    v_retired := v_retired || public.retire_schedule_sessions(v_target_id, p_effective_until + 1, 'Class no longer running');
  end if;

  perform public.generate_sessions(null);
  return jsonb_build_object('schedule_id', v_target_id, 'moved', v_moved) || v_retired;
end;
$$;

-- Pause (temporarily remove) or resume a weekly slot.
create or replace function public.admin_set_schedule_active(
  p_schedule_id uuid, p_active boolean, p_notify boolean default true
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_result jsonb := '{}'::jsonb;
begin
  perform public.assert_admin();
  if not p_notify then
    perform set_config('kore.suppress_notifications', 'on', true);
  end if;
  update public.class_schedules set is_active = p_active where id = p_schedule_id;
  if not found then
    raise exception 'schedule_not_found';
  end if;
  if p_active then
    perform public.generate_sessions(null);
  else
    v_result := public.retire_schedule_sessions(
      p_schedule_id, (now() at time zone 'Europe/London')::date, 'Class temporarily paused');
  end if;
  return v_result;
end;
$$;

create or replace function public.admin_delete_schedule(p_schedule_id uuid, p_notify boolean default true)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_result jsonb;
begin
  perform public.assert_admin();
  if not p_notify then
    perform set_config('kore.suppress_notifications', 'on', true);
  end if;
  perform 1 from public.class_schedules where id = p_schedule_id for update;
  if not found then
    raise exception 'schedule_not_found';
  end if;
  v_result := public.retire_schedule_sessions(
    p_schedule_id, (now() at time zone 'Europe/London')::date, 'Class removed from the timetable');
  delete from public.class_schedules where id = p_schedule_id; -- past sessions are kept (detached)
  return v_result;
end;
$$;

-- ---------------------------------------------------------------------------
-- Admin: bookings & waiting lists
-- ---------------------------------------------------------------------------
create or replace function public.admin_add_booking(
  p_session_id uuid, p_user_id uuid, p_override boolean default false
)
returns public.bookings
language plpgsql
security definer
set search_path = public
as $$
declare
  v_session public.class_sessions;
  v_reason text;
  v_booking public.bookings;
begin
  perform public.assert_admin();
  select * into v_session from public.class_sessions where id = p_session_id for update;
  if not found then
    raise exception 'session_not_found';
  end if;
  if v_session.status = 'cancelled' then
    raise exception 'class_cancelled';
  end if;
  if exists (select 1 from public.bookings
              where session_id = p_session_id and user_id = p_user_id and status <> 'cancelled') then
    raise exception 'already_booked';
  end if;
  if not p_override then
    v_reason := public.booking_ineligibility_reason(p_user_id, p_session_id);
    if v_reason is not null and v_reason <> 'outside_booking_window' then
      raise exception '%', v_reason;
    end if;
    if v_session.booked_count >= v_session.capacity then
      raise exception 'class_full';
    end if;
  end if;

  insert into public.bookings (session_id, user_id, source)
  values (p_session_id, p_user_id, 'admin')
  returning * into v_booking;

  update public.waitlist_entries
     set status = 'promoted', promoted_at = now()
   where session_id = p_session_id and user_id = p_user_id and status = 'waiting';
  return v_booking;
end;
$$;

create or replace function public.admin_remove_booking(
  p_booking_id uuid, p_reason text default null, p_notify boolean default true
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_session_id uuid;
begin
  perform public.assert_admin();
  if not p_notify then
    perform set_config('kore.suppress_notifications', 'on', true);
  end if;
  select session_id into v_session_id from public.bookings where id = p_booking_id;
  if v_session_id is null then
    raise exception 'booking_not_found';
  end if;
  perform 1 from public.class_sessions where id = v_session_id for update;
  update public.bookings
     set status = 'cancelled', cancelled_at = now(), cancelled_by = 'admin',
         cancellation_reason = nullif(trim(p_reason), '')
   where id = p_booking_id and status <> 'cancelled';
  perform public.process_waitlist(v_session_id);
end;
$$;

create or replace function public.admin_set_attendance(p_booking_id uuid, p_status public.booking_status)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.assert_admin();
  if p_status not in ('confirmed', 'attended', 'no_show') then
    raise exception 'invalid_status';
  end if;
  update public.bookings set status = p_status
   where id = p_booking_id and status <> 'cancelled';
  if not found then
    raise exception 'booking_not_found';
  end if;
end;
$$;

create or replace function public.admin_remove_waitlist_entry(p_entry_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.assert_admin();
  update public.waitlist_entries set status = 'cancelled', cancelled_at = now()
   where id = p_entry_id and status = 'waiting';
end;
$$;

create or replace function public.admin_promote_waitlist_entry(p_entry_id uuid, p_override boolean default false)
returns public.bookings
language plpgsql
security definer
set search_path = public
as $$
declare
  v_entry public.waitlist_entries;
begin
  perform public.assert_admin();
  select * into v_entry from public.waitlist_entries where id = p_entry_id and status = 'waiting';
  if not found then
    raise exception 'not_on_waitlist';
  end if;
  return public.admin_add_booking(v_entry.session_id, v_entry.user_id, p_override);
end;
$$;

-- ---------------------------------------------------------------------------
-- Admin: members
-- ---------------------------------------------------------------------------
create or replace function public.admin_update_member(
  p_user_id uuid,
  p_full_name text,
  p_phone text,
  p_status public.account_status,
  p_admin_notes text default null,
  p_emergency_contact_name text default null,
  p_emergency_contact_phone text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.assert_admin();
  if p_user_id = auth.uid() and p_status = 'suspended' then
    raise exception 'cannot_suspend_self';
  end if;
  update public.profiles
     set full_name = coalesce(nullif(trim(p_full_name), ''), full_name),
         phone = nullif(trim(p_phone), ''),
         status = p_status,
         admin_notes = nullif(trim(p_admin_notes), ''),
         emergency_contact_name = nullif(trim(p_emergency_contact_name), ''),
         emergency_contact_phone = nullif(trim(p_emergency_contact_phone), '')
   where id = p_user_id;
  if not found then
    raise exception 'member_not_found';
  end if;
end;
$$;

-- Memberships paid outside Stripe (cash, bank transfer, complimentary).
create or replace function public.admin_set_manual_membership(p_user_id uuid, p_plan_id uuid)
returns public.subscriptions
language plpgsql
security definer
set search_path = public
as $$
declare
  v_existing public.subscriptions;
  v_row public.subscriptions;
  v_price integer;
begin
  perform public.assert_admin();
  if exists (select 1 from public.subscriptions
              where user_id = p_user_id and provider = 'stripe'
                and status in ('active', 'trialing', 'past_due', 'unpaid', 'incomplete')) then
    raise exception 'has_stripe_subscription';
  end if;
  select price_pence into v_price from public.membership_plans where id = p_plan_id;
  if v_price is null then
    raise exception 'plan_not_found';
  end if;

  select * into v_existing from public.subscriptions
   where user_id = p_user_id and provider = 'manual' and status in ('active', 'trialing')
   order by created_at desc limit 1 for update;

  if found then
    update public.subscriptions set plan_id = p_plan_id, price_pence = v_price
     where id = v_existing.id returning * into v_row;
  else
    insert into public.subscriptions (user_id, plan_id, status, provider, price_pence, current_period_start)
    values (p_user_id, p_plan_id, 'active', 'manual', v_price, now())
    returning * into v_row;
  end if;
  return v_row;
end;
$$;

create or replace function public.admin_end_manual_membership(p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.assert_admin();
  update public.subscriptions
     set status = 'canceled', canceled_at = now(), ended_at = now()
   where user_id = p_user_id and provider = 'manual' and status in ('active', 'trialing');
end;
$$;

-- ---------------------------------------------------------------------------
-- Admin: overview statistics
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
    'mrr_pence', (select coalesce(sum(coalesce(s.price_pence, p.price_pence)), 0)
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
