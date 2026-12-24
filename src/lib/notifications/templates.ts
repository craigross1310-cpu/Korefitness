import { formatDate, formatMoney } from "@/lib/format";

export type NotificationPayload = Record<string, unknown> & {
  class_name?: string;
  date_label?: string;
  time_label?: string;
  previous_date_label?: string;
  previous_time_label?: string;
  reason?: string | null;
  position?: number;
  plan_name?: string;
  previous_plan_name?: string;
  amount_pence?: number;
  price_pence?: number;
  currency?: string;
  hosted_invoice_url?: string | null;
  current_period_end?: string | null;
  period_end?: string | null;
  cancelled_by?: string | null;
};

export type RenderContext = { firstName: string; siteUrl: string; gymName: string };

export type Rendered = {
  subject: string;
  heading: string;
  lines: string[];
  cta?: { label: string; url: string };
  /** One-line summary used for SMS and in-app activity. */
  short: string;
};

const when = (p: NotificationPayload) => [p.date_label, p.time_label].filter(Boolean).join(" at ");

export function renderNotification(type: string, p: NotificationPayload, ctx: RenderContext): Rendered {
  const cls = p.class_name ?? "your class";
  const url = (path: string) => `${ctx.siteUrl}${path}`;
  const money = (pence?: number) => formatMoney(pence ?? 0, p.currency ?? "gbp");

  switch (type) {
    case "booking_confirmed":
      return {
        subject: `You're booked: ${cls}, ${when(p)}`,
        heading: "You're booked in",
        lines: [`Your place in ${cls} on ${when(p)} is confirmed.`, "Need to change plans? You can cancel from My Bookings and your space goes to the next person."],
        cta: { label: "View my bookings", url: url("/bookings") },
        short: `Booked: ${cls}, ${when(p)}`,
      };
    case "booking_cancelled":
      return {
        subject: `Booking cancelled: ${cls}, ${when(p)}`,
        heading: "Booking cancelled",
        lines: [
          p.cancelled_by === "admin"
            ? `KORE has removed your booking for ${cls} on ${when(p)}.${p.reason ? ` Reason: ${p.reason}.` : ""}`
            : `Your booking for ${cls} on ${when(p)} has been cancelled.`,
          "Your space has been released.",
        ],
        cta: { label: "Book another class", url: url("/classes") },
        short: `Cancelled: ${cls}, ${when(p)}`,
      };
    case "waitlist_joined":
      return {
        subject: `On the waiting list: ${cls}, ${when(p)}`,
        heading: "You're on the waiting list",
        lines: [
          `${cls} on ${when(p)} is full. You're number ${p.position ?? "—"} on the waiting list.`,
          "If a space opens up we'll book you in automatically and email you straight away.",
        ],
        cta: { label: "View timetable", url: url("/classes") },
        short: `Waiting list #${p.position ?? "—"}: ${cls}, ${when(p)}`,
      };
    case "waitlist_promoted":
      return {
        subject: `A space opened up — you're in: ${cls}, ${when(p)}`,
        heading: "You're off the waiting list",
        lines: [`A space opened up in ${cls} on ${when(p)} and we've booked you in.`, "Can't make it any more? Please cancel so the next person can take your place."],
        cta: { label: "View my bookings", url: url("/bookings") },
        short: `Off the waiting list: ${cls}, ${when(p)}`,
      };
    case "waitlist_space_available":
      return {
        subject: `Space available: ${cls}, ${when(p)}`,
        heading: "A space is available",
        lines: [`A space has opened in ${cls} on ${when(p)}. It's close to class time, so it's first come, first served.`],
        cta: { label: "Book now", url: url("/classes") },
        short: `Space available: ${cls}, ${when(p)}`,
      };
    case "class_cancelled":
      return {
        subject: `Class cancelled: ${cls}, ${when(p)}`,
        heading: "Class cancelled",
        lines: [
          `Unfortunately ${cls} on ${when(p)} has been cancelled.${p.reason ? ` ${p.reason}.` : ""}`,
          "Your booking has been removed. We're sorry for the change — find another session on the timetable.",
        ],
        cta: { label: "View timetable", url: url("/classes") },
        short: `Class cancelled: ${cls}, ${when(p)}`,
      };
    case "class_time_changed":
      return {
        subject: `Time change: ${cls} now ${when(p)}`,
        heading: "Your class time has changed",
        lines: [
          `${cls} has moved from ${[p.previous_date_label, p.previous_time_label].filter(Boolean).join(" at ")} to ${when(p)}.`,
          "You're still booked in. If the new time doesn't work, you can cancel from My Bookings.",
        ],
        cta: { label: "View my bookings", url: url("/bookings") },
        short: `Time change: ${cls} now ${when(p)}`,
      };
    case "membership_activated":
      return {
        subject: `Welcome to ${ctx.gymName} — ${p.plan_name ?? "your membership"} is active`,
        heading: "Your membership is active",
        lines: [`Welcome to ${ctx.gymName}. Your ${p.plan_name ?? ""} membership is now active.`, "You can book your first class right away."],
        cta: { label: "Book a class", url: url("/classes") },
        short: `${p.plan_name ?? "Membership"} active`,
      };
    case "membership_changed":
      return {
        subject: `Membership updated to ${p.plan_name}`,
        heading: "Membership updated",
        lines: [`Your membership has changed from ${p.previous_plan_name ?? "your previous plan"} to ${p.plan_name}.`],
        cta: { label: "View membership", url: url("/membership") },
        short: `Membership changed to ${p.plan_name}`,
      };
    case "membership_cancellation_scheduled":
      return {
        subject: "Your membership will end",
        heading: "Cancellation confirmed",
        lines: [
          `Your ${p.plan_name ?? ""} membership will end${p.current_period_end ? ` on ${formatDate(p.current_period_end)}` : " at the end of your billing period"}.`,
          "You can keep booking until then, and you can resume at any time before it ends.",
        ],
        cta: { label: "Manage membership", url: url("/membership") },
        short: "Membership set to end",
      };
    case "membership_ended":
      return {
        subject: "Your KORE membership has ended",
        heading: "Membership ended",
        lines: [`Your ${p.plan_name ?? ""} membership has ended. We'd love to see you back — rejoin any time.`],
        cta: { label: "Rejoin KORE", url: url("/membership") },
        short: "Membership ended",
      };
    case "payment_succeeded":
      return {
        subject: `Payment received — ${money(p.amount_pence)}`,
        heading: "Payment received",
        lines: [`Thanks — we've received your payment of ${money(p.amount_pence)}${p.plan_name ? ` for ${p.plan_name}` : ""}.`],
        cta: p.hosted_invoice_url ? { label: "View receipt", url: p.hosted_invoice_url } : { label: "View membership", url: url("/membership") },
        short: `Payment received ${money(p.amount_pence)}`,
      };
    case "subscription_renewed":
      return {
        subject: `Membership renewed — ${money(p.amount_pence)}`,
        heading: "Membership renewed",
        lines: [
          `Your ${p.plan_name ?? ""} membership has renewed and ${money(p.amount_pence)} has been paid.`,
          p.period_end ? `Next renewal: ${formatDate(p.period_end)}.` : "",
        ].filter(Boolean),
        cta: p.hosted_invoice_url ? { label: "View receipt", url: p.hosted_invoice_url } : undefined,
        short: `Membership renewed ${money(p.amount_pence)}`,
      };
    case "subscription_renewal_upcoming":
      return {
        subject: "Your membership renews soon",
        heading: "Renewal reminder",
        lines: [
          `Your ${p.plan_name ?? ""} membership renews${p.period_end ? ` on ${formatDate(p.period_end)}` : " soon"} for ${money(p.amount_pence)}.`,
          "No action needed — just make sure your card details are up to date.",
        ],
        cta: { label: "Manage billing", url: url("/membership") },
        short: "Membership renews soon",
      };
    case "payment_failed":
      return {
        subject: "Action needed: your payment didn't go through",
        heading: "Payment failed",
        lines: [
          `We couldn't take your payment of ${money(p.amount_pence)}${p.plan_name ? ` for ${p.plan_name}` : ""}.`,
          "Class booking is paused until this is resolved. Please update your card details — we'll retry automatically.",
        ],
        cta: { label: "Update payment details", url: url("/membership") },
        short: `Payment failed ${money(p.amount_pence)}`,
      };
    case "check_in_reply":
      return {
        subject: "Your coach replied to your check-in",
        heading: "Your coach replied",
        lines: [String(p.reply ?? ""), "Keep it up — your next check-in opens on Monday."].filter(Boolean),
        cta: { label: "See your progress", url: url("/progress") },
        short: "Your coach replied to your check-in",
      };
    case "check_in_reminder":
      return {
        subject: "Time for your weekly check-in",
        heading: "Weekly check-in",
        lines: [
          "It's Sunday, so it's check-in time. Log your steps, protein, water and sessions for the week. It takes two minutes.",
          "Your coach reads every check-in and replies.",
        ],
        cta: { label: "Check in now", url: url("/progress#check-in") },
        short: "Time for your weekly check-in",
      };
    case "goal_achieved":
      return {
        subject: `Goal achieved: ${String(p.goal_title ?? "your goal")}`,
        heading: "Goal achieved",
        lines: [
          `You've hit your goal${p.goal_title ? ` — ${String(p.goal_title)}` : ""}${p.value !== undefined && p.value !== null ? ` (${String(p.value)}${p.unit ? ` ${String(p.unit)}` : ""})` : ""}. That's the work paying off.`,
          "Set your next goal while the momentum's there.",
        ],
        cta: { label: "Set a new goal", url: url("/progress") },
        short: `Goal achieved: ${String(p.goal_title ?? "")}`,
      };
    default:
      return {
        subject: `Update from ${ctx.gymName}`,
        heading: "Account update",
        lines: ["There's an update on your KORE account."],
        cta: { label: "Open KORE", url: url("/dashboard") },
        short: "Account update",
      };
  }
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Monochrome, table-based HTML email matching the KORE brand. */
export function renderEmailHtml(r: Rendered, ctx: RenderContext & { instagramUrl?: string | null }) {
  const logo = `${ctx.siteUrl}/brand/kore-logo-light.png`;
  return `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><title>${esc(r.subject)}</title></head>
<body style="margin:0;background:#f7f5f1;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,Helvetica,Arial,sans-serif;color:#111111">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f7f5f1;padding:32px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:20px;overflow:hidden;border:1px solid #e7e2da">
<tr><td style="background:#1b1b1b;padding:28px 32px"><img src="${logo}" alt="KORE" width="120" style="display:block;height:auto;border:0"></td></tr>
<tr><td style="padding:32px 32px 8px">
<p style="margin:0 0 6px;font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:#6f6b64">Hi ${esc(ctx.firstName)}</p>
<h1 style="margin:0 0 16px;font-size:24px;line-height:1.2;font-weight:700;letter-spacing:-.01em">${esc(r.heading)}</h1>
${r.lines.map((l) => `<p style="margin:0 0 14px;font-size:15px;line-height:1.6;color:#2b2a28">${esc(l)}</p>`).join("")}
</td></tr>
${r.cta ? `<tr><td style="padding:8px 32px 32px"><a href="${esc(r.cta.url)}" style="display:inline-block;background:#111111;color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;padding:14px 24px;border-radius:999px">${esc(r.cta.label)}</a></td></tr>` : ""}
<tr><td style="padding:20px 32px;border-top:1px solid #efebe4;font-size:12px;line-height:1.6;color:#9a958d">
${esc(ctx.gymName)} · Glasgow${ctx.instagramUrl ? ` · <a href="${esc(ctx.instagramUrl)}" style="color:#6f6b64">Instagram</a>` : ""}<br>
You're receiving this because you have a KORE account. Manage email preferences in your <a href="${ctx.siteUrl}/profile" style="color:#6f6b64">profile</a>.
</td></tr></table></td></tr></table></body></html>`;
}

export function renderEmailText(r: Rendered, ctx: RenderContext) {
  return [`Hi ${ctx.firstName},`, "", r.heading, "", ...r.lines, "", r.cta ? `${r.cta.label}: ${r.cta.url}` : "", "", `— ${ctx.gymName}`]
    .filter((l, i, a) => !(l === "" && a[i - 1] === ""))
    .join("\n");
}
