/* Flattens a wallet's raw per-token approval lists (lib/walletApprovals.ts)
   into a flat, display-ready list of findings — one per (token, spender)
   approval — with a risk tier and reused RiskFlag explanations. */

import type { ApproveTokenOutListResponse } from './walletApprovals';
import { evaluateMaliciousBehavior, type RiskFlag } from './walletRisk';

export type ApprovalFindingLevel = 'flagged' | 'unlimited' | 'ok';

export type ApprovalFinding = {
  tokenSymbol: string;
  tokenAddress: string;
  spender: string;
  spenderName: string | null;
  amountLabel: string;
  level: ApprovalFindingLevel;
  flags: RiskFlag[];
  approvedAt: number;
};

export type WalletApprovalSummary = {
  total: number;
  flaggedCount: number;
  unlimitedCount: number;
  findings: ApprovalFinding[];
};

function formatAmount(raw: string, decimals: number): string {
  if (raw === 'Unlimited') return 'Unlimited';
  try {
    const v = BigInt(raw);
    if (v === 0n) return '0';
    const scaled = Number(v) / 10 ** decimals;
    if (!Number.isFinite(scaled)) return 'Unlimited';
    return scaled.toLocaleString('en-US', { maximumFractionDigits: scaled < 1 ? 6 : 2 });
  } catch {
    return raw;
  }
}

const LEVEL_RANK: Record<ApprovalFindingLevel, number> = { flagged: 0, unlimited: 1, ok: 2 };

export function summarizeWalletApprovals(tokens: ApproveTokenOutListResponse[]): WalletApprovalSummary {
  const findings: ApprovalFinding[] = [];

  for (const token of tokens) {
    for (const entry of token.approved_list ?? []) {
      const info = entry.address_info;
      const flags = evaluateMaliciousBehavior([...(token.malicious_behavior ?? []), ...(info?.malicious_behavior ?? [])]);
      const unlimited = entry.approved_amount === 'Unlimited';
      const flagged = flags.length > 0 || token.malicious_address === 1 || info?.doubt_list === 1;

      findings.push({
        tokenSymbol: token.token_symbol,
        tokenAddress: token.token_address,
        spender: entry.approved_contract,
        spenderName: info?.contract_name || info?.tag || null,
        amountLabel: formatAmount(entry.approved_amount, token.decimals),
        level: flagged ? 'flagged' : unlimited ? 'unlimited' : 'ok',
        flags,
        approvedAt: entry.approved_time
      });
    }
  }

  findings.sort((a, b) => LEVEL_RANK[a.level] - LEVEL_RANK[b.level] || b.approvedAt - a.approvedAt);

  return {
    total: findings.length,
    flaggedCount: findings.filter((f) => f.level === 'flagged').length,
    unlimitedCount: findings.filter((f) => f.level === 'unlimited').length,
    findings
  };
}
