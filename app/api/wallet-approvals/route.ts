import { NextRequest, NextResponse } from 'next/server';
import { isPlausibleAddress } from '@/lib/chains';
import { fetchWalletApprovals } from '@/lib/walletApprovals';
import { isRateLimited, clientIp } from '@/lib/rateLimit';

export const runtime = 'nodejs';

export async function GET(req: NextRequest) {
  try {
    if (isRateLimited(clientIp(req))) {
      return NextResponse.json({ error: 'Too many checks from this connection — please wait a minute and try again.' }, { status: 429 });
    }

    const address = req.nextUrl.searchParams.get('address')?.trim() ?? '';
    const chainId = req.nextUrl.searchParams.get('chain')?.trim() ?? '';

    if (!address || !isPlausibleAddress(address, 'evm')) {
      return NextResponse.json({ error: 'That doesn’t look like an EVM wallet address.' }, { status: 400 });
    }
    if (!chainId) {
      return NextResponse.json({ error: 'Unknown chain.' }, { status: 400 });
    }

    const result = await fetchWalletApprovals(address, chainId);
    return NextResponse.json({ result });
  } catch {
    return NextResponse.json({ error: 'Could not check approvals right now. Please try again shortly.' }, { status: 502 });
  }
}
