-- =============================================================================
-- Explicit table permissions for the app's database roles.
--
-- Older Supabase projects (and the local CLI stack) give the `anon`,
-- `authenticated` and `service_role` roles access to every new table
-- automatically. Newer projects don't, so the app saw "permission denied".
-- This grants exactly what the app uses. Row Level Security still decides
-- which rows each person can see or change; writes by members go through
-- the checked database functions. Safe to run more than once.
-- =============================================================================
grant usage on schema public to anon, authenticated, service_role;

-- Nobody needs these through the API.
revoke truncate, trigger, references on all tables in schema public from anon, authenticated;

-- Signed-out visitors only read the public website's information.
revoke all on all tables in schema public from anon;
grant select on public.gym_settings, public.classes, public.class_schedules, public.class_sessions,
                public.membership_plans, public.plan_prices to anon;

-- Signed-in members and the owner (rows still filtered by Row Level Security).

grant select on public.bookings to authenticated;
grant delete, insert, select, update on public.bookings to service_role;
grant select on public.check_ins to authenticated;
grant delete, insert, select, update on public.check_ins to service_role;
grant select on public.class_schedules to authenticated;
grant delete, insert, select, update on public.class_schedules to service_role;
grant select on public.class_sessions to authenticated;
grant delete, insert, select, update on public.class_sessions to service_role;
grant delete, insert, select, update on public.classes to authenticated;
grant delete, insert, select, update on public.classes to service_role;
grant select on public.goal_progress to authenticated;
grant delete, insert, select, update on public.goal_progress to service_role;
grant select, update on public.gym_settings to authenticated;
grant delete, insert, select, update on public.gym_settings to service_role;
grant select on public.member_goals to authenticated;
grant delete, insert, select, update on public.member_goals to service_role;
grant insert, select, update on public.membership_plans to authenticated;
grant delete, insert, select, update on public.membership_plans to service_role;
grant select on public.notifications to authenticated;
grant delete, insert, select, update on public.notifications to service_role;
grant select on public.payments to authenticated;
grant delete, insert, select, update on public.payments to service_role;
grant select on public.plan_prices to authenticated;
grant delete, insert, select, update on public.plan_prices to service_role;
grant select on public.profiles to authenticated;
grant delete, insert, select, update on public.profiles to service_role;
grant delete, insert, select, update on public.stripe_events to service_role;
grant select on public.subscriptions to authenticated;
grant delete, insert, select, update on public.subscriptions to service_role;
grant select on public.waitlist_entries to authenticated;
grant delete, insert, select, update on public.waitlist_entries to service_role;

-- Members may edit only these columns of their own profile and notifications.
grant update (full_name, phone, emergency_contact_name, emergency_contact_phone, notify_email, notify_sms)
  on public.profiles to authenticated;
grant update (read_at) on public.notifications to authenticated;

-- The server (service role) runs scheduled jobs, webhooks and emails.
grant execute on all functions in schema public to service_role;

-- Tables and functions added by later migrations stay usable by the server.
alter default privileges in schema public grant select, insert, update, delete on tables to service_role;
alter default privileges in schema public grant execute on functions to service_role;
