'use client';

import { useEffect, useState } from 'react';
import { CHAINS, APPROVAL_CHAINS, getChain, getChainByGoPlusId, describeChainMismatch, isPlausibleAddress } from '@/lib/chains';
import { CHAIN_OPTIONS, evaluateFlags, type AddressSecurityResult, type RiskFlag } from '@/lib/walletRisk';
import { remediationFor, type QuantumLevel, type QuantumResult } from '@/lib/quantum';
import { lookupKnownAddress } from '@/lib/knownAddresses';
import { summarizeApproval, type ApprovalLevel, type ApprovalVerdict } from '@/lib/approvalRisk';
import type { ApprovalSecurityResult } from '@/lib/approvalSecurity';
import styles from './Codex.module.css';

type Mode = 'scan' | 'pay' | 'approval';
type Status = 'idle' | 'loading' | 'done' | 'error';

const QUANTUM_CLASS: Record<QuantumLevel, string> = {
  high: 'rHi',
  'at-risk': 'rHi',
  watch: 'rMid',
  'exposed-empty': 'rMid',
  'needs-checking': 'rMid',
  safe: 'rOk',
  unsupported: 'rMid'
};

const APPROVAL_CLASS: Record<ApprovalLevel, string> = {
  high: 'rHi',
  mid: 'rMid',
  ok: 'rOk',
  info: 'rNote'
};

const LOADING_MESSAGES: Record<Mode, string[]> = {
  scan: ['Reading on-chain history…', 'Checking exposure to quantum attacks…', 'Cross-referencing AI-accelerated threat intel…', 'Checking the global threat index…'],
  pay: ['Checking the global threat index…', 'Cross-referencing known scams and sanctions…', 'Checking sanctions lists…'],
  approval: ['Reading the contract…', 'Checking GoPlus’s approval security index…', 'Looking for known exploit patterns…']
};

function LoadingMessages({ mode }: { mode: Mode }) {
  const messages = LOADING_MESSAGES[mode];
  const [i, setI] = useState(0);
  useEffect(() => {
    setI(0);
    const id = setInterval(() => setI((n) => (n + 1) % messages.length), 1600);
    return () => clearInterval(id);
  }, [mode, messages.length]);
  return (
    <div className={styles.loader} role="status" aria-live="polite">
      <span className={styles.loaderRing} aria-hidden="true" />
      <span className={styles.loaderMsg}>{messages[i]}</span>
    </div>
  );
}

export function SourceNote() {
  return (
    <span className={styles.sourceNote}>
      <button type="button" className={styles.sourceIcon} aria-label="Data sources">i</button>
      <span className={styles.sourceTip} role="note">
        Threat flags are sourced from GoPlus Security; exposure data comes from public block explorers (mempool.space, litecoinspace.org, TronGrid, Solana and public EVM RPC nodes).
      </span>
    </span>
  );
}

