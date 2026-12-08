/* Quantum-exposure analysis: does this address's public key already sit on-chain?
   Bitcoin/Litecoin/Ethereum-style wallets hide the key behind a hash until the
   owner sends from them; once they do, the key is public forever, and a future
   quantum computer could derive the private key from it. This module classifies
   that exposure from the address's own format plus its on-chain history, pulled
   from public block explorers — never from GoPlus, which only covers threats. */

import type { ChainConfig } from './chains';
import { cached } from './cache';

export type QuantumLevel = 'high' | 'at-risk' | 'watch' | 'safe' | 'exposed-empty' | 'needs-checking' | 'unsupported';

export type QuantumResult = {
  level: QuantumLevel;
  headline: string;
  detail: string;
  balance?: string;
  balanceValue?: number;
  balanceUsd?: string;
  symbol?: string;
  source?: string;
};

/* AI research is one of the two forces this site tracks (see the homepage and
   How it works): it is what is shortening the practical timeline for a quantum
   attack, so an exposed key is worth flagging now, not "eventually". Only
   attached to results that describe a real, present exposure. */
const AI_NOTE = ' AI research is one of the things shortening the practical timeline for this kind of attack, which is why it’s worth acting on now rather than waiting.';

function fmtUnit(raw: number, decimals: number, symbol: string): { text: string; value: number } {
  const v = raw / 10 ** decimals;
  const s = v.toFixed(v > 0 && v < 0.001 ? 8 : 6).replace(/0+$/, '').replace(/\.$/, '');
  return { text: `${s || '0'} ${symbol}`, value: v };
}

type BtcFormat = 'taproot' | 'hash' | 'script' | 'unknown';

function classifyBtcLikeFormat(address: string, family: 'btc' | 'ltc' | 'doge'): BtcFormat {
  const a = address.toLowerCase();
  if (family === 'btc') {
    if (a.startsWith('bc1p')) return 'taproot';
    if (a.startsWith('bc1q')) return a.length > 50 ? 'script' : 'hash';
    if (a.startsWith('3')) return 'script';
    if (a.startsWith('1')) return 'hash';
  } else if (family === 'ltc') {
    if (a.startsWith('ltc1p')) return 'taproot';
    if (a.startsWith('ltc1q')) return a.length > 50 ? 'script' : 'hash';
    if (a.startsWith('3') || a.startsWith('m')) return 'script';
    if (a.startsWith('l')) return 'hash';
  } else {
    if (address.startsWith('A') || address.startsWith('9')) return 'script';
    if (address.startsWith('D')) return 'hash';
  }
  return 'unknown';
}

