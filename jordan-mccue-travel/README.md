# Jordan McCue Travel & Transport

One website and one dashboard for holiday enquiries, airport transfers and chauffeur hire.

This is a self-contained app. It lives in this folder of the repository but shares no code with the project around it.

**Stack:** Next.js 16, React 19, TypeScript, Tailwind CSS 4, Supabase, Lucide icons, Vercel.

## Run it

```bash
cd jordan-mccue-travel
npm install
npm run dev      # http://localhost:3000
```

With no settings it runs in **demo mode**. Open `/admin` and press **Sign in** (details are filled in: `jordan@example.com` / `demo-access`).

## Showing the demo

1. Open the website and `/admin/transfers` in two tabs of the **same browser**.
2. Book a transfer on the website. It appears in the dashboard straight away.
3. Go back to the booking calendar: that time is now taken.
4. In the dashboard, approve it, then block out a day under **Calendar**, and look at the website calendar again.
5. **Reset demo** clears everything you added.

Demo data stays in the browser that created it, so a booking made on a phone won't appear on a laptop. That needs live mode.

## Put the demo on Vercel

1. Import the repository in Vercel and set **Root Directory** to `jordan-mccue-travel`.
2. Set `NEXT_PUBLIC_SITE_URL` to the site's address. Leave the rest of `.env.example` blank.
3. Deploy. Demo sites ask search engines not to list them.

## Go live

1. Create a Supabase project (London region) and run `supabase/migrations/20261227000001_platform.sql` in its SQL Editor.
2. Under **Authentication**, turn off public sign-ups and add Jordan as a user. Then make them an admin:
   ```sql
   insert into public.admin_users (user_id, full_name)
   select id, 'Jordan McCue' from auth.users where email = 'JORDANS-EMAIL';
   ```
3. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in Vercel and redeploy. The demo login, sample data and demo labels disappear.
4. Optional: add `RESEND_API_KEY`, `EMAIL_FROM` and `OWNER_EMAIL` to email Jordan about each new enquiry. Nothing is emailed until all three are set.

Before launch, also:
- Replace the name, phone, email and social links in `src/lib/config.ts`, and the logo in `src/components/site/logo.tsx`.
- Add Jordan's own story and photo to the About page.
- Have the privacy notice checked.
- Confirm what licensing and financial protection applies (private hire licensing and insurance; ATOL or other package-travel cover) and show the details in the footer. The site makes no claims about these.

## Tests

```bash
npm run typecheck
npm test           # availability, validation and sample-data rules
npm run test:db    # runs the real migration on a throwaway Postgres 16 (needs its server binaries)
```

See `docs/architecture.md` for how it works and how later phases fit in.
