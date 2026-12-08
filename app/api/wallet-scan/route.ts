import { NextRequest, NextResponse } from 'next/server';
import { getChain, isPlausibleAddress, describeChainMismatch } from '@/lib/chains';
import { fetchGoPlusAddressSecurity } from '@/lib/goplus';
import { scanQuantumExposure } from '@/lib/quantum';
import { getUsdValue, formatUsd } from '@/lib/price';
import { isRateLimited, clientIp } from '@/lib/rateLimit';

export const runtime = 'nodejs';
export const maxDuration = 10;

export async function GET(req: NextRequest) {
  try {
    if (isRateLimited(clientIp(req))) {
      return NextResponse.json({ error: 'Too many checks from this connection — please wait a minute and try again.' }, { status: 429 });
    }

    const address = req.nextUrl.searchParams.get('address')?.trim() ?? '';
    const chainId = req.nextUrl.searchParams.get('chain')?.trim() ?? '';
    const chain = getChain(chainId);

    if (!chain) {
      return NextResponse.json({ error: 'Unknown chain.' }, { status: 400 });
    }
    if (!address) {
      return NextResponse.json({ error: 'Paste a wallet address first.' }, { status: 400 });
    }
    const mismatch = describeChainMismatch(address, chain);
    if (mismatch) {
      return NextResponse.json({ error: mismatch }, { status: 400 });
    }
    if (!isPlausibleAddress(address, chain.family)) {
      return NextResponse.json({ error: 'That doesn’t look like a wallet address for this chain.' }, { status: 400 });
    }

    const quantumPromise = scanQuantumExposure(address, chain);
    const threatPromise = chain.goplus
      ? fetchGoPlusAddressSecurity(address, chain.goplus).then((result) => ({ supported: true as const, result }), () => ({ supported: true as const, result: null }))
      : Promise.resolve({ supported: false as const, result: null });

    const [quantum, threat] = await Promise.all([quantumPromise, threatPromise]);

    if (quantum.balanceValue && quantum.balanceValue > 0 && quantum.symbol) {
      const usd = await getUsdValue(quantum.symbol, quantum.balanceValue);
      if (usd !== null) quantum.balanceUsd = formatUsd(usd);
    }

    return NextResponse.json({ quantum, threat });
  } catch {
    return NextResponse.json({ error: 'Could not run that scan right now. Please try again shortly.' }, { status: 502 });
  }
}
