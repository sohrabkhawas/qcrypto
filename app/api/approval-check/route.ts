import { NextRequest, NextResponse } from 'next/server';
import { APPROVAL_CHAINS, isPlausibleAddress } from '@/lib/chains';
import { fetchApprovalSecurity } from '@/lib/approvalSecurity';
import { isRateLimited, clientIp } from '@/lib/rateLimit';

export const runtime = 'nodejs';

export async function GET(req: NextRequest) {
  try {
    if (isRateLimited(clientIp(req))) {
      return NextResponse.json({ error: 'Too many checks from this connection — please wait a minute and try again.' }, { status: 429 });
    }

    const address = req.nextUrl.searchParams.get('address')?.trim() ?? '';
    const chainId = req.nextUrl.searchParams.get('chain_id')?.trim() ?? '';
    const chain = APPROVAL_CHAINS.find((c) => c.id === chainId);

    if (!chain) {
      return NextResponse.json({ error: 'Unknown or unsupported chain.' }, { status: 400 });
    }
    if (!address) {
      return NextResponse.json({ error: 'Paste a contract address first.' }, { status: 400 });
    }
    if (!isPlausibleAddress(address, 'evm')) {
      return NextResponse.json({ error: 'That doesn’t look like an EVM contract address.' }, { status: 400 });
    }

    const result = await fetchApprovalSecurity(address, chainId);
    return NextResponse.json({ result });
  } catch {
    return NextResponse.json({ error: 'Could not run that check right now. Please try again shortly.' }, { status: 502 });
  }
}
