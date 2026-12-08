# qrypto.network: pre-launch website

The qrypto landing site, built with **Next.js 15 (App Router)**, **React 19** and **TypeScript**. Every page is prerendered as static HTML, so it is fast and cheap to host on Vercel.

The homepage is one continuous scroll-scrubbed film (sunset to dawn, Q-Day in between), drawn frame-by-frame on a canvas from webp sprite sheets. The sprite sheets are large (~73MB) and are served from **Cloudflare R2**, not from Vercel — see [Cloudflare R2 setup](#cloudflare-r2-setup-the-films-sprite-sheets) below.

## Pages

| Route | What it is |
| --- | --- |
| `/` | Home: the scroll film, ending in the waitlist form and a FAQ scene |
| `/how-it-works` | How the risk works and the four planned tools |
| `/news` | Quantum and AI news timeline, with category filters |
| `/experts` | Public statements from people building crypto, with view filters |
| `/privacy` | Draft privacy policy |
| `/soon/check`, `/soon/warning`, `/soon/protect`, `/soon/scores` | Coming-soon pages for the four tools |

`/sitemap.xml`, `/robots.txt` and the favicon (`app/icon.svg`) are generated automatically.

## Run it locally

You need Node.js 18.18 or newer (20 or 22 recommended).

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm start           # serve the production build
npm run typecheck  # TypeScript check
```

Without any setup, the film's sprite sheets are expected at `/film/sheets/...` (see `lib/cdn.ts`), which won't exist until you either run the Cloudflare upload below and set `CF_SHEETS_BASEURL`, or copy `cdn-assets/sheets` into `public/film/sheets` for local-only testing (do not commit that folder; it's 73MB).

## Cloudflare R2 setup (the film's sprite sheets)

The 228 sprite-sheet images (`cdn-assets/sheets/c01..c12/s_01..s_19.webp`, ~73MB) are not committed to git and not deployed to Vercel — they're uploaded once to a public Cloudflare R2 bucket, and the app reads them from there at `CF_SHEETS_BASEURL`.

1. Install Wrangler and log in to your Cloudflare account (free plan is fine):
   ```bash
   npm install -g wrangler
   wrangler login
   ```
2. Create the bucket and turn on its public `r2.dev` URL (one-time):
   ```bash
   wrangler r2 bucket create qrypto-film
   wrangler r2 bucket dev-url enable qrypto-film
   ```
   Wrangler prints the public URL, like `https://pub-xxxxxxxx.r2.dev`. (Optionally map a custom subdomain, e.g. `cdn.qrypto.network`, instead — see the R2 dashboard's "Custom Domains" tab; a custom domain also avoids Cloudflare's shared `r2.dev` rate limits.)
3. Upload the sprite sheets:
   ```bash
   ./scripts/upload-to-r2.sh qrypto-film
   ```
4. In Vercel, add an environment variable:
   ```
   CF_SHEETS_BASEURL=https://pub-xxxxxxxx.r2.dev/sheets
   ```
   (or `https://cdn.qrypto.network/sheets` if you mapped a custom domain). Add the same value to `.env.local` for local dev. Redeploy.

R2's free plan gives 10GB storage and, importantly, **no egress fees** — unlike S3, so serving these images costs nothing beyond the free tier even at real traffic.

Poster/niche stills (`public/film/img/*.webp`, ~5MB total) stay in the repo and deploy with Vercel as normal; they're small enough not to matter.

## Deploy to Vercel

**Option A: from GitHub (recommended)**
1. Push this folder to a new GitHub repository.
2. In Vercel, choose **Add New → Project** and import the repository.
3. Vercel detects Next.js automatically. Keep the defaults (build: `next build`) and click **Deploy**.
4. Add `CF_SHEETS_BASEURL` under **Settings → Environment Variables** (see above).

**Option B: from your terminal**
```bash
npm i -g vercel
vercel          # preview deployment
vercel --prod   # production deployment
```

**Connect the domain:** in the Vercel project, open **Settings → Domains**, add `qrypto.network` (and `www.qrypto.network`), then add the DNS records Vercel shows you at your domain registrar.

## Where to edit things

| What | File |
| --- | --- |
| The film's scenes, copy, chapters, FAQ | `lib/filmContent.ts` |
| News stories, expert views, how-it-works copy, privacy text | `lib/codexContent.ts` |
| The film engine itself (scroll scrubbing, canvas drawing) | `components/Film.tsx` + `Film.module.css` |
| Shared codex header/footer/hero | `components/CodexHeader.tsx`, `CodexFooter.tsx`, `PageHero.tsx` |
| Sprite-sheet / poster URLs | `lib/cdn.ts` |
| Site title, description, social preview | `app/layout.tsx` → `metadata` |

## Before launch: connect the waitlist form

The form inside the film's last scene (`components/Film.tsx`, `onSubmit`) is **not connected yet**. On submit it tells the visitor that nothing was sent. To collect emails:

1. Add a route handler, for example `app/api/join/route.ts`, that validates the email and sends it to your email provider (Resend, Mailchimp, ConvertKit, Loops, a database, and so on). Keep any API keys in Vercel **Environment Variables**, never in the code.
2. In `Film.tsx`'s `onSubmit`, `POST` the email to `/api/join` and update the message on success or error.
3. Update `/privacy` (`lib/codexContent.ts` → `PRIVACY_SECTIONS`) to say what you collect and why, and drop the "DRAFT" notice once it's reviewed.

## Project structure

```
app/                       routes, root layout, global CSS reset, sitemap, robots, favicon
app/page.tsx                the homepage: just renders <Film/>
app/(codex)/                shared layout (header+footer) for the four text pages + /soon
  layout.tsx
  how-it-works/ news/ experts/ privacy/ soon/[slug]/
components/Film.tsx          the scroll film: canvas sprite-sheet player, ported from the design's vanilla JS
components/Film.module.css   film-only styles
components/Codex.module.css  shared styles for the four text pages
components/CodexHeader.tsx, CodexFooter.tsx, PageHero.tsx, Armillary.tsx, CompassRose.tsx, StarChart.tsx
lib/filmContent.ts            homepage scene data, chapters, FAQ
lib/codexContent.ts           news, expert views, how-it-works, privacy text
lib/cdn.ts                    builds sprite-sheet/poster URLs from CF_SHEETS_BASEURL
cdn-assets/sheets/            the 73MB of sprite sheets (gitignored) — see Cloudflare R2 setup
scripts/upload-to-r2.sh       one-time upload of cdn-assets/sheets to R2
public/film/img/              posters and niche stills (~5MB, committed, deployed with Vercel)
```

## Notes

- Fonts (Inter, Inter Tight, JetBrains Mono) are self-hosted through Fontsource, so there are no calls to Google Fonts.
- Animations respect the visitor's **Reduce motion** setting: the film falls back to a plain stacked-scenes layout with static poster images, no canvas or scroll-scrubbing.
- Basic security headers are set in `next.config.ts`.
- News and expert text is summarised in qrypto's own words, and each item links to its source. Keep it that way when adding items, and quote no more than a short phrase.
