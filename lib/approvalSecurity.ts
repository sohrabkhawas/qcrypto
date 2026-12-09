/* Thin wrapper around GoPlus Security's approval_security endpoint — checks
   whether a CONTRACT/SPENDER address is safe to grant a token approval to,
   not what a wallet has already approved. Unauthenticated, single address only.
   Docs: https://docs.gopluslabs.io/reference/approvalcontractusingget (the
   contract_scan and risky_approval fields below aren't documented there but
   are present in the live response). */

import { cached } from './cache';

export type ApprovalSecurityResult = {
  contract_name: string | null;
  creator_address: string | null;
  deployed_time: number | null;
  tag: string | null;
  is_contract: 0 | 1;
  is_open_source: 0 | 1 | null;
  is_proxy: 0 | 1;
  trust_list: 0 | 1;
  doubt_list: 0 | 1;
  malicious_behavior: string[];
  contract_scan?: {
    privilege_withdraw?: -1 | 0 | 1;
    withdraw_missing?: -1 | 0 | 1;
    blacklist?: -1 | 0 | 1;
    selfdestruct?: -1 | 0 | 1;
    approval_abuse?: -1 | 0 | 1;
  };
  risky_approval?: { risk: string | null; value: string | number | null };
};

async function request(address: string, chainId: string): Promise<ApprovalSecurityResult> {
  const url = `https://api.gopluslabs.io/api/v1/approval_security/${encodeURIComponent(chainId)}?contract_addresses=${encodeURIComponent(address)}`;
  const res = await fetch(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(8000) });
  const data = await res.json();
  if (data.code !== 1 || !data.result) throw new Error(data.message || 'Approval lookup failed');
  return data.result as ApprovalSecurityResult;
}

export async function fetchApprovalSecurity(address: string, chainId: string): Promise<ApprovalSecurityResult> {
  return cached(`approval:${chainId}:${address.toLowerCase()}`, 60_000, () => request(address, chainId));
}
