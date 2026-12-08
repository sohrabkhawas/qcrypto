import { NextRequest, NextResponse } from 'next/server';
import { getChainByGoPlusId, isPlausibleAddress, describeChainMismatch } from '@/lib/chains';
import { fetchGoPlusAddressSecurity } from '@/lib/goplus';
import { isRateLimited, clientIp } from '@/lib/rateLimit';

export const runtime = 'nodejs';
export const maxDuration = 10;

export async function GET(req: NextRequest) {
  if (isRateLimited(clientIp(req))) {
    return NextResponse.json({ error: 'Too many checks from this connection — please wait a minute and try again.' }, { status: 429 });
  }

  const address = req.nextUrl.searchParams.get('address')?.trim() ?? '';
  const chainId = req.nextUrl.searchParams.get('chain_id')?.trim() ?? '1';
  const chain = getChainByGoPlusId(chainId);

  if (!address) {
    return NextResponse.json({ error: 'Paste a wallet address first.' }, { status: 400 });
  }
  if (chain) {
    const mismatch = describeChainMismatch(address, chain);
    if (mismatch) {
      return NextResponse.json({ error: mismatch }, { status: 400 });
    }
    if (!isPlausibleAddress(address, chain.family)) {
      return NextResponse.json({ error: 'That doesn’t look like a wallet address for this chain.' }, { status: 400 });
    }
  }

  try {
    const result = await fetchGoPlusAddressSecurity(address, chainId);
    return NextResponse.json({ result });
  } catch {
    return NextResponse.json({ error: 'Could not reach the security check right now. Please try again shortly.' }, { status: 502 });
  }
}