async function fetchJson(url: string, init?: RequestInit, timeoutMs = 8000): Promise<any> {
  const res = await fetch(url, { ...init, signal: AbortSignal.timeout(timeoutMs) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function scanBtcLike(address: string, family: 'btc' | 'ltc', explorerBase: string, symbol: string): Promise<QuantumResult> {
  const format = classifyBtcLikeFormat(address, family);
  const data = await fetchJson(`${explorerBase}/api/address/${encodeURIComponent(address)}`);
  const cs = data.chain_stats ?? {};
  const ms = data.mempool_stats ?? {};
  const balanceSats = (cs.funded_txo_sum ?? 0) - (cs.spent_txo_sum ?? 0);
  const { text: balance, value: balanceValue } = fmtUnit(balanceSats, 8, symbol);
  const hasSpent = (cs.spent_txo_count ?? 0) > 0;
  const pendingSpend = (ms.spent_txo_count ?? 0) > 0;
  const source = family === 'btc' ? 'mempool.space' : 'litecoinspace.org';

  if (format === 'script') {
    return { level: 'needs-checking', headline: 'Script address — depends on its signers', detail: 'This looks like a pay-to-script-hash address (often a multisig wallet). Spending it reveals every signer’s public key at once, so its real exposure depends on those signers, not this address alone.', balance, balanceValue, symbol, source };
  }
  if (format === 'taproot') {
    return balanceSats > 0
      ? { level: 'high', headline: 'High risk — key exposed from creation', detail: 'Taproot addresses put the public key on-chain the moment they receive coins, whether or not they have ever sent. A quantum computer that can break this key could spend from it directly.' + AI_NOTE, balance, balanceValue, symbol, source }
      : { level: 'exposed-empty', headline: 'Key exposed, but empty', detail: 'This taproot address’s public key is already on-chain, but it currently holds nothing. Never reuse it for future deposits.', balance, balanceValue, symbol, source };
  }
  if (pendingSpend) {
    return { level: 'watch', headline: 'Being exposed right now', detail: 'A spend from this address is sitting unconfirmed in the mempool. Its public key is becoming public as this transaction confirms.' + AI_NOTE, balance, balanceValue, symbol, source };
  }
  if (hasSpent) {
    return balanceSats > 0
      ? { level: 'at-risk', headline: 'At risk — key exposed by a past spend', detail: 'This address has sent at least one transaction in the past, which published its public key on-chain. Any balance left here is exposed to a future quantum attack on that key.' + AI_NOTE, balance, balanceValue, symbol, source }
      : { level: 'exposed-empty', headline: 'Key exposed, but empty', detail: 'This address has spent before, so its public key is on-chain, but it currently holds nothing. Never reuse it for future deposits.', balance, balanceValue, symbol, source };
  }
  return { level: 'safe', headline: 'Safe for now — key still hidden', detail: 'This address has only ever received funds. Its public key stays hidden behind a hash unless or until it sends a transaction, which makes it a much harder target today.', balance, balanceValue, symbol, source };
}

function scanBtcLikeFormatOnly(address: string, family: 'doge'): QuantumResult {
  const format = classifyBtcLikeFormat(address, family);
  if (format === 'script') {
    return { level: 'needs-checking', headline: 'Script address — depends on its signers', detail: 'This looks like a pay-to-script-hash (often multisig) address. Its real exposure depends on its signers, not this address alone. Spend-history lookups for Dogecoin aren’t wired up yet, so this is a format read only.' };
  }
  return { level: 'needs-checking', headline: 'Format read only', detail: 'This is a standard hash-type Dogecoin address — its key stays hidden until it first sends. We can’t yet check whether it has spent before, since Dogecoin isn’t wired up to a block explorer here.' };
}

async function scanEvm(address: string, chain: ChainConfig): Promise<QuantumResult> {
  const rpc = chain.rpcUrl!;
  const call = (method: string, params: unknown[]) => fetchJson(rpc, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }) });

  const [nonceRes, codeRes, balRes] = await Promise.all([
    call('eth_getTransactionCount', [address, 'latest']),
    call('eth_getCode', [address, 'latest']),
    call('eth_getBalance', [address, 'latest'])
  ]);
  if (nonceRes.error || codeRes.error || balRes.error) throw new Error('rpc error');

  const nonce = parseInt(nonceRes.result, 16);
  const isContract = codeRes.result && codeRes.result !== '0x';
  const balanceWei = BigInt(balRes.result);
  const { text: balance, value: balanceValue } = fmtUnit(Number(balanceWei), 18, chain.symbol);
  const source = new URL(rpc).hostname;

  if (isContract) {
    return { level: 'needs-checking', headline: 'Smart contract wallet', detail: 'This address is a contract — likely a multisig or smart-contract wallet (such as a Safe). Its exposure depends on the keys of the accounts that control it, not on this address directly. Check those owner addresses too.', balance, balanceValue, symbol: chain.symbol, source };
  }
  if (nonce > 0) {
    return balanceWei > 0n
      ? { level: 'at-risk', headline: 'At risk — key exposed by a past transaction', detail: 'This account has sent at least one transaction, which lets anyone recover its public key from that transaction’s signature. Any balance left here is exposed to a future quantum attack on that key.' + AI_NOTE, balance, balanceValue, symbol: chain.symbol, source }
      : { level: 'exposed-empty', headline: 'Key exposed, but empty', detail: 'This account has sent before, so its public key is recoverable, but it currently holds nothing. Avoid depositing here again.', balance, balanceValue, symbol: chain.symbol, source };
  }
  return { level: 'safe', headline: 'Safe for now — key still hidden', detail: 'This account has never sent a transaction, so its public key has never been published on-chain. It stays a much harder target as long as it only receives.', balance, balanceValue, symbol: chain.symbol, source };
}

async function scanSolana(address: string): Promise<QuantumResult> {
  const data = await fetchJson('https://api.mainnet-beta.solana.com', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'getBalance', params: [address] }) });
  if (data.error) throw new Error('rpc error');
  const lamports = data.result?.value ?? 0;
  const { text: balance, value: balanceValue } = fmtUnit(lamports, 9, 'SOL');
  return lamports > 0
    ? { level: 'high', headline: 'High risk — key exposed from creation', detail: 'On Solana, the address itself is the public key — there is no hash hiding it. Every Solana address is exposed from the moment it exists, regardless of whether it has ever sent a transaction.' + AI_NOTE, balance, balanceValue, symbol: 'SOL', source: 'Solana mainnet-beta RPC' }
    : { level: 'exposed-empty', headline: 'Key exposed, but empty', detail: 'This address is its own public key, so it is exposed by definition, but it currently holds nothing.', balance, balanceValue, symbol: 'SOL', source: 'Solana mainnet-beta RPC' };
}

