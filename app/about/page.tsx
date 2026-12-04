import type { Metadata } from 'next';
import { CHAINS } from '@/lib/icons';
import ChainIcon from '@/components/ChainIcon';

export const metadata: Metadata = { title: 'About', description: 'qrypto makes an invisible risk easy to see.' };

export default function About() {
  return (
    <div className="band page"><div className="wrap">
      <span className="kicker"><i />About</span>
      <h2 style={{ marginTop: 16, maxWidth: '16ch' }}>We make an invisible risk easy to see.</h2>
      <p className="lead">qrypto exists so anyone who holds crypto, from one wallet to an exchange, can understand their quantum risk and act on it calmly.</p>
      <div className="grid2" style={{ marginTop: 36 }}>
        <div className="card"><h3>We never hold your keys</h3><p>We only look at public wallet addresses. We will never ask for a private key, seed phrase or password.</p></div>
        <div className="card"><h3>Plain words, always</h3><p>Every screen is written for people with no technical background. Experts can switch to exact terms.</p></div>
        <div className="card"><h3>Calm, not fear</h3><p>There is no immediate danger today. We help you start early, without hype.</p></div>
        <div className="card"><h3>Every chain</h3><p>Bitcoin, Ethereum, Solana and more. Each blockchain shows its locks differently, and we cover them all.</p>
          <div className="chainrow">{CHAINS.map((c) => <i key={c.key} title={c.name}><ChainIcon k={c.key} /></i>)}</div>
        </div>
      </div>
      <p className="soft sm" style={{ marginTop: 28 }}>Contact: hello@qrypto.network</p>
    </div></div>
  );
}
