/** Friendly copy for the error codes raised by the database functions. */
const MESSAGES: Record<string, string> = {
  not_authenticated: "Please sign in to continue.",
  not_authorised: "You don't have permission to do that.",
  profile_not_found: "We couldn't find your account. Please sign in again.",
  account_suspended: "Your account is currently paused. Please contact KORE.",
  session_not_found: "That class no longer exists.",
  class_cancelled: "This class has been cancelled.",
  class_started: "This class has already started.",
  outside_booking_window: "Bookings for this class haven't opened yet.",
  no_active_membership: "You need an active membership to book classes.",
  payment_issue: "There's a problem with your latest payment. Update your billing details to keep booking.",
  not_included_in_plan: "This class isn't included in your membership.",
  weekly_limit_reached: "You've used all your sessions for that week. Cancel one, or upgrade your membership for more.",
  already_booked: "You're already booked into this class.",
  class_full: "Sorry — that class has just filled up. You can join the waiting list.",
  booking_not_found: "We couldn't find that booking.",
  booking_not_active: "That booking has already been cancelled.",
  cancellation_window_closed: "It's too close to the class to cancel online. Please contact KORE.",
  already_on_waitlist: "You're already on the waiting list.",
  spaces_available: "Good news — there are spaces available. Book now instead.",
  not_on_waitlist: "You're not on the waiting list for this class.",
  start_in_past: "Please choose a time in the future.",
  session_not_reinstatable: "Only future cancelled classes can be reinstated.",
  schedule_not_found: "That timetable slot no longer exists.",
  has_stripe_subscription: "This member pays by card. Change their plan through billing instead.",
  plan_not_found: "That membership no longer exists.",
  member_not_found: "We couldn't find that member.",
  cannot_suspend_self: "You can't suspend your own account.",
  invalid_status: "That status isn't valid.",
  too_many_goals: "You can have up to 6 active goals. Mark one achieved or remove one first.",
  goal_not_found: "We couldn't find that goal.",
  invalid_check_in: "Fill in your steps, protein days, water and sessions for the week.",
  check_in_locked: "Your coach has already replied to this week's check-in, so it can't be changed.",
  reply_required: "Write a reply first.",
  check_in_not_found: "We couldn't find that check-in.",
};

export function friendlyError(error: unknown, fallback = "Something went wrong. Please try again.") {
  const raw = typeof error === "string" ? error : (error as { message?: string } | null)?.message ?? "";
  const code = raw.trim();
  if (MESSAGES[code]) return MESSAGES[code];
  if (/duplicate key.*bookings_one_live_per_member/.test(raw)) return MESSAGES.already_booked;
  if (/permission denied|row-level security/i.test(raw)) return MESSAGES.not_authorised;
  return fallback;
}

export const errorCode = (error: unknown) =>
  ((error as { message?: string } | null)?.message ?? "").trim();
