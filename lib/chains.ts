/* Chain configuration shared by the payment-address check and the wallet scan.
   `goplus` is the chain_id GoPlus's address_security API expects; chains with
   goplus: null have no malicious-address coverage there (docs.gopluslabs.io/reference/addresscontractusingget_1). */

export type ChainFamily = 'btc' | 'ltc' | 'doge' | 'evm' | 'solana' | 'tron';

export type ChainConfig = {
  id: string;
  label: string;
  family: ChainFamily;
  symbol: string;
  goplus: string | null;
  rpcUrl?: string;
  /* Alchemy's subdomain identifier for https://<alchemy>.g.alchemy.com/v2/<key>,
     used by the approvals feature (lib/walletApprovals.ts) for eth_call (current
     allowance + token metadata) — unaffected by log-range limits.
     null where Alchemy has no node for the chain (Fantom). */
  alchemy: string | null;
  /* Whether Etherscan's V2 unified API gives free-tier access to this chain's
     getLogs endpoint — confirmed against their docs for only these 4 of our 11
     EVM chains (docs.etherscan.io/etherscan-v2/getting-started/supported-chains).
     Where false, the approvals feature falls back to GoPlus's wallet-level
     endpoint instead, which has a known gap for very high-activity wallets. */
  etherscanLogs: boolean;
};

export const CHAINS: ChainConfig[] = [
  { id: 'btc', label: 'Bitcoin', family: 'btc', symbol: 'BTC', goplus: null, alchemy: null, etherscanLogs: false },
  { id: 'ltc', label: 'Litecoin', family: 'ltc', symbol: 'LTC', goplus: null, alchemy: null, etherscanLogs: false },
  { id: 'doge', label: 'Dogecoin', family: 'doge', symbol: 'DOGE', goplus: null, alchemy: null, etherscanLogs: false },
  { id: '1', label: 'Ethereum', family: 'evm', symbol: 'ETH', goplus: '1', rpcUrl: 'https://ethereum.publicnode.com', alchemy: 'eth-mainnet', etherscanLogs: true },
  { id: '56', label: 'BNB Chain', family: 'evm', symbol: 'BNB', goplus: '56', rpcUrl: 'https://bsc.publicnode.com', alchemy: 'bnb-mainnet', etherscanLogs: false },
  { id: '137', label: 'Polygon', family: 'evm', symbol: 'POL', goplus: '137', rpcUrl: 'https://polygon-bor.publicnode.com', alchemy: 'polygon-mainnet', etherscanLogs: true },
  { id: '42161', label: 'Arbitrum', family: 'evm', symbol: 'ETH', goplus: '42161', rpcUrl: 'https://arbitrum-one.publicnode.com', alchemy: 'arb-mainnet', etherscanLogs: true },
  { id: '10', label: 'Optimism', family: 'evm', symbol: 'ETH', goplus: '10', rpcUrl: 'https://optimism.publicnode.com', alchemy: 'opt-mainnet', etherscanLogs: false },
  { id: '8453', label: 'Base', family: 'evm', symbol: 'ETH', goplus: '8453', rpcUrl: 'https://base.publicnode.com', alchemy: 'base-mainnet', etherscanLogs: false },
  { id: '43114', label: 'Avalanche', family: 'evm', symbol: 'AVAX', goplus: '43114', rpcUrl: 'https://avalanche-c-chain.publicnode.com', alchemy: 'avax-mainnet', etherscanLogs: false },
  { id: '250', label: 'Fantom', family: 'evm', symbol: 'FTM', goplus: '250', rpcUrl: 'https://rpcapi.fantom.network', alchemy: null, etherscanLogs: false },
  { id: '324', label: 'zkSync Era', family: 'evm', symbol: 'ETH', goplus: '324', rpcUrl: 'https://mainnet.era.zksync.io', alchemy: 'zksync-mainnet', etherscanLogs: false },
  { id: '59144', label: 'Linea', family: 'evm', symbol: 'ETH', goplus: '59144', rpcUrl: 'https://linea.publicnode.com', alchemy: 'linea-mainnet', etherscanLogs: true },
  { id: '534352', label: 'Scroll', family: 'evm', symbol: 'ETH', goplus: '534352', rpcUrl: 'https://scroll.publicnode.com', alchemy: 'scroll-mainnet', etherscanLogs: false },
  { id: 'tron', label: 'Tron', family: 'tron', symbol: 'TRX', goplus: 'tron', alchemy: null, etherscanLogs: false },
  { id: 'solana', label: 'Solana', family: 'solana', symbol: 'SOL', goplus: 'solana', alchemy: null, etherscanLogs: false }
];

