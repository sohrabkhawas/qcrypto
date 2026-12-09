import { NextRequest, NextResponse } from 'next/server';
import { getChain, isPlausibleAddress } from '@/lib/chains';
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
    const chain = chainId ? getChain(chainId) : undefined;
    if (!chain || chain.family !== 'evm') {
      return NextResponse.json({ error: 'Unknown chain.' }, { status: 400 });
    }
    if (chain.etherscanLogs ? !chain.alchemy : !chain.goplus) {
      return NextResponse.json({ error: `Approval checking isn’t available for ${chain.label} yet.` }, { status: 501 });
    }

    const result = await fetchWalletApprovals(address, chain);
    return NextResponse.json({ result });
  } catch {
    return NextResponse.json({ error: 'Could not check approvals right now. Please try again shortly.' }, { status: 502 });
  }
}
