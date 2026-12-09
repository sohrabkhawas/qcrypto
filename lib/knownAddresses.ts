/* A small, hand-curated list of addresses that are already public knowledge —
   not from any API, since no free service reliably labels "whose wallet is
   this" across chains. Every entry here was checked against independent news
   coverage before being added; when a claimed address couldn't be verified
   (e.g. Hal Finney's), it was left out rather than guessed. Keys are stored
   lowercase for EVM (hex addresses are case-insensitive) and exact-case for
   Bitcoin-style base58 addresses (which are case-sensitive). */

export type KnownAddressType = 'notable' | 'hack';

export type KnownAddress = {
  type: KnownAddressType;
  label: string;
  note: string;
};

const ENTRIES: Record<string, KnownAddress> = {
  '0xd8da6bf26964af9d7eed9e03e53415d37aa96045': {
    type: 'notable',
    label: 'Publicly attributed to Vitalik Buterin',
    note: 'Widely reported in the press as Ethereum co-founder Vitalik Buterin’s public wallet (ENS: vitalik.eth). That attribution comes from media coverage, not a cryptographic proof of identity.'
  },
  '0xc8a65fadf0e0ddaf421f28feab69bf6e2e589963': {
    type: 'hack',
    label: 'Poly Network hack address (August 2021)',
    note: 'Named by Poly Network itself as one of the addresses that received funds from its roughly $600M cross-chain exploit. Most of the stolen funds were later returned by the attacker.'
  },
  '0x098b716b8aaf21512996dc57eb0615e2383e2f96': {
    type: 'hack',
    label: 'Ronin Bridge hack address (March 2022) — OFAC sanctioned',
    note: 'Identified as the attacker’s wallet in the Ronin Network bridge exploit (~$600M), later attributed to North Korea’s Lazarus Group and added to the US Treasury’s OFAC sanctions list.'
  },
  '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa': {
    type: 'notable',
    label: 'Bitcoin genesis block reward address',
    note: 'Received the very first 50 BTC block reward ever mined (Block 0, 2009). Often linked to Satoshi Nakamoto in media coverage, though whether Satoshi ever held its private key is unconfirmed — and due to a quirk in Bitcoin’s code, this specific reward can’t actually be spent.'
  }
};

export function lookupKnownAddress(address: string): KnownAddress | null {
  const raw = address.trim();
  const key = raw.startsWith('0x') || raw.startsWith('0X') ? raw.toLowerCase() : raw;
  return ENTRIES[key] ?? null;
}
