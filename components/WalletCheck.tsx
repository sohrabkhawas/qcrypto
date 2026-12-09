'use client';

import { useEffect, useState } from 'react';
import { CHAINS, getChain, describeChainMismatch, type ChainFamily } from '@/lib/chains';
import { evaluateFlags, type AddressSecurityResult, type RiskFlag } from '@/lib/walletRisk';
import { remediationFor, type QuantumLevel, type QuantumResult } from '@/lib/quantum';
import { lookupKnownAddress } from '@/lib/knownAddresses';
import { summarizeWalletApprovals, type WalletApprovalSummary, type ApprovalFinding } from '@/lib/walletApprovalRisk';
import type { DiscoveredApproval } from '@/lib/walletApprovals';
import styles from './Codex.module.css';

type Status = 'idle' | 'loading' | 'done' | 'error';

// Temporarily disabled in production: the approvals pipeline needs
// ALCHEMY_API_KEY/ETHERSCAN_API_KEY wired up correctly first. Flip back on
// once that's confirmed working end-to-end on the live site.
const APPROVALS_ENABLED = false;

const QUANTUM_CLASS: Record<QuantumLevel, string> = {
  high: 'rHi',
  'at-risk': 'rHi',
  watch: 'rMid',
  'exposed-empty': 'rMid',
  'needs-checking': 'rMid',
  safe: 'rOk',
  unsupported: 'rMid'
};

const LOADING_MESSAGES = [
  'Reading on-chain history…',
  'Checking exposure to quantum attacks…',
  'Checking the global threat index…',
  'Cross-referencing AI-accelerated threat intel…'
];

function LoadingMessages() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((n) => (n + 1) % LOADING_MESSAGES.length), 1600);
    return () => clearInterval(id);
  }, []);
  return (
    <div className={styles.loader} role="status" aria-live="polite">
      <span className={styles.loaderRing} aria-hidden="true" />
      <span className={styles.loaderMsg}>{LOADING_MESSAGES[i]}</span>
    </div>
  );
}

export function SourceNote() {
  return (
    <span className={styles.sourceNote}>
      <button type="button" className={styles.sourceIcon} aria-label="Data sources">i</button>
      <span className={styles.sourceTip} role="note">
        Threat flags and approval-spender data are sourced from GoPlus Security; exposure data comes from public block explorers (mempool.space, litecoinspace.org, TronGrid, Solana and public EVM RPC nodes).
      </span>
    </span>
  );
}

function approvalHeadline(s: WalletApprovalSummary): string {
  if (s.flaggedCount > 0) return `${s.flaggedCount} risky approval${s.flaggedCount === 1 ? '' : 's'} found`;
  if (s.total === 0) return 'No active approvals found';
  if (s.unlimitedCount > 0) return 'No flagged spenders, but unlimited approvals found';
  return 'No risky approvals found';
}

function approvalDetail(s: WalletApprovalSummary): string {
  if (s.flaggedCount > 0) return 'One or more spenders this wallet has approved are flagged for malicious behavior. Revoke these approvals as soon as possible.';
  if (s.total === 0) return 'This wallet currently has no outstanding ERC-20 token approvals on record.';
  if (s.unlimitedCount > 0) return 'No approved spender is flagged, but some approvals have no spending limit. Consider reducing them to the amount you actually need.';
  return 'No flagged spenders and no unlimited approvals among this wallet’s outstanding ERC-20 approvals.';
}

function shortAddr(a: string): string {
  return a.length > 12 ? `${a.slice(0, 6)}…${a.slice(-4)}` : a;
}

