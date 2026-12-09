/* Finds every ERC-20 approval a wallet currently has outstanding.
   Two different pipelines depending on the chain, because no single free data
   source covers all of them (verified by hand — see the branch comments below):

   A) Chains where Etherscan's V2 API gives free getLogs access (Ethereum,
      Polygon, Arbitrum, Linea — lib/chains.ts' etherscanLogs flag):
        1. Etherscan getLogs for Approval(owner, spender, value) with the wallet
           as owner, across full history, to discover every (token, spender)
           pair it has ever approved. (publicnode's free tier can't do this at
           all — it demands a contract-address filter we don't have in advance;
           Alchemy's free tier caps an address-agnostic getLogs at a 10-block
           range, both confirmed by hand.)
        2. For each pair, read the CURRENT allowance via eth_call (Alchemy) —
           the log only shows what was approved at that point, not whether it
           was later reduced or revoked.
        3. Batch-check each spender with a nonzero allowance against GoPlus's
           contract-level approval_security endpoint (the same endpoint the
           old, wrongly-scoped contract-check feature used — here it's applied
           to what it was actually built for: is this spender safe?).

   B) Every other EVM chain: GoPlus's own wallet-level token_approval_security
      endpoint, which bundles discovery + current amount + spender info in one
      call. Known to have gaps for very high-activity wallets (confirmed against
      a real wallet with 53 on-chain approvals that it returned empty for), but
      it's the only free option available on these chains. */

import { cached } from './cache';
import type { ChainConfig } from './chains';
import { evaluateMaliciousBehavior, type RiskFlag } from './walletRisk';

const APPROVAL_TOPIC = '0x8c5be1e5ebec7d5bd14f71427d1e84f3dd0314c0f7b2291e5b200ac8c7c3b925';
const ALLOWANCE_SELECTOR = '0xdd62ed3e';
const DECIMALS_SELECTOR = '0x313ce567';
const SYMBOL_SELECTOR = '0x95d89b41';
const UNLIMITED_THRESHOLD = 10n ** 30n;

export type DiscoveredApproval = {
  tokenAddress: string;
  tokenSymbol: string;
  decimals: number;
  spender: string;
  approvedAmount: string; // 'Unlimited' or a raw base-unit decimal string
  flags: RiskFlag[];
  spenderName: string | null;
  spenderFlagged: boolean;
};

type SpenderInfo = { name: string | null; flagged: boolean; flags: RiskFlag[] };
type Pair = { token: string; spender: string };

function addressTopic(address: string): string {
  return `0x000000000000000000000000${address.toLowerCase().replace(/^0x/, '')}`;
}

function topicToAddress(topic: string): string {
  return `0x${topic.slice(-40)}`;
}

function encodeCall(selector: string, ...args: string[]): string {
  return selector + args.map((a) => a.toLowerCase().replace(/^0x/, '').padStart(64, '0')).join('');
}

// A contract that doesn't actually implement symbol() can still return
// *something* for an unrecognized call (e.g. a fallback that echoes back a
// plain uint256 like `1`), which decodes to control characters rather than
// cleanly failing. Reject those instead of surfacing them as a "symbol" — but
// allow real non-ASCII symbols (CJK, emoji, etc. all show up in the wild).
const CONTROL_CHARS = /[\x00-\x08\x0e-\x1f\x7f]/;

function decodeAbiString(hex: string): string | null {
  const h = hex.replace(/^0x/, '');
  const clean = (buf: Buffer) => {
    const trimmed = buf.toString('utf8').replace(/\0+$/g, '').trim();
    return trimmed && !CONTROL_CHARS.test(trimmed) ? trimmed : null;
  };
  if (h.length < 128) {
    // Some older tokens (e.g. MKR) return a fixed bytes32 instead of a string.
    return clean(Buffer.from(h, 'hex'));
  }
  try {
    const lengthWords = parseInt(h.slice(64, 128), 16);
    return clean(Buffer.from(h.slice(128, 128 + lengthWords * 2), 'hex'));
  } catch {
    return null;
  }
}

/* Alchemy's free tier throttles bursts of parallel eth_call requests (seen as
   empty/truncated bodies under load, not a clean 429) — resolvePairs fires
   dozens of these at once, so every call here is concurrency-limited via
   mapLimit below and retried once on a transient failure. */
