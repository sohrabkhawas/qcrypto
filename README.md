# qrypto.network: pre-launch website

The qrypto landing site, built with **Next.js 15 (App Router)**, **React 19** and **TypeScript**. Every page is prerendered as static HTML, so it is fast and cheap to host on Vercel.

## Pages

| Route | What it is |
| --- | --- |
| `/` | Home: hero with the interactive Block q, chain ticker, scroll story, six tools, Why now, threat timeline, expert views, steps, FAQ, early-access form |
| `/how-it-works` | Every term explained in plain words |
| `/news` | Quantum and AI news with filters and search |
| `/about` | About qrypto, with the chain icons |
| `/privacy` | Privacy note for the preview |
| `/soon/check`, `/soon/warning`, `/soon/protect`, `/soon/scores` | Coming-soon pages |

`/sitemap.xml`, `/robots.txt` and the favicon (`app/icon.svg`) are generated automatically.

## Run it locally

You need Node.js 18.18 or newer (20 or 22 recommended).

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm start          # serve the production build
npm run typecheck  # TypeScript check
```

## Deploy to Vercel

**Option A: from GitHub (recommended)**
1. Push this folder to a new GitHub repository.
2. In Vercel, choose **Add New → Project** and import the repository.
3. Vercel detects Next.js automatically. Keep the defaults (build: `next build`) and click **Deploy**.

**Option B: from your terminal**
```bash
npm i -g vercel
vercel          # preview deployment
vercel --prod   # production deployment
```

**Connect the domain:** in the Vercel project, open **Settings → Domains**, add `qrypto.network` (and `www.qrypto.network`), then add the DNS records Vercel shows you at your domain registrar.

No environment variables are needed.

## Where to edit things

| What | File |
| --- | --- |
| News stories | `lib/content.ts` → `NEWS` (newest first) and `NEWS_UPDATED` |
| Expert views | `lib/content.ts` → `EXPERTS` (`pos` 0 = act now, 100 = plenty of time) |
| Threat timeline | `lib/content.ts` → `THREATS` |
| FAQ, glossary, coming-soon text | `lib/content.ts` → `FAQ`, `WORDS`, `SOON` |
| Chain list and icons | `lib/icons.ts` |
| Colours, type, layout | `app/globals.css` (brand tokens at the top in `:root`) |
| Site title, description, social preview | `app/layout.tsx` → `metadata` |

To add a news story, add one object to the top of `NEWS`:

```ts
{ date: '5 Dec 2026', cat: 'Research', ch: ['btc'], t: 'Headline in plain words', s: 'One or two sentences in our own words.', src: 'Source name', u: 'https://link-to-the-original' }
```

`cat` is one of `Market`, `Advisory`, `Research`, `Industry` or `Protocol`. `ch` lists chain icons to show (`btc`, `eth`, `sol`, `bnb`, `base`, `trx`, `xrp`, `ada`, `atom`, `sui`, `dot`) and can be empty. The first story becomes the large featured card when you add `big: '05'` (the day number).

## Before launch: connect the early-access form

The form in `components/Join.tsx` is **not connected yet**. On submit it tells the visitor that nothing was sent. To collect emails:

1. Add a route handler, for example `app/api/join/route.ts`, that validates the email and sends it to your email provider (Resend, Mailchimp, ConvertKit, Loops, a database, and so on). Keep any API keys in Vercel **Environment Variables**, never in the code.
2. In `Join.tsx`, `POST` the email to `/api/join` in `submit` and update the message on success or error.
3. Update `/privacy` to say what you collect and why.

## Project structure

```
app/                 routes, layout, global CSS, sitemap, robots, favicon
components/          one component per section (Hero, Story, Threats, Experts, NewsList, …)
lib/content.ts       all editable text and data
lib/icons.ts         chain names and icon paths
lib/scene.ts         SVG used by the scroll story
```

## Notes

- Fonts (Inter, Inter Tight, JetBrains Mono) are self-hosted through Fontsource, so there are no calls to Google Fonts.
- Animations respect the visitor’s **Reduce motion** setting.
- Basic security headers are set in `next.config.ts`.
- News and expert text is summarised in our own words, and each item links to its source. Keep it that way when adding items, and quote no more than a short phrase.
