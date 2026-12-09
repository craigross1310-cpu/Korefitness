-- =============================================================================
-- KORE Fitness — Row Level Security & privileges
-- =============================================================================
-- Principles:
--  * Members can read their own personal data only.
--  * Timetable, plans and public gym details are readable by everyone.
--  * All booking / waitlist writes go through SECURITY DEFINER functions that
--    enforce the rules; there are no direct INSERT/UPDATE policies for members.
--  * Admin rights come from profiles.role = 'admin' (checked by is_admin()).
--  * Stripe webhooks use the service role (bypasses RLS) from the server only.

alter table public.profiles enable row level security;
alter table public.membership_plans enable row level security;
alter table public.plan_prices enable row level security;
alter table public.subscriptions enable row level security;
alter table public.classes enable row level security;
alter table public.class_schedules enable row level security;
alter table public.class_sessions enable row level security;
alter table public.bookings enable row level security;
alter table public.waitlist_entries enable row level security;
alter table public.payments enable row level security;
alter table public.notifications enable row level security;
alter table public.gym_settings enable row level security;
alter table public.stripe_events enable row level security;

-- ---------------------------------------------------------------------------
-- Profiles
-- ---------------------------------------------------------------------------
create policy "profiles: read own" on public.profiles
  for select to authenticated using (id = auth.uid());
create policy "profiles: admin read all" on public.profiles
  for select to authenticated using (public.is_admin());
create policy "profiles: update own" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- Members may only change these columns on their own row; role, status,
-- Stripe ids and admin notes are off-limits (admins use admin_update_member).
revoke insert, update, delete on public.profiles from anon, authenticated;
grant update (full_name, phone, emergency_contact_name, emergency_contact_phone, notify_email, notify_sms)
  on public.profiles to authenticated;

-- ---------------------------------------------------------------------------
-- Membership plans
-- ---------------------------------------------------------------------------
create policy "plans: public read" on public.membership_plans
  for select to anon, authenticated using (is_active or public.is_admin());
create policy "plans: read own plan" on public.membership_plans
  for select to authenticated using (
    exists (select 1 from public.subscriptions s where s.plan_id = membership_plans.id and s.user_id = auth.uid())
  );
create policy "plans: admin update" on public.membership_plans
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "plans: admin insert" on public.membership_plans
  for insert to authenticated with check (public.is_admin());
revoke delete on public.membership_plans from anon, authenticated;

create policy "plan prices: admin read" on public.plan_prices
  for select to authenticated using (public.is_admin());
revoke insert, update, delete on public.plan_prices from anon, authenticated;

-- ---------------------------------------------------------------------------
-- Subscriptions & payments (written by webhooks / admin functions only)
-- ---------------------------------------------------------------------------
create policy "subscriptions: read own" on public.subscriptions
  for select to authenticated using (user_id = auth.uid() or public.is_admin());
revoke insert, update, delete on public.subscriptions from anon, authenticated;

create policy "payments: read own" on public.payments
  for select to authenticated using (user_id = auth.uid() or public.is_admin());
revoke insert, update, delete on public.payments from anon, authenticated;

-- ---------------------------------------------------------------------------
-- Classes / schedules / sessions
-- ---------------------------------------------------------------------------
create policy "classes: public read" on public.classes
  for select to anon, authenticated using (true);
create policy "classes: admin write" on public.classes
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "schedules: public read" on public.class_schedules
  for select to anon, authenticated using (true);
revoke insert, update, delete on public.class_schedules from anon, authenticated;

create policy "sessions: public read" on public.class_sessions
  for select to anon, authenticated using (true);
revoke insert, update, delete on public.class_sessions from anon, authenticated;

-- ---------------------------------------------------------------------------
-- Bookings & waiting list
-- ---------------------------------------------------------------------------
create policy "bookings: read own" on public.bookings
  for select to authenticated using (user_id = auth.uid() or public.is_admin());
revoke insert, update, delete on public.bookings from anon, authenticated;

create policy "waitlist: read own" on public.waitlist_entries
  for select to authenticated using (user_id = auth.uid() or public.is_admin());
revoke insert, update, delete on public.waitlist_entries from anon, authenticated;

-- ---------------------------------------------------------------------------
-- Notifications
-- ---------------------------------------------------------------------------
create policy "notifications: read own" on public.notifications
  for select to authenticated using (user_id = auth.uid() or public.is_admin());
create policy "notifications: mark own read" on public.notifications
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
revoke insert, update, delete on public.notifications from anon, authenticated;
grant update (read_at) on public.notifications to authenticated;

-- ---------------------------------------------------------------------------
-- Gym settings
-- ---------------------------------------------------------------------------
create policy "settings: public read" on public.gym_settings
  for select to anon, authenticated using (true);
create policy "settings: admin update" on public.gym_settings
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
revoke insert, delete on public.gym_settings from anon, authenticated;

-- Stripe events: no client access at all (RLS on, no policies).
revoke all on public.stripe_events from anon, authenticated;

-- ---------------------------------------------------------------------------
-- Function privileges
-- ---------------------------------------------------------------------------
-- Supabase grants EXECUTE on new functions to anon/authenticated by default.
-- Lock everything down, then open up exactly what clients need.
revoke execute on all functions in schema public from public, anon, authenticated;

-- Used inside RLS policies.
grant execute on function public.is_admin() to anon, authenticated;

-- Member-facing RPCs.
grant execute on function public.book_session(uuid) to authenticated;
grant execute on function public.cancel_booking(uuid) to authenticated;
grant execute on function public.join_waitlist(uuid) to authenticated;
grant execute on function public.leave_waitlist(uuid) to authenticated;
grant execute on function public.my_waitlist_positions() to authenticated;
grant execute on function public.ensure_upcoming_sessions() to anon, authenticated;

-- Admin RPCs (each one re-checks is_admin() internally).
grant execute on function public.admin_cancel_session(uuid, text, boolean) to authenticated;
grant execute on function public.admin_reinstate_session(uuid) to authenticated;
grant execute on function public.admin_create_session(uuid, timestamptz, integer, integer, text, text) to authenticated;
grant execute on function public.admin_update_session(uuid, timestamptz, integer, integer, text, text, boolean) to authenticated;
grant execute on function public.admin_create_schedule(uuid, integer, time, integer, integer, date, date) to authenticated;
grant execute on function public.admin_update_schedule(uuid, integer, time, integer, integer, date, date, boolean) to authenticated;
grant execute on function public.admin_set_schedule_active(uuid, boolean, boolean) to authenticated;
grant execute on function public.admin_delete_schedule(uuid, boolean) to authenticated;
grant execute on function public.admin_add_booking(uuid, uuid, boolean) to authenticated;
grant execute on function public.admin_remove_booking(uuid, text, boolean) to authenticated;
grant execute on function public.admin_set_attendance(uuid, public.booking_status) to authenticated;
grant execute on function public.admin_remove_waitlist_entry(uuid) to authenticated;
grant execute on function public.admin_promote_waitlist_entry(uuid, boolean) to authenticated;
grant execute on function public.admin_update_member(uuid, text, text, public.account_status, text, text, text) to authenticated;
grant execute on function public.admin_set_manual_membership(uuid, uuid) to authenticated;
grant execute on function public.admin_end_manual_membership(uuid) to authenticated;
grant execute on function public.admin_overview_stats() to authenticated;

-- Server-only (service role): queue processing, generation, internals.
grant execute on all functions in schema public to service_role;

-- Future functions should not be callable by clients unless granted explicitly.
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;