async function alchemyRpc(chain: ChainConfig, method: string, params: unknown[], attempt = 0): Promise<any> {
  const apiKey = process.env.ALCHEMY_API_KEY;
  if (!chain.alchemy || !apiKey) throw new Error('Approval lookup is not configured for this chain.');
  try {
    const res = await fetch(`https://${chain.alchemy}.g.alchemy.com/v2/${apiKey}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
      signal: AbortSignal.timeout(12_000)
    });
    const data = await res.json();
    if (data.error) throw new Error(data.error.message || 'RPC error');
    return data.result;
  } catch (e) {
    if (attempt >= 2) throw e;
    await new Promise((r) => setTimeout(r, 250 * (attempt + 1)));
    return alchemyRpc(chain, method, params, attempt + 1);
  }
}

async function mapLimit<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const i = next++;
      results[i] = await fn(items[i]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

/* GoPlus's v1 approval_security takes exactly one contract address per call
   despite the plural "contract_addresses" param name — passing several
   comma-separated addresses errors out entirely (code 2004, confirmed by
   hand), so each spender is checked individually, concurrency-limited. */
async function fetchSpenderSecurity(goplusChainId: string, spenders: string[]): Promise<Map<string, SpenderInfo>> {
  const map = new Map<string, SpenderInfo>();
  if (spenders.length === 0) return map;
  await mapLimit(spenders, 6, async (spender) => {
    try {
      const url = `https://api.gopluslabs.io/api/v1/approval_security/${encodeURIComponent(goplusChainId)}?contract_addresses=${encodeURIComponent(spender)}`;
      const res = await fetch(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(10_000) });
      const data = await res.json();
      const info = data?.result;
      if (!info) { map.set(spender.toLowerCase(), { name: null, flagged: false, flags: [] }); return; }
      const flags = evaluateMaliciousBehavior(info.malicious_behavior ?? []);
      const flagged = flags.length > 0 || info.doubt_list === '1' || info.doubt_list === 1;
      map.set(spender.toLowerCase(), { name: info.contract_name || info.tag || null, flagged, flags });
    } catch {
      // A single spender's lookup failing shouldn't hide that the approval
      // exists — it just comes back with no spender metadata attached.
      map.set(spender.toLowerCase(), { name: null, flagged: false, flags: [] });
    }
  });
  return map;
}

/* Discovers (token, spender) pairs via Etherscan's indexed logs — no block-range
   chunking needed, unlike raw RPC (see the file-header comment for why). */
async function discoverPairsViaEtherscan(address: string, chain: ChainConfig): Promise<Pair[]> {
  const apiKey = process.env.ETHERSCAN_API_KEY;
  if (!apiKey) throw new Error('Approval lookup is not configured for this chain.');
  const url = `https://api.etherscan.io/v2/api?chainid=${encodeURIComponent(chain.id)}&module=logs&action=getLogs&fromBlock=0&toBlock=99999999&topic0=${APPROVAL_TOPIC}&topic1=${addressTopic(address)}&topic0_1_opr=and&offset=10000&page=1&apikey=${apiKey}`;
  const res = await fetch(url, { signal: AbortSignal.timeout(15_000) });
  const data = await res.json();
  if (data.status !== '1') {
    if (typeof data.result === 'string' && /no records/i.test(data.result)) return [];
    if (data.message === 'No records found') return [];
    throw new Error(data.result || data.message || 'Etherscan logs lookup failed');
  }

  // ERC-721's Approval(address indexed owner, address indexed approved, uint256
  // indexed tokenId) hashes to the exact same topic0 as ERC-20's Approval(address
  // indexed owner, address indexed spender, uint256 value) — same signature text,
  // and topic0 only depends on that, not on which params are indexed. The two
  // are only distinguishable by topic count: ERC-20's value is non-indexed data
  // (3 topics total), ERC-721's tokenId is indexed (4 topics) — so without this
  // filter, every NFT approval the wallet ever granted shows up here too.
  const logs = (data.result as any[]).filter((log) => log.topics.length === 3);

  const latestByPair = new Map<string, Pair & { blockNumber: number }>();
  for (const log of logs) {
    const token = (log.address as string).toLowerCase();
    const spender = topicToAddress(log.topics[2]).toLowerCase();
    const key = `${token}:${spender}`;
    const blockNumber = parseInt(log.blockNumber, 16);
    const existing = latestByPair.get(key);
    if (!existing || blockNumber > existing.blockNumber) latestByPair.set(key, { token, spender, blockNumber });
  }
  return [...latestByPair.values()];
}

/* Reads current allowances + token metadata, checks spenders, and shapes the
   result — shared by any discovery source that only gives us pairs. */
