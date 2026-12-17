# Aura Lagree Studio: website redesign (demo)

A six-page proposed replacement for auralagreestudio.co.uk, built with Next.js 16 (App Router),
React 19, TypeScript, Tailwind CSS 4, Framer Motion and Lucide.

This app is self-contained in `aura-lagree/` and is independent of the KORE Fitness app at the repo root.

## Run

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

Deploy on Vercel with **Root Directory = `aura-lagree`** (or run `vercel` from this folder).

## Pages

| Route | Page |
| --- | --- |
| `/` | Home |
| `/the-lagree-method` | The Lagree Method |
| `/classes` | Classes (with class finder) |
| `/timetable` | Timetable (published week + live Arketa embed) |
| `/pricing` | Pricing & memberships (with live Arketa checkout) |
| `/about` | About & Contact (map, facilities, FAQ) |

## Where the content lives

All business data is centralised in `src/data/`, so it can be updated without touching layouts:

- `studio.ts`: address, email, Instagram, booking URLs, facilities, policies
- `classes.ts`: class types and descriptions
- `timetable.ts`: the published weekly timetable (snapshot of the week of 14 Dec 2026)
- `pricing.ts`: every price option and its terms
- `content.ts`: FAQs, verified reviews, instructors, gallery

## Sources (reviewed 17 December 2026)

- Website copy and FAQ: auralagreestudio.co.uk (home, `/new-page` FAQ, footer)
- Timetable, pricing, reviews, instructor names: the studio's public **Arketa** widgets
  (the same ones embedded on the current site)
- Photography: the current website's studio photos and Instagram posts supplied by the client

Nothing is invented: no prices, class times, instructor bios or reviews were made up.

## Booking

The studio books through **Arketa**. This site never takes payments or simulates bookings:

- Every "Book" button opens `app.arketa.co/auralagreestudio/schedule` (or `/pricing`).
- The Timetable page's **Live availability** tab and the Pricing page's **live checkout** embed
  Arketa's official widgets (`app.arketa.co/iframe/...` + `scripts/embed.js`), which keep
  Arketa's native booking, cart and checkout.

`robots.ts` blocks indexing while this is a demo. Remove that before going live.
