# HD Performance Clinic: website concept

A five-page website proposal for HD Performance Clinic, Glasgow.

**Stack:** Next.js 16 (App Router, static) · React 19 · TypeScript · Tailwind CSS v4 · Lucide icons · Vercel

| Page | Route | Identity |
|---|---|---|
| Home | `/` | Dark editorial hero, service previews, practitioner, partner, Instagram |
| Treatments & Services | `/treatments` | Price-list card, focus areas, full treatment directory |
| Blood Testing | `/blood-testing` | Black and blood-red; Advanced TRT XL package, biomarker explorer, process, FAQs |
| About | `/about` | Practitioner profile, philosophy, differentiators |
| Contact / Book | `/contact` | Booking via Instagram DM, validated enquiry form, map |

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build (all pages are static)
```

Deploy on Vercel with **Root Directory** set to `hd-performance-clinic`. No environment variables are needed.

## Where the content comes from

Every fact comes from the clinic's own published material:

- **Price list ("What we do" highlight):** treatment names, taglines and prices.
- **Location post:** 70 Strathclyde St, Glasgow G40 4JR.
- **Instagram bio:** 14+ years' clinical experience in physiotherapy & OT; elite athlete & everyday client care; pain, injuries, imbalances and rehab.
- **Pinned "Welcome… Thank you Hannah" post:** the practitioner's first name.
- **HD Blood Clinic "Advanced TRT XL" graphic:** panel name, 64 biomarkers, categories and every marker.
- **Dopamine partnership post:** both partner offers.

The brand logo was traced to SVG (`public/brand/hd-logo-*.svg`) from the supplied artwork.

## Content to confirm (shown on the site as amber "TBC" tags)

All business details live in **`src/content/`**. Fill in a `null` value and its placeholder disappears.

- `site.ts`: phone, email, opening hours, online booking link, practitioner surname, title/registration, qualifications and memberships. Also confirm the payment policy ("cash only" was seen on the Location highlight).
- `services.ts`: session durations; what's included in **The Full Boona**; the format of **Posture Reset**; injury assessment / rehab session pricing.
- `blood.ts`: Advanced TRT XL price; other packages (the graphic was slide 1 of 5); sample collection, laboratory, turnaround and results process.

Before launch, set `isDemo: false` in `src/content/site.ts`. This removes the concept note and allows search engines to index the site.

## Enquiry form

The form validates in the browser and again on the server (`src/app/contact/actions.ts`), then shows a success state. **It does not send anything yet.** Connect an email service (e.g. Resend), a form endpoint or a booking system where the file is marked `CONNECT DELIVERY HERE`.