async function resolvePairs(address: string, chain: ChainConfig, pairs: Pair[]): Promise<DiscoveredApproval[]> {
  if (pairs.length === 0) return [];

  const allowances = await mapLimit(pairs, 6, async (p) => {
    try {
      const result = await alchemyRpc(chain, 'eth_call', [{ to: p.token, data: encodeCall(ALLOWANCE_SELECTOR, address, p.spender) }, 'latest']);
      return { ...p, allowance: BigInt(result ?? '0x0') };
    } catch {
      return { ...p, allowance: 0n };
    }
  });

  const live = allowances.filter((a) => a.allowance > 0n);
  if (live.length === 0) return [];

  const uniqueTokens = [...new Set(live.map((a) => a.token))];
  const tokenMeta = new Map<string, { symbol: string; decimals: number }>();
  await mapLimit(uniqueTokens, 6, async (token) => {
    const [decimalsRes, symbolRes] = await Promise.all([
      alchemyRpc(chain, 'eth_call', [{ to: token, data: DECIMALS_SELECTOR }, 'latest']).catch(() => null),
      alchemyRpc(chain, 'eth_call', [{ to: token, data: SYMBOL_SELECTOR }, 'latest']).catch(() => null)
    ]);
    const decimals = decimalsRes && decimalsRes !== '0x' ? parseInt(decimalsRes, 16) : 18;
    const symbol = (symbolRes && decodeAbiString(symbolRes)) || `${token.slice(0, 6)}…${token.slice(-4)}`;
    tokenMeta.set(token, { symbol, decimals });
  });

  const uniqueSpenders = [...new Set(live.map((a) => a.spender))];
  const spenderInfo = chain.goplus ? await fetchSpenderSecurity(chain.goplus, uniqueSpenders) : new Map<string, SpenderInfo>();

  return live.map((a) => {
    const meta = tokenMeta.get(a.token)!;
    const info = spenderInfo.get(a.spender) ?? { name: null, flagged: false, flags: [] };
    return {
      tokenAddress: a.token,
      tokenSymbol: meta.symbol,
      decimals: meta.decimals,
      spender: a.spender,
      approvedAmount: a.allowance > UNLIMITED_THRESHOLD ? 'Unlimited' : a.allowance.toString(),
      flags: info.flags,
      spenderName: info.name,
      spenderFlagged: info.flagged
    };
  });
}

/* GoPlus's v2 wallet-level endpoint — used on chains Etherscan doesn't cover
   for free. Docs: docs.gopluslabs.io/reference/addresstokenapprovelistusingget_1 */
type GoPlusApproveEntry = {
  approved_contract: string;
  approved_amount: string;
  address_info?: { contract_name?: string | null; tag?: string | null; doubt_list?: number | string; malicious_behavior?: string[] };
};
type GoPlusTokenEntry = {
  token_address: string;
  token_symbol: string;
  decimals: number;
  malicious_address: 0 | 1;
  malicious_behavior?: string[];
  approved_list?: GoPlusApproveEntry[];
};

async function discoverViaGoPlus(address: string, chainId: string): Promise<DiscoveredApproval[]> {
  const url = `https://api.gopluslabs.io/api/v2/token_approval_security/${encodeURIComponent(chainId)}?addresses=${encodeURIComponent(address)}`;
  const res = await fetch(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(10_000) });
  const data = await res.json();
  if (data.code !== 1) throw new Error(data.message || 'Approval lookup failed');

  const tokens = (data.result ?? []) as GoPlusTokenEntry[];
  const out: DiscoveredApproval[] = [];
  for (const token of tokens) {
    for (const entry of token.approved_list ?? []) {
      const info = entry.address_info;
      const flags = evaluateMaliciousBehavior([...(token.malicious_behavior ?? []), ...(info?.malicious_behavior ?? [])]);
      const flagged = flags.length > 0 || token.malicious_address === 1 || info?.doubt_list === 1 || info?.doubt_list === '1';
      out.push({
        tokenAddress: token.token_address,
        tokenSymbol: token.token_symbol,
        decimals: token.decimals,
        spender: entry.approved_contract,
        approvedAmount: entry.approved_amount,
        flags,
        spenderName: info?.contract_name || info?.tag || null,
        spenderFlagged: flagged
      });
    }
  }
  return out;
}

async function discover(address: string, chain: ChainConfig): Promise<DiscoveredApproval[]> {
  if (chain.etherscanLogs) {
    const pairs = await discoverPairsViaEtherscan(address, chain);
    return resolvePairs(address, chain, pairs);
  }
  if (!chain.goplus) throw new Error('Approval lookup is not configured for this chain.');
  return discoverViaGoPlus(address, chain.goplus);
}

export async function fetchWalletApprovals(address: string, chain: ChainConfig): Promise<DiscoveredApproval[]> {
  return cached(`wallet-approvals:v3:${chain.id}:${address.toLowerCase()}`, 60_000, () => discover(address, chain));
}
