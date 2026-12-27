# How the platform is put together

## One contract, two modes

Every screen talks to a single `Backend` interface (`src/lib/backend/types.ts`). Two versions implement it:

| | Demo mode | Live mode |
|---|---|---|
| Switched on by | No Supabase settings | `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` set |
| Data | The viewer's own browser (`localStorage`), sample records refreshed daily | Supabase Postgres |
| Sign-in | Shared demo login and a cookie | Supabase Auth, plus a row in `admin_users` |
| Code | `backend/demo.ts`, `demo/seed.ts` | `backend/live.ts` → `app/actions/data.ts` → database functions |

The screens don't know which mode they're in, so what is shown in the demo is what runs live.

## Database

| Table | Holds |
|---|---|
| `customers` | One row per email address, shared by both services |
| `holiday_enquiries` | Every questionnaire answer and its status |
| `transfer_bookings` | Journey details and status |
| `resources` | Anything that can be booked. Today: one vehicle |
| `reservations` | The time a booking holds a resource |
| `availability_hours`, `availability_blocks` | Weekly hours, and time blocked out by the owner |
| `contact_messages`, `internal_notes`, `admin_users` | As named |

**Double bookings are impossible, not just unlikely.** `reservations` has an exclusion constraint, so Postgres itself refuses two overlapping holds on one vehicle, even for requests made at the same instant.

**Security.** Row Level Security is on for every table. Visitors can read only the weekly hours; they submit through checked functions and can never read anything back. `vehicle_busy()` tells the public calendar when the vehicle is busy, never who booked it. Only people in `admin_users` can read or change records. The app doesn't use or need a service role key.

## How long a journey holds the vehicle

2.5 hours per transfer leg, and the hired hours plus 30 minutes for chauffeur work. This is one setting for all journeys, so long trips (for example, Manchester) need the owner to block extra time. The values are in `bookingRules` (`src/lib/config.ts`) **and** `journey_minutes()` / `submit_transfer_booking()` in the migration. Change both together.

## Adding later phases

None of this is built or visible on the site. The structure leaves room for it.

**Scotland staycations.** A property is another kind of `resource`:
1. Allow `'property'` in `resources.kind`; add `owner_id`, and a `properties` table for photos, description and address.
2. Give `reservations` an optional `stay_id` alongside `booking_id`. Calendars, blocking and double-booking protection already work per resource.
3. Add a `stays` table (guest, nights, price, status) linked to the same `customers`.
4. Add an `owners` table and policies that limit each owner to their own properties, for the owner dashboards.
5. Record commission on each stay when it is confirmed, and add payments (such as Stripe Connect) at that point.

**More vehicles.** Add a row to `resources` and choose between them in `the_vehicle()`.

**Google Calendar.** Sync from `set_booking_status` changes and store the Google id in `reservations.external_event_id`. Until then, each booking has a "Save to your phone calendar" file.

**Customer emails.** `src/lib/notify.ts` already sends owner alerts through Resend when its keys are set. Confirmations to customers belong beside it.
