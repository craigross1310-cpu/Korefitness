# Kore Fitness & Nutrition — website, membership & class booking

The public website, members' app and owner dashboard for Kore Fitness & Nutrition, Glasgow. Members join, pay every 4 weeks, and book sessions from their phone. The owner manages the timetable, members, memberships, payments and check-ins.

Public pages: Home, Memberships & pricing (with drop-ins), Timetable, About (with coaches), FAQs and Contact. FAQ answers are built from the live settings, so they always match the real rules.

**Stack:** Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · Supabase (Postgres, Auth, Row Level Security) · Stripe Billing · Resend (email) · Vercel

## Packages

The same codebase runs as three packages, chosen with one server-side setting, `KORE_TIER`:

| | **Minimum** (`minimum`) | **Pro** (`pro`) | **Premium** (`premium`, default) |
|---|---|---|---|
| Class booking, memberships, Stripe payments, owner dashboard, emails | ✓ | ✓ | ✓ |
| Member goals with progress, weekly check-ins, coach replies, owner check-in inbox | | ✓ | ✓ |
| Business insights (revenue, joins & leavers, churn rate, class fill) and churn-risk alerts | | | ✓ |

Features outside the package are hidden from navigation and their pages return 404. The database is the same for all three, so upgrading is a one-line change with no data migration.

`DEMO_MODE=1` adds one-tap demo logins on the sign-in page and a slim "Demo" strip with a link to `/packages`, which compares the three. Set `DEMO_URL_MINIMUM`, `DEMO_URL_PRO` and `DEMO_URL_PREMIUM` to link the comparison page to each demo. Leave `DEMO_MODE` unset in production.

---

## What's included

### Members (mobile-first; bottom navigation on phones)
- **Home:** next class, upcoming bookings, classes with space this week, membership status, contact.
- **Book a class:** weekly timetable with live spaces ("8 / 16 spaces remaining"). Members can book, cancel, and join or leave the waiting list. Classes outside a member's plan are shown but locked.
- **Membership:** join with Stripe Checkout, upgrade or downgrade, cancel at the end of the period, resume, update the card, and see invoices (Stripe Customer Portal).
- **My bookings:** upcoming and past classes, plus waiting-list positions.
- **Progress** *(Pro, Premium)*: set goals, a weekly check-in (energy, sleep, mood, weight, wins, struggles, goal progress), a weight trend, a training streak and the coach's replies.
- **Profile:** personal and emergency-contact details, email and password, and email preferences.

### Owner dashboard (`/admin`, admins only)
- **Overview:** members, monthly recurring revenue, fill rate, attendance, a weekly bookings chart, plan mix, failed payments.
- **Schedule:**
  - Week calendar and list views.
  - Add, edit, pause, or delete regular slots, and change day, time, length, or capacity, effective now or from a future date.
  - Before saving, see exactly which members are affected; they're notified automatically.
  - Cancel or reinstate a single class, and add one-off classes.
- **Bookings:** class rosters; add or remove members (with an override for plan rules or a full class); mark attendance or no-show; manage the waiting list; export attendance as CSV.
- **Members:**
  - Search and filter members; add a member (they get an email invite); edit their details.
  - Suspend or reactivate members; change or cancel memberships; give a membership directly (cash or bank transfer, no card).
  - Full booking and payment history.
- **Memberships:**
  - Edit name, description, included classes, and whether a plan is open to new members.
  - **Change a price safely.** New members pay the new price. Existing members keep theirs unless the owner ticks a box to move them, and then only from their next renewal.
- **Payments:** income, failed payments, and members whose payments need attention.
- **Check-ins** *(Pro, Premium)*: an inbox of members' weekly check-ins with their goal progress; reply and the member is emailed.
- **Insights** *(Premium)*: monthly revenue, members joined and left, 90-day churn, average membership length, how full each class slot is, and a ranked list of members who might leave, with the reasons and one-tap email or call.
- **Settings:** contact details (email, phone, WhatsApp, Instagram, address, Google Maps), booking rules, email queue, and connection status. **Contact fields start empty.** Anything left blank is hidden on the site.

### Booking rules enforced in the database
- **Capacity:** Large Group 16, Small Group PT 8, Saturday Conditioning 30; editable per slot or per class.
- **No overbooking.** Each booking locks its class row, so simultaneous requests can never take the same last space; this is tested with 20 concurrent requests. No double bookings either.
- **Plan restrictions** (each membership can be limited by class type, weekday and sessions per week):
  - Small Group Training (£125 / 4 weeks): every session, including small group PT.
  - Group Training (£100 / 4 weeks): every session except small group PT.
  - 3 Sessions a Week (£80 / 4 weeks): any 3 sessions per Monday–Sunday week, excluding small group PT.
