/* Flattens the raw on-chain approvals lib/walletApprovals.ts discovers into a
   display-ready list of findings, one per (token, spender) approval, each
   carrying a risk tier and the spender's reused RiskFlag explanations. */

import type { DiscoveredApproval } from './walletApprovals';
import type { RiskFlag } from './walletRisk';

export type ApprovalFindingLevel = 'flagged' | 'unlimited' | 'ok';

export type ApprovalFinding = {
  tokenSymbol: string;
  tokenAddress: string;
  spender: string;
  spenderName: string | null;
  amountLabel: string;
  level: ApprovalFindingLevel;
  flags: RiskFlag[];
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

export function summarizeWalletApprovals(approvals: DiscoveredApproval[]): WalletApprovalSummary {
  const findings: ApprovalFinding[] = approvals.map((a) => {
    const unlimited = a.approvedAmount === 'Unlimited';
    const flagged = a.flags.length > 0 || a.spenderFlagged;
    return {
      tokenSymbol: a.tokenSymbol,
      tokenAddress: a.tokenAddress,
      spender: a.spender,
      spenderName: a.spenderName,
      amountLabel: formatAmount(a.approvedAmount, a.decimals),
      level: flagged ? 'flagged' : unlimited ? 'unlimited' : 'ok',
      flags: a.flags
    };
  });

  findings.sort((a, b) => LEVEL_RANK[a.level] - LEVEL_RANK[b.level] || a.tokenSymbol.localeCompare(b.tokenSymbol));

  return {
    total: findings.length,
    flaggedCount: findings.filter((f) => f.level === 'flagged').length,
    unlimitedCount: findings.filter((f) => f.level === 'unlimited').length,
    findings
  };
}
