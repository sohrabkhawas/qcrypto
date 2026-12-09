/* GoPlus's v2 "Approval Security API" (ERC-20 variant) — given a wallet (EOA)
   address, returns every outstanding ERC-20 approval it has granted, plus
   security info about each spender it approved. Different endpoint and
   question from lib/goplus.ts (is this address itself a scam?): this is
   "what has this wallet already approved, and is any of that risky?"
   Docs: https://docs.gopluslabs.io/reference/addresstokenapprovelistusingget_1 */

import { cached } from './cache';

export type ApproveAddressInfo = {
  contract_name: string | null;
  tag: string | null;
  creator_address: string | null;
  deployed_time: number | null;
  is_contract: 0 | 1;
  is_open_source: 0 | 1;
  doubt_list: 0 | 1;
  trust_list: 0 | 1;
  malicious_behavior: string[];
};

export type ApproveTokenResult = {
  approved_contract: string;
  approved_amount: string;
  approved_time: number;
  hash: string;
  initial_approval_time: number;
  initial_approval_hash: string;
  address_info: ApproveAddressInfo;
};

export type ApproveTokenOutListResponse = {
  chain_id: string;
  token_address: string;
  token_name: string;
  token_symbol: string;
  decimals: number;
  balance: string;
  is_open_source: 0 | 1;
  malicious_address: 0 | 1;
  malicious_behavior: string[];
  approved_list: ApproveTokenResult[];
};

async function request(walletAddress: string, chainId: string): Promise<ApproveTokenOutListResponse[]> {
  const url = `https://api.gopluslabs.io/api/v2/token_approval_security/${encodeURIComponent(chainId)}?addresses=${encodeURIComponent(walletAddress)}`;
  const res = await fetch(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(8000) });
  const data = await res.json();
  if (data.code !== 1) throw new Error(data.message || 'Approval lookup failed');
  return (data.result ?? []) as ApproveTokenOutListResponse[];
}

export async function fetchWalletApprovals(walletAddress: string, chainId: string): Promise<ApproveTokenOutListResponse[]> {
  return cached(`wallet-approvals:${chainId}:${walletAddress.toLowerCase()}`, 60_000, () => request(walletAddress, chainId));
}