export default function WalletCheck() {
  const [address, setAddress] = useState('');
  const [chainId, setChainId] = useState('btc');
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');
  const [consent, setConsent] = useState(false);

  const [threatHits, setThreatHits] = useState<RiskFlag[]>([]);
  const [threatSupported, setThreatSupported] = useState(true);
  const [quantum, setQuantum] = useState<QuantumResult | null>(null);
  const [approvalSummary, setApprovalSummary] = useState<WalletApprovalSummary | null>(null);
  const [approvalError, setApprovalError] = useState('');
  const [checked, setChecked] = useState('');
  const [checkedFamily, setCheckedFamily] = useState<ChainFamily | null>(null);
  const [showAllApprovals, setShowAllApprovals] = useState(false);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const a = address.trim();
    if (!a) { setStatus('error'); setError('Paste a wallet address first.'); return; }
    if (!consent) { setStatus('error'); setError('Please confirm the checkbox below to run this check.'); return; }

    const selectedChain = getChain(chainId);
    const mismatch = selectedChain ? describeChainMismatch(a, selectedChain) : null;
    if (mismatch) { setStatus('error'); setError(mismatch); return; }

    setStatus('loading');
    setError('');
    try {
      const needsApproval = APPROVALS_ENABLED && selectedChain?.family === 'evm';

      const scanReq = fetch(`/api/wallet-scan?address=${encodeURIComponent(a)}&chain=${encodeURIComponent(chainId)}`)
        .then(async (res) => ({ ok: res.ok, data: await res.json() }));
      const approvalReq = needsApproval
        ? fetch(`/api/wallet-approvals?address=${encodeURIComponent(a)}&chain=${encodeURIComponent(chainId)}`)
          .then(async (res) => ({ ok: res.ok, data: await res.json() }))
        : null;

      const [scanRes, approvalRes] = await Promise.all([scanReq, approvalReq]);

      if (!scanRes.ok) { setStatus('error'); setError(scanRes.data.error || 'That check failed. Please try again.'); return; }
      setQuantum(scanRes.data.quantum as QuantumResult);
      setThreatSupported(!!scanRes.data.threat.supported);
      setThreatHits(scanRes.data.threat.result ? evaluateFlags(scanRes.data.threat.result as AddressSecurityResult) : []);

      setShowAllApprovals(false);
      if (approvalRes) {
        if (approvalRes.ok) {
          setApprovalSummary(summarizeWalletApprovals(approvalRes.data.result as DiscoveredApproval[]));
          setApprovalError('');
        } else {
          setApprovalSummary(null);
          setApprovalError(approvalRes.data.error || 'Could not check approvals for this wallet.');
        }
      } else {
        setApprovalSummary(null);
        setApprovalError('');
      }

      setChecked(a);
      setCheckedFamily(selectedChain?.family ?? null);
      setStatus('done');
    } catch {
      setStatus('error');
      setError('Could not reach the check right now. Please try again shortly.');
    }
  };

  return (
    <div>
      <form className={styles.teamsForm} onSubmit={onSubmit}>
        <p>Check a wallet address</p>
        <label htmlFor="wc-address">Wallet address
          <input
            id="wc-address"
            name="address"
            type="text"
            placeholder="Any address: BTC, ETH, SOL, TRX…"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            spellCheck={false}
            autoComplete="off"
          />
        </label>
        <label htmlFor="wc-chain">Chain
          <select id="wc-chain" name="chain" value={chainId} onChange={(e) => setChainId(e.target.value)}>
            {CHAINS.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
        </label>
        <label style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10, fontSize: 13 }}>
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} style={{ width: 18, height: 18, flex: 'none', accentColor: 'var(--cx-gold)', cursor: 'pointer', marginTop: 1 }} />
          <span>I understand this sends the address to public blockchain explorers and a threat-intelligence lookup to check it — covering quantum exposure and scam/sanctions flags, all at once.</span>
        </label>
        <button type="submit" disabled={status === 'loading'}>{status === 'loading' ? 'Checking…' : 'Check address'}</button>
        {status === 'loading' && <LoadingMessages />}
        {status === 'error' && <p className={styles.teamsMsg} role="status">{error}</p>}
      </form>

      {status === 'done' && (
        <div className={styles.walletResult} role="status">
          <span className={styles.mono} style={{ wordBreak: 'break-all' }}>{checked}</span>

          {(() => {
            const known = lookupKnownAddress(checked);
            if (!known) return null;
            return (
              <div className={`${styles.walletVerdict} ${styles[known.type === 'hack' ? 'rMid' : 'rNote']}`}>
                <p className={styles.walletSectionLabel}>{known.type === 'hack' ? 'Publicly known hack address' : 'Publicly known address'}</p>
                <p><b>{known.label}</b></p>
                <p className={styles.walletCaveat}>{known.note}</p>
              </div>
            );
          })()}

          {quantum && (
            <div className={`${styles.walletVerdict} ${styles[QUANTUM_CLASS[quantum.level]]}`}>
              <p className={styles.walletSectionLabel}>Quantum exposure check</p>
              <p><b>{quantum.headline}</b></p>
              <p>{quantum.detail}</p>
              {remediationFor(quantum.level) && (
                <p><b>What to do:</b> {remediationFor(quantum.level)}</p>
              )}
              {quantum.balance && (
                <p className={styles.walletCaveat}>
                  Balance: {quantum.balance}{quantum.balanceUsd ? ` (≈ ${quantum.balanceUsd})` : ''}{quantum.source ? ` · via ${quantum.source}` : ''}
                </p>
              )}
            </div>
          )}

          {!threatSupported && (
            <p className={styles.walletCaveat}>Threat-list check isn’t available for this chain yet — this result is quantum exposure only.</p>
          )}

          {threatSupported && threatHits.length === 0 && (
            <div className={`${styles.walletVerdict} ${styles.rOk}`}>
              <p className={styles.walletSectionLabel}>Scam &amp; sanctions check</p>
              <p>No threat flags found for this address. Nothing on record ties it to scams, theft, laundering or sanctions.</p>
              <p className={styles.walletCaveat}>This is a separate check from quantum exposure above — it only looks at known scam, theft and sanctions lists, not whether the key itself is exposed. Not a guarantee of safety, and always verify large or unfamiliar payments through a second channel.</p>
            </div>
          )}

          {threatHits.length > 0 && (
            <>
              <div className={`${styles.walletVerdict} ${styles.rHi}`}>
                <p className={styles.walletSectionLabel}>Scam &amp; sanctions check</p>
                <p>{threatHits.length} threat flag{threatHits.length === 1 ? '' : 's'} found. Do not send funds to this address until you understand why below.</p>
              </div>
              <ul className={styles.walletFlags}>
                {threatHits.map((f) => (
                  <li key={f.key} className={styles.walletFlag}>
                    <h3>{f.label}</h3>
                    <p><b>Why it’s flagged:</b> {f.why}</p>
                    <p><b>How to secure your funds:</b> {f.how}</p>
                  </li>
                ))}
              </ul>
            </>
          )}

          {APPROVALS_ENABLED && checkedFamily !== 'evm' && (
            <p className={styles.walletCaveat}>Approval-spender check isn’t available for this chain — it only covers EVM/ERC-20 wallets.</p>
          )}

          {APPROVALS_ENABLED && checkedFamily === 'evm' && approvalSummary && (
            <>
              <div className={`${styles.walletVerdict} ${styles[approvalSummary.flaggedCount > 0 ? 'rHi' : approvalSummary.unlimitedCount > 0 ? 'rMid' : 'rOk']}`}>
                <p className={styles.walletSectionLabel}>Approval spenders check</p>
                <p><b>{approvalHeadline(approvalSummary)}</b></p>
                <p>{approvalDetail(approvalSummary)}</p>
              </div>
              {(() => {
                const flagged = approvalSummary.findings.filter((f) => f.level === 'flagged');
                const rest = approvalSummary.findings.filter((f) => f.level !== 'flagged');
                const visibleRest = showAllApprovals ? rest : rest.slice(0, 3);
                const hiddenCount = rest.length - visibleRest.length;
                const renderFinding = (f: ApprovalFinding, i: number) => (
                  <li key={i} className={styles.walletFlag}>
                    <h3>{f.tokenSymbol} → {f.spenderName || shortAddr(f.spender)}</h3>
                    <p><b>Approved amount:</b> {f.amountLabel}</p>
                    {f.flags.map((fl) => (
                      <p key={fl.key}><b>Why it’s flagged:</b> {fl.why}</p>
                    ))}
                    {f.level === 'unlimited' && f.flags.length === 0 && (
                      <p className={styles.walletCaveat}>Unlimited approval — consider revoking or reducing this allowance even though the spender itself isn’t flagged.</p>
                    )}
                  </li>
                );
                return (
                  <>
                    {flagged.length > 0 && <ul className={styles.walletFlags}>{flagged.map(renderFinding)}</ul>}
                    {visibleRest.length > 0 && <ul className={styles.walletFlags}>{visibleRest.map(renderFinding)}</ul>}
                    {hiddenCount > 0 && (
                      <button type="button" onClick={() => setShowAllApprovals(true)} className={styles.teamsMsg} style={{ cursor: 'pointer', textDecoration: 'underline', alignSelf: 'flex-start' }}>
                        Show {hiddenCount} more approval{hiddenCount === 1 ? '' : 's'}
                      </button>
                    )}
                    {showAllApprovals && rest.length > 3 && (
                      <button type="button" onClick={() => setShowAllApprovals(false)} className={styles.teamsMsg} style={{ cursor: 'pointer', textDecoration: 'underline', alignSelf: 'flex-start' }}>
                        Show less
                      </button>
                    )}
                  </>
                );
              })()}
            </>
          )}

          {APPROVALS_ENABLED && checkedFamily === 'evm' && !approvalSummary && approvalError && (
            <p className={styles.walletCaveat}>{approvalError}</p>
          )}
        </div>
      )}
    </div>
  );
}
