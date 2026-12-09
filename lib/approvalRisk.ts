/* Turns a raw ApprovalSecurityResult into a display-ready verdict: is this
   contract safe to grant a token approval to? Separate concept from the
   wallet/payment-address checks — this looks at the spender contract, not a
   wallet's own history. */

import type { ApprovalSecurityResult } from './approvalSecurity';
import { evaluateMaliciousBehavior, type RiskFlag } from './walletRisk';

export type ApprovalLevel = 'high' | 'mid' | 'ok' | 'info';

export type ApprovalVerdict = {
  level: ApprovalLevel;
  headline: string;
  detail: string;
  flags: RiskFlag[];
  notes: string[];
};

/* contract_scan and risky_approval aren't documented by GoPlus (found by
   calling the live endpoint, not the docs page) — treated as best-effort
   supplementary signals, not a core part of the verdict logic. */
function scanNotes(result: ApprovalSecurityResult): string[] {
  const notes: string[] = [];
  const scan = result.contract_scan;
  const SCAN_LABELS: Record<string, string> = {
    privilege_withdraw: 'a privileged function that can withdraw user funds',
    withdraw_missing: 'a withdraw function that appears to be missing or disabled',
    blacklist: 'a blacklist function that can block specific addresses',
    selfdestruct: 'a self-destruct function that can remove the contract entirely',
    approval_abuse: 'a pattern linked to abusing token approvals'
  };
  if (scan) {
    for (const [key, label] of Object.entries(SCAN_LABELS)) {
      if ((scan as Record<string, number | undefined>)[key] === 1) {
        notes.push(`This contract has ${label}.`);
      }
    }
  }
  if (result.risky_approval?.risk) {
    notes.push(`GoPlus flags this contract's approval pattern as: ${result.risky_approval.risk}.`);
  }
  return notes;
}

export function summarizeApproval(result: ApprovalSecurityResult): ApprovalVerdict {
  const flags = evaluateMaliciousBehavior(result.malicious_behavior ?? []);

  if (!result.is_contract) {
    return {
      level: 'info',
      headline: 'Not a contract',
      detail: 'This address isn’t a contract, so there’s nothing to approve spending to here. Double-check you have the right address before approving anything.',
      flags,
      notes: []
    };
  }

  const notes = scanNotes(result);

  if (flags.length > 0 || result.doubt_list === 1 || notes.length > 0) {
    return {
      level: 'high',
      headline: 'Flagged as a risk — don’t approve',
      detail: 'This contract has one or more security flags. Do not grant it a token approval until you understand why below.',
      flags,
      notes
    };
  }

  if (result.trust_list === 1) {
    return {
      level: 'ok',
      headline: 'On GoPlus’s trusted list',
      detail: `This contract${result.tag ? ` (used by ${result.tag})` : ''} is on GoPlus’s trusted list, with no malicious behavior on record.`,
      flags,
      notes
    };
  }

  if (result.is_open_source === 0) {
    return {
      level: 'mid',
      headline: 'No flags found, but not open source',
      detail: 'No malicious behavior is on record for this contract, but its code isn’t verified/open source, so it can’t be independently reviewed. Proceed with extra caution, especially for a large approval.',
      flags,
      notes
    };
  }

  return {
    level: 'ok',
    headline: 'No flags found',
    detail: `This contract${result.contract_name ? ` (${result.contract_name})` : ''} has no malicious behavior on record and its code is open source. Not a guarantee of safety — always double-check the contract address matches what the dApp itself shows you.`,
    flags,
    notes
  };
}