- **Payment failures:** a member with a failed payment, or with no active or suspended membership, can't book.
- **Cancelling releases the space.** The first eligible person on the waiting list is booked automatically. Within 2 hours of the class (configurable), everyone waiting is emailed instead.
- **Booking window and cut-off:** booking opens 14 days ahead; online cancellation closes 12 hours before.
- **Notice period:** a cancelled membership runs until the first billing date at least one month away (`cancellation_notice_days`), then stops.

### Notifications
Every change that matters to a member queues a notification in the database:
- booking confirmed or cancelled; waiting list joined, promoted, or a space available;
- class cancelled or time changed;
- membership started, changed, ending, or ended;
- payment received, failed, or upcoming renewal.

Emails are sent via Resend. The `notifications` table also has an SMS channel ready: members can opt in, and `sendSms()` in `src/lib/notifications/channels.ts` is where a provider such as Twilio plugs in.

### Security
- **Row Level Security** on every table. Members can only read their own data, and can only update safe columns on their own profile.
- **All writes go through checked database functions.** Admin functions verify the caller is an admin.
- **The admin area is checked in three places:** the proxy, the server layout, and the database.
- **No card data is stored.** Stripe holds it all.
- **Secret keys are only used server-side.** The production build was scanned to confirm none are present in browser code.
- **Webhooks and scheduled jobs are protected.** Stripe webhooks are signature-verified, and the scheduled job endpoints require `CRON_SECRET`.

---

## Running it locally

Requirements: Node 22+, Docker (for local Supabase).

```bash
npm install
cp .env.example .env.local          # then fill in from `npm run db:start` output
npm run db:start                    # local Supabase (Postgres, Auth, Mailpit)
npm run seed:demo                   # optional: demo owner, 48 members, history, goals, check-ins
npm run dev                         # http://localhost:3000
```

For local `.env.local`:
- Use `NEXT_PUBLIC_SITE_URL=http://localhost:3000`.
- Use the API URL, anon/publishable key and service-role/secret key printed by `npm run db:start`.
- Set `CRON_SECRET` to any value.
- Stripe and Resend keys are optional locally:
  - Without Stripe, members can still be given memberships directly from the dashboard.
  - Without Resend, emails are logged and marked "skipped".

Demo logins (after seeding):
- Owner: `owner@kore.test` / `KoreOwner123!`
- Member: `member@kore.test` / `KoreMember123!`

Emails sent by Supabase Auth locally (invites, password resets) appear in Mailpit at http://127.0.0.1:54324.

### Tests

```bash
npm run typecheck
npm test            # unit tests: London time & DST, labels, error copy, email templates
npm run test:db     # database tests against local Supabase (needs `npm run db:start`)
```

The database tests (66) cover:
- each membership × class type, the weekly session allowance, missing memberships, payment problems, and suspended accounts;
- the booking window, capacity, and releasing a space on cancellation;
- 20 people racing for the last space (exactly one succeeds), and double-clicks;
- cancellation cut-offs, waiting-list order and auto-promotion, and notifications;
- RLS isolation between members and anonymous access;
- every timetable change: moving a time keeps bookings and notifies; changing the day, future-dated changes, capacity increases filling from the waiting list, pausing, cancelling or reinstating, one-offs, and deletion;
- goals (privacy, the six-goal limit), weekly check-ins (steps, protein, water, sessions, goal progress, locking once the coach replies, Sunday reminders), 4-weekly revenue maths and churn scoring, with owner-only analytics;
- Stripe webhooks: checkout, first payment, a failed payment blocking booking, recovery, upgrades, out-of-order events, duplicate deliveries, renewal reminders, and cancellation.

---

## Deploying (Supabase + Stripe + Resend + Vercel)

### 1. Supabase
1. Create a project at supabase.com (region: London `eu-west-2`).
2. Apply the database, either with the CLI:
   ```bash
   npx supabase link --project-ref YOUR-PROJECT-REF
   npx supabase db push
   ```
   or by pasting `supabase/production/kore-production-setup.sql` into the SQL Editor and running it once.
   New Supabase projects don't give the app's roles access to tables automatically, so every migration that adds a table must grant access explicitly (see `20261224000008_explicit_grants.sql`).
   This creates the tables, functions and security policies, plus Kore's real set-up: gym details, opening hours, the three memberships, three class types with drop-in prices, and the 14 weekly sessions.
3. **Authentication → URL Configuration.**
   - Set **Site URL** to your domain, e.g. `https://kore.example.com`.
   - Add `https://kore.example.com/**` to Redirect URLs.
4. **Authentication → Emails → Templates.** Paste each file from `supabase/templates/` into the matching template: Invite user, Confirm signup, Reset password, Change email address, Magic link. They use `token_hash` links to `/auth/confirm`, so they work in any browser or email app.
5. **Authentication → Emails → SMTP.** Use your Resend SMTP credentials so auth emails come from your domain.
6. Optional: turn on **Confirm email** under Authentication → Providers → Email.

