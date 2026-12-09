/* Shared Postgres access for form submissions (waitlist + "talk to us"), via
   Vercel's native Neon integration. DATABASE_URL is injected by Vercel once a
   Postgres store is attached to the project (see Vercel dashboard > Storage).
   Built lazily so a missing env var only fails inside a request, not at build time. */

import { neon } from '@neondatabase/serverless';

export function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is not configured.');
  return neon(url);
}

export type Sql = ReturnType<typeof getSql>;

let ensured = false;

/* Table shared by both forms: `source` tells them apart, `role`/`org_type`
   only apply to one or the other. Re-running CREATE TABLE IF NOT EXISTS per
   cold start is cheap and avoids needing a separate migration step. */
export async function ensureSignupsTable(sql: Sql) {
  if (ensured) return;
  await sql`
    CREATE TABLE IF NOT EXISTS signups (
      id SERIAL PRIMARY KEY,
      email TEXT NOT NULL,
      source TEXT NOT NULL,
      role TEXT,
      org_type TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      UNIQUE (email, source)
    )
  `;
  ensured = true;
}