export function getChain(id: string): ChainConfig | undefined {
  return CHAINS.find((c) => c.id === id);
}

export function getChainByGoPlusId(goplusId: string): ChainConfig | undefined {
  return CHAINS.find((c) => c.goplus === goplusId);
}

const EVM_RE = /^0x[a-fA-F0-9]{40}$/;
const TRON_RE = /^T[a-zA-Z0-9]{33}$/;
const SOLANA_RE = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
const BTC_LTC_DOGE_RE = /^[1-9A-HJ-NP-Za-km-z]{25,42}$|^(bc1|ltc1|tb1)[a-z0-9]{25,62}$/i;

export function isPlausibleAddress(address: string, family: ChainFamily): boolean {
  switch (family) {
    case 'evm': return EVM_RE.test(address);
    case 'tron': return TRON_RE.test(address);
    case 'solana': return SOLANA_RE.test(address);
    case 'btc': case 'ltc': case 'doge': return BTC_LTC_DOGE_RE.test(address);
  }
}

const FAMILY_LABEL: Record<ChainFamily, string> = { btc: 'a Bitcoin', ltc: 'a Litecoin', doge: 'a Dogecoin', evm: 'an Ethereum-style (EVM)', solana: 'a Solana', tron: 'a Tron' };

/* Best-effort guess at which chain family an address belongs to, used only to
   tell a user "this looks like X, but you picked Y" — not to validate it. Only
   the prefixes that are unambiguous across chains are matched; anything else
   (plain base58 with no distinguishing prefix) is left as 'unknown' rather than
   guessed, since Bitcoin/Litecoin legacy and Solana addresses can overlap in shape. */
export function guessAddressFamily(address: string): ChainFamily | 'unknown' {
  const a = address.trim();
  if (EVM_RE.test(a)) return 'evm';
  if (TRON_RE.test(a)) return 'tron';
  if (/^(bc1)[a-z0-9]{25,62}$/i.test(a)) return 'btc';
  if (/^(ltc1)[a-z0-9]{25,62}$/i.test(a)) return 'ltc';
  // Legacy P2PKH prefixes are chain-specific and only ever this length, unlike
  // Solana's fixed-length-but-prefix-free base58 pubkeys (usually 43-44 chars),
  // so these are safe to call even without checking a P2SH ('3'-type) prefix,
  // which Bitcoin and Litecoin have both used and so can't be told apart.
  if (/^1[1-9A-HJ-NP-Za-km-z]{24,33}$/.test(a)) return 'btc';
  if (/^L[1-9A-HJ-NP-Za-km-z]{24,33}$/.test(a)) return 'ltc';
  if (/^D[1-9A-HJ-NP-Za-km-z]{24,33}$/.test(a)) return 'doge';
  return 'unknown';
}

/* Returns a human message when the address clearly belongs to a different
   family than the one selected, or null when it matches or is ambiguous. */
export function describeChainMismatch(address: string, chain: ChainConfig): string | null {
  const guess = guessAddressFamily(address);
  if (guess === 'unknown' || guess === chain.family) return null;
  return `This looks like ${FAMILY_LABEL[guess]} address, but you’ve selected ${chain.label}. Switch the chain to match the address and try again.`;
}
