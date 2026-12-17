# Dylan — The OG Coach · website

A five-page website for Dylan ([@dylantheogcoach](https://www.instagram.com/dylantheogcoach/)), a body transformation and nutrition coach.

**Stack:** Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · Motion · Lucide icons. Fully static, ready for Vercel.

| Page | Path | What it does |
|---|---|---|
| Home | `/` | Hero, introduction, services, the coaching difference, transformation preview, how it works, final CTA |
| Coaching | `/coaching` | Body transformation and nutrition coaching, the coaching experience, the two coaching options, interactive "who is coaching for?" |
| About | `/about` | Dylan's story (with placeholders to confirm), "The standard I expect. The support you get.", Instagram preview |
| Transformations | `/transformations` | Featured before/after slider, filterable gallery of reusable transformation cards, honest-expectations section |
| Apply | `/apply` | The two Google Forms embedded on the page: **1-1 Personal Training** (`#apply-1-1`) and **Enquire about Coaching** (`#enquire`) |

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
```

Node 20.9 or newer.

## Editing content

All copy, photos, links and form URLs live in `src/content/`:

- `site.ts`: brand, Instagram and Linktree links, **Google Form URLs and iframe heights**, navigation, photo library.
- `pages.ts`: services, the coaching difference, steps, coaching chapters, "who it's for", About story, standards, Instagram grid.
- `transformations.ts`: transformation profiles, with instructions and a copy-paste template.

### Placeholders, and what must be confirmed before launch

Nothing on the site states qualifications, prices, package lengths, client names or results.

- **Photos.** Every photo except Dylan's profile picture is a licensed stand-in (see `public/images/CREDITS.md`). Replace the file in `public/images/` (or change `src` in `site.ts`). Set `NEXT_PUBLIC_SHOW_PLACEHOLDERS=1` to label every stand-in photo on the site while you swap them.
- **About story.** Paragraphs written as `confirm("…")` in `pages.ts` show on the page as dashed "To confirm with Dylan" notes. The rest of the About copy is drafted in Dylan's voice from his Instagram bio, so he should review it.
- **Transformations.** Six sample profiles use neutral silhouette artwork and are labelled as samples. Add real clients (with their consent) in `transformations.ts` and delete the samples. When an entry has `before` and `after` photos it automatically becomes an interactive comparison slider.
- **Coaching inclusions.** "The coaching experience" is worded as what coaching *could* involve. Edit it once Dylan confirms what each option includes.

## The Google Forms

Both forms are embedded with `?embedded=true`, so visitors complete and submit them without leaving the site, and responses still go straight to Dylan's Google account. Nothing is recreated or intercepted. See `src/components/forms/google-form-embed.tsx`.

- Iframe heights are set per form in `site.ts` (`embedHeight`), measured so all 12 questions show without an inner scrollbar. If Dylan adds questions, increase the numbers (roughly 190 px per question on mobile, 160 px on desktop).
- After a submission, the frame shrinks to fit Google's confirmation message and scrolls into view.
- If a form can't load (blocked by a browser extension, offline, very slow), a fallback offers to open it in a new tab. There is always an "Open in new tab" link under each form.
- Google's own scripts inside the form may log their own messages to the browser console. These come from docs.google.com, not from the site.

## Analytics

`src/lib/analytics.ts` sends events to Google Tag Manager or GA4 (`window.dataLayer` or `window.gtag`) if either is added later; otherwise it does nothing. No form answers are ever read or sent. Events:

| Event | When |
|---|---|
| `personal_training_application_viewed` / `_loaded` / `_submitted` / `_opened_new_tab` | 1-1 Personal Training form |
| `coaching_enquiry_viewed` / `_loaded` / `_submitted` / `_opened_new_tab` | Enquiry form |
| `cta_click` (`cta`, `location`, `href`) | Any tracked button |
| `instagram_click` (`location`) | Any Instagram link |

## Deploying to Vercel

This folder is a self-contained Next.js app. In Vercel, import the repository, set **Root Directory** to `dylan-coaching` and keep the Next.js defaults. Optionally set `NEXT_PUBLIC_SITE_URL` to the final domain (used for canonical URLs, the sitemap and social cards).

## Accessibility and performance

- Semantic landmarks, skip link, visible focus states, labelled controls, keyboard-operable slider and menu (Esc closes it).
- Every animation respects `prefers-reduced-motion`, and scroll reveals only hide content when JavaScript is running.
- Images are self-hosted and served through `next/image` (AVIF/WebP, responsive sizes, lazy loading below the fold).
