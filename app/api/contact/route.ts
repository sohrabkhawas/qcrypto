import { NextRequest, NextResponse } from 'next/server';
import { getSql, ensureSignupsTable } from '@/lib/db';
import { isRateLimited, clientIp } from '@/lib/rateLimit';

export const runtime = 'nodejs';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: NextRequest) {
  try {
    if (isRateLimited(clientIp(req))) {
      return NextResponse.json({ error: 'Too many submissions from this connection — please wait a minute and try again.' }, { status: 429 });
    }

    const body = await req.json().catch(() => null);
    const email = typeof body?.email === 'string' ? body.email.trim() : '';
    const orgType = typeof body?.orgType === 'string' ? body.orgType.trim().slice(0, 200) : null;

    if (!EMAIL_RE.test(email)) {
      return NextResponse.json({ error: 'Please enter a valid work email address.' }, { status: 400 });
    }

    const sql = getSql();
    await ensureSignupsTable(sql);
    const rows = await sql`
      INSERT INTO signups (email, source, org_type)
      VALUES (${email.toLowerCase()}, 'team', ${orgType})
      ON CONFLICT (email, source) DO UPDATE SET org_type = EXCLUDED.org_type
      RETURNING id
    `;

    return NextResponse.json({ ok: true, already: rows.length === 0 });
  } catch {
    return NextResponse.json({ error: 'Could not send that right now. Please try again shortly.' }, { status: 502 });
  }
}