async function scanTron(address: string): Promise<QuantumResult> {
  const acct = await fetchJson(`https://api.trongrid.io/v1/accounts/${encodeURIComponent(address)}`, undefined, 4000);
  const info = acct.data?.[0];
  if (!info) {
    return { level: 'safe', headline: 'Safe for now — account not yet active', detail: 'This address has never been activated on-chain (no account record exists yet), so its public key has never been published.', balance: fmtUnit(0, 6, 'TRX').text, balanceValue: 0, symbol: 'TRX', source: 'TronGrid' };
  }
  const hexAddress: string | undefined = info.address;
  const { text: balance, value: balanceValue } = fmtUnit(info.balance ?? 0, 6, 'TRX');

  let hasSent = false;
  try {
    const txs = await fetchJson(`https://api.trongrid.io/v1/accounts/${encodeURIComponent(address)}/transactions?limit=50&order_by=block_timestamp,asc`, undefined, 4000);
    hasSent = (txs.data ?? []).some((tx: any) => tx.raw_data?.contract?.some((c: any) => c.parameter?.value?.owner_address === hexAddress));
  } catch {
    return { level: 'needs-checking', headline: 'Could not confirm spend history', detail: 'TronGrid’s transaction history lookup failed, so we could not confirm whether this account has ever sent funds. Treat it as unconfirmed for now.', balance, balanceValue, symbol: 'TRX', source: 'TronGrid' };
  }

  return hasSent
    ? { level: Number(info.balance ?? 0) > 0 ? 'at-risk' : 'exposed-empty', headline: Number(info.balance ?? 0) > 0 ? 'At risk — key exposed by a past transaction' : 'Key exposed, but empty', detail: 'This account has sent at least one transaction among its recent history, which can expose its public key. Checked against its 50 most recent transactions via TronGrid.' + (Number(info.balance ?? 0) > 0 ? AI_NOTE : ''), balance, balanceValue, symbol: 'TRX', source: 'TronGrid' }
    : { level: 'safe', headline: 'Safe for now — no outgoing activity found', detail: 'No outgoing transaction was found in this account’s 50 most recent transactions. This is a best-effort read, not a full history scan.', balance, balanceValue, symbol: 'TRX', source: 'TronGrid' };
}

async function runScan(address: string, chain: ChainConfig): Promise<QuantumResult> {
  try {
    switch (chain.family) {
      case 'btc': return await scanBtcLike(address, 'btc', 'https://mempool.space', 'BTC');
      case 'ltc': return await scanBtcLike(address, 'ltc', 'https://litecoinspace.org', 'LTC');
      case 'doge': return scanBtcLikeFormatOnly(address, 'doge');
      case 'evm': return await scanEvm(address, chain);
      case 'solana': return await scanSolana(address);
      case 'tron': return await scanTron(address);
    }
  } catch {
    return { level: 'needs-checking', headline: 'Could not reach the block explorer', detail: 'The public block explorer for this chain did not respond in time. Please try again shortly.' };
  }
}

export async function scanQuantumExposure(address: string, chain: ChainConfig): Promise<QuantumResult> {
  const cacheKey = chain.family === 'evm' ? `quantum:${chain.id}:${address.toLowerCase()}` : `quantum:${chain.id}:${address}`;
  return cached(cacheKey, 60_000, () => runScan(address, chain));
}

/* What to actually do about a given exposure level. Shown under every quantum
   result so a flag is never left without next steps, same as threat flags. */
const REMEDIATION: Record<QuantumLevel, string | null> = {
  high: 'Move any funds here to a brand-new address from a wallet you control, as soon as you can — don’t wait for a quantum computer to exist, since once a key is exposed it stays exposed forever. Never send funds back to this address afterward.',
  'at-risk': 'Move any funds here to a brand-new address from a wallet you control, as soon as you can. Once this key is exposed on-chain it stays exposed forever, so treat moving it as the real fix, not just a precaution.',
  watch: 'If you control this address, finish moving funds out to a fresh address you haven’t used before, and avoid sending anything further to this one.',
  'exposed-empty': 'This address’s key is already exposed, so don’t deposit into it again — use a brand-new address for anything going forward.',
  safe: 'Keep using it to receive funds, but when you do spend from it, move any leftover balance to a new address afterward instead of reusing this one.',
  'needs-checking': 'We couldn’t fully confirm this address’s history. If it holds meaningful funds, moving them to a fresh address you control is a safe precaution either way.',
  unsupported: null
};

export function remediationFor(level: QuantumLevel): string | null {
  return REMEDIATION[level];
}
