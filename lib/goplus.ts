/* Thin wrapper around GoPlus Security's address_security endpoint.
   Docs: https://docs.gopluslabs.io/reference/addresscontractusingget_1 */

import { cached } from './cache';

async function request(address: string, chainId: string): Promise<Record<string, string>> {
  const url = `https://api.gopluslabs.io/api/v1/address_security/${encodeURIComponent(address)}?chain_id=${encodeURIComponent(chainId)}`;
  const res = await fetch(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(8000) });
  const data = await res.json();
  if (data.code !== 1) throw new Error(data.message || 'Threat lookup failed');
  return data.result ?? {};
}

export async function fetchGoPlusAddressSecurity(address: string, chainId: string): Promise<Record<string, string>> {
  return cached(`goplus:${chainId}:${address.toLowerCase()}`, 60_000, () => request(address, chainId));
}