### 2. Stripe
1. **Developers → API keys:** copy the secret key into `STRIPE_SECRET_KEY`.
2. You don't need to create products: they're created automatically the first time someone joins each membership. Prices changed in the dashboard create new Stripe prices, and old prices keep working for existing members.
3. **Developers → Webhooks → Add endpoint.**
   - URL: `https://YOUR-DOMAIN/api/stripe/webhook`
   - Events:
     - `checkout.session.completed`
     - `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`, `customer.subscription.paused`, `customer.subscription.resumed`
     - `invoice.paid`, `invoice.payment_succeeded`, `invoice.payment_failed`, `invoice.voided`, `invoice.upcoming` (renewal reminders)
   - Copy the signing secret into `STRIPE_WEBHOOK_SECRET`.
4. **Settings → Billing → Customer portal.** Enable *update payment method* and *view invoice history*. Plan changes and cancellation are handled inside the app, so you can leave those portal options off.
5. **Settings → Billing → Subscriptions and emails.** Turn on Smart Retries and failed-payment emails. While a payment is failing, the member is marked *past due* and can't book until it succeeds.
6. **Plan changes:** an upgrade charges the prorated difference straight away; a downgrade is credited on the next invoice.

### 3. Resend
- Add and verify your domain.
- Create an API key and set it as `RESEND_API_KEY`.
- Set `EMAIL_FROM` (e.g. `KORE Fitness <hello@your-domain.com>`) and `EMAIL_REPLY_TO`.

### 4. Vercel
1. Import the repository. The framework preset is Next.js.
2. Add every variable from `.env.example` under Project → Settings → Environment Variables.
3. Deploy. `vercel.json` schedules two daily jobs:
   - creating the next weeks of class sessions from the timetable, then sending queued emails (`/api/cron`);
   - a second pass that sends any emails still waiting (`/api/notifications/dispatch`).

   Vercel sends `CRON_SECRET` automatically.
4. **Faster notifications (optional).** Emails are sent immediately after each action in the app and after each Stripe webhook. The daily job is a safety net. To also send instantly for changes made elsewhere, add a Supabase **Database Webhook** with these settings:
   - table: `notifications`, event: INSERT
   - method: `POST`, URL: `https://YOUR-DOMAIN/api/notifications/dispatch`
   - header: `Authorization: Bearer YOUR_CRON_SECRET`

### 5. Make yourself the owner
Sign up on the live site, then run:

```bash
NEXT_PUBLIC_SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... npm run make-admin -- you@example.com
```

Then open `/admin` and go to **Settings** to add the gym's contact details and address. Add `--revoke` to turn an admin back into a member.


### Demo sites (sample data, one Supabase project for all three packages)
1. Create a **separate** Supabase project for demos (never use the live one).
2. In its SQL Editor, paste all of `supabase/demo/kore-demo-setup.sql` and run it once. It sets up the database and loads the sample gym. Rebuild that file with `scripts/build-demo-sql.sh` after changing a migration or `supabase/demo/seed.sql`. An existing demo project is brought up to date with `supabase/demo/kore-demo-upgrade.sql`.
3. Under Authentication → URL Configuration, add each demo's address to Redirect URLs.
4. Create one Vercel project per package from this repository, each with the Supabase variables plus `KORE_TIER`, `DEMO_MODE=1`, `NEXT_PUBLIC_SITE_URL`, `CRON_SECRET` and the three `DEMO_URL_*` addresses.

---

## Project layout

```
src/app/(auth)        sign in, sign up, password reset
src/app/(member)      member app: dashboard, classes, membership, bookings, profile
src/app/admin         owner dashboard
src/app/api           Stripe webhook, scheduled jobs, CSV export
src/lib/billing       Stripe checkout/portal, subscription sync, webhook handling
src/lib/notifications email templates, sending, SMS hook
src/lib/data          data loading for pages
src/proxy.ts          session refresh + route protection
supabase/migrations   schema, booking functions, security policies, initial data
supabase/templates    branded auth emails
tests/db              database & webhook tests
scripts/              demo seed, make-admin
```

## Defaults you can change in the dashboard
- **Memberships:** names, what's included, class types, days and sessions per week under *Memberships* (prices need a confirmation, and existing members keep their price unless the owner chooses otherwise).
- **Class types and drop-in prices:** under *Schedule*. Every session is 60 minutes.
- **Booking rules:** book 14 days ahead, cancel online until 12 hours before, waiting list auto-books until 2 hours before, one month's notice to leave. Edit these under *Settings*.
- **Gym details:** name, about text, email, WhatsApp, address, opening hours and Instagram under *Settings*.
- **Check-ins:** members are reminded on Sunday at 4pm (`/api/cron/check-in-reminders`) to log steps, protein days, water, sessions completed and goal progress.
