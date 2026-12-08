/* Approximate USD value for a native-coin balance, via CoinGecko's free
   simple-price endpoint (no API key). Best-effort only: on any failure this
   quietly returns null rather than slowing down or breaking the real scan. */

import { cached } from './cache';

const COINGECKO_ID: Record<string, string> = {
  BTC: 'bitcoin',
  LTC: 'litecoin',
  DOGE: 'dogecoin',
  ETH: 'ethereum',
  BNB: 'binancecoin',
  POL: 'matic-network',
  AVAX: 'avalanche-2',
  FTM: 'fantom',
  TRX: 'tron',
  SOL: 'solana'
};

async function fetchAllPrices(): Promise<Record<string, number>> {
  const ids = Array.from(new Set(Object.values(COINGECKO_ID))).join(',');
  const res = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd`, { signal: AbortSignal.timeout(3000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data: Record<string, { usd?: number }> = await res.json();
  const bySymbol: Record<string, number> = {};
  for (const [symbol, id] of Object.entries(COINGECKO_ID)) {
    const p = data[id]?.usd;
    if (typeof p === 'number') bySymbol[symbol] = p;
  }
  return bySymbol;
}

export async function getUsdValue(symbol: string, amount: number): Promise<number | null> {
  try {
    const prices = await cached('coingecko-prices', 5 * 60_000, fetchAllPrices);
    const price = prices[symbol];
    return typeof price === 'number' ? amount * price : null;
  } catch {
    return null;
  }
}

export function formatUsd(value: number): string {
  if (value < 0.01 && value > 0) return '< $0.01';
  return `$${value.toLocaleString('en-US', { maximumFractionDigits: value < 1000 ? 2 : 0 })}`;
}
