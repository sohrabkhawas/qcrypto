/* The film's 12 clips (228 webp sprite sheets, ~73MB) are served from Cloudflare R2,
   not from Vercel: see scripts/upload-to-r2.sh and README.md. Posters and niche stills
   are small enough to ship from /public instead. */

const SHEETS_BASE = (process.env.CF_SHEETS_BASEURL ?? '/film/sheets').replace(/\/$/, '');

export const sheetUrl = (clip: number, sheet: number) =>
  `${SHEETS_BASE}/c${String(clip + 1).padStart(2, '0')}/s_${String(sheet + 1).padStart(2, '0')}.webp`;

export const posterUrl = (name: string) => `/film/img/${name}.webp`;