export default function WalletCheck() {
  const [mode, setMode] = useState<Mode>('scan');
  const [address, setAddress] = useState('');
  const [chainId, setChainId] = useState('btc');
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');
  const [threatHits, setThreatHits] = useState<RiskFlag[]>([]);
  const [threatSupported, setThreatSupported] = useState(true);
  const [quantum, setQuantum] = useState<QuantumResult | null>(null);
  const [approval, setApproval] = useState<ApprovalVerdict | null>(null);
  const [checked, setChecked] = useState('');
  const [consent, setConsent] = useState(false);

  const chains = mode === 'scan' ? CHAINS : mode === 'pay' ? CHAIN_OPTIONS : APPROVAL_CHAINS;

  const switchMode = (m: Mode) => {
    setMode(m);
    setStatus('idle');
    setError('');
    setChainId(m === 'scan' ? 'btc' : '1');
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const a = address.trim();
    if (!a) { setStatus('error'); setError('Paste a wallet address first.'); return; }
    if (mode === 'scan' && !consent) { setStatus('error'); setError('Please confirm the checkbox below to run this scan.'); return; }
    if (mode === 'approval' && !isPlausibleAddress(a, 'evm')) { setStatus('error'); setError('That doesn’t look like an EVM contract address.'); return; }

    if (mode !== 'approval') {
      const selectedChain = mode === 'scan' ? getChain(chainId) : getChainByGoPlusId(chainId);
      const mismatch = selectedChain ? describeChainMismatch(a, selectedChain) : null;
      if (mismatch) { setStatus('error'); setError(mismatch); return; }
    }

    setStatus('loading');
    setError('');
    try {
      if (mode === 'approval') {
        const res = await fetch(`/api/approval-check?address=${encodeURIComponent(a)}&chain_id=${encodeURIComponent(chainId)}`);
        const data = await res.json();
        if (!res.ok) { setStatus('error'); setError(data.error || 'That check failed. Please try again.'); return; }
        setApproval(summarizeApproval(data.result as ApprovalSecurityResult));
        setQuantum(null);
        setThreatHits([]);
        setThreatSupported(true);
      } else if (mode === 'pay') {
        const res = await fetch(`/api/wallet-check?address=${encodeURIComponent(a)}&chain_id=${encodeURIComponent(chainId)}`);
        const data = await res.json();
        if (!res.ok) { setStatus('error'); setError(data.error || 'That check failed. Please try again.'); return; }
        setThreatHits(evaluateFlags(data.result as AddressSecurityResult));
        setThreatSupported(true);
        setQuantum(null);
        setApproval(null);
      } else if (mode === 'scan') {
        const res = await fetch(`/api/wallet-scan?address=${encodeURIComponent(a)}&chain=${encodeURIComponent(chainId)}`);
        const data = await res.json();
        if (!res.ok) { setStatus('error'); setError(data.error || 'That scan failed. Please try again.'); return; }
        setQuantum(data.quantum as QuantumResult);
        setThreatSupported(!!data.threat.supported);
        setThreatHits(data.threat.result ? evaluateFlags(data.threat.result as AddressSecurityResult) : []);
        setApproval(null);
      }
      setChecked(a);
      setStatus('done');
    } catch {
      setStatus('error');
      setError('Could not reach the check right now. Please try again shortly.');
    }
  };

  return (
    <div>
      <div className={styles.filters} role="tablist" aria-label="Check mode" style={{ marginBottom: 18 }}>
        <button type="button" role="tab" aria-selected={mode === 'scan'} aria-pressed={mode === 'scan'} onClick={() => switchMode('scan')}>Scan my wallet</button>
        <button type="button" role="tab" aria-selected={mode === 'pay'} aria-pressed={mode === 'pay'} onClick={() => switchMode('pay')}>Check a payment address</button>
        <button type="button" role="tab" aria-selected={mode === 'approval'} aria-pressed={mode === 'approval'} onClick={() => switchMode('approval')}>Check a contract before approving</button>
      </div>

      <form className={styles.teamsForm} onSubmit={onSubmit}>
        <p>{mode === 'scan' ? 'Scan an address you hold' : mode === 'pay' ? 'Check an address you’re paying' : 'Check a contract before you approve it'}</p>
        <label htmlFor="wc-address">{mode === 'approval' ? 'Contract address' : 'Wallet address'}
          <input
            id="wc-address"
            name="address"
            type="text"
            placeholder={mode === 'scan' ? 'Any address: BTC, ETH, SOL, TRX…' : mode === 'pay' ? '0x… or a Tron / Solana address' : '0x… the spender/contract address'}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            spellCheck={false}
            autoComplete="off"
          />
        </label>
        <label htmlFor="wc-chain">Chain
          <select id="wc-chain" name="chain" value={chainId} onChange={(e) => setChainId(e.target.value)}>
            {chains.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
        </label>
        {mode === 'scan' && (
          <label style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10, fontSize: 13 }}>
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} style={{ width: 18, height: 18, flex: 'none', accentColor: 'var(--cx-gold)', cursor: 'pointer', marginTop: 1 }} />
            <span>I understand this sends the address to public blockchain explorers and a threat-intelligence lookup to check it.</span>
          </label>
        )}
        <button type="submit" disabled={status === 'loading'}>{status === 'loading' ? 'Checking…' : mode === 'scan' ? 'Scan address' : mode === 'approval' ? 'Check contract' : 'Check address'}</button>
        {status === 'loading' && <LoadingMessages mode={mode} />}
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

          {mode === 'approval' && approval && (
            <>
              <div className={`${styles.walletVerdict} ${styles[APPROVAL_CLASS[approval.level]]}`}>
                <p className={styles.walletSectionLabel}>Approval security check</p>
                <p><b>{approval.headline}</b></p>
                <p>{approval.detail}</p>
                {approval.notes.map((n, i) => <p key={i} className={styles.walletCaveat}>{n}</p>)}
              </div>
              {approval.flags.length > 0 && (
                <ul className={styles.walletFlags}>
                  {approval.flags.map((f) => (
                    <li key={f.key} className={styles.walletFlag}>
                      <h3>{f.label}</h3>
                      <p><b>Why it’s flagged:</b> {f.why}</p>
                      <p><b>How to secure your funds:</b> {f.how}</p>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}

          {mode === 'scan' && quantum && (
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

          {mode !== 'approval' && !threatSupported && mode === 'scan' && (
            <p className={styles.walletCaveat}>Threat-list check isn’t available for this chain yet — this result is quantum exposure only.</p>
          )}

          {mode !== 'approval' && threatSupported && threatHits.length === 0 && (
            <div className={`${styles.walletVerdict} ${styles.rOk}`}>
              <p className={styles.walletSectionLabel}>Scam &amp; sanctions check</p>
              <p>No threat flags found{mode === 'scan' ? ' for this address' : ''}. Nothing on record ties it to scams, theft, laundering or sanctions.</p>
              <p className={styles.walletCaveat}>This is a separate check from quantum exposure above — it only looks at known scam, theft and sanctions lists, not whether the key itself is exposed. Not a guarantee of safety, and always verify large or unfamiliar payments through a second channel.</p>
            </div>
          )}

          {mode !== 'approval' && threatHits.length > 0 && (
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
        </div>
      )}
    </div>
  );
}
