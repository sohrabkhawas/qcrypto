import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Privacy' };

export default function Privacy() {
  return (
    <div className="band page"><div className="wrap" style={{ maxWidth: 760 }}>
      <span className="kicker"><i />Privacy</span>
      <h2 style={{ marginTop: 16 }}>Privacy on this page.</h2>
      <div className="soft" style={{ marginTop: 24, display: 'grid', gap: 14, fontSize: 17 }}>
        <p>This is a pre-launch preview. It does not collect personal data.</p>
        <p>We never ask for private keys, seed phrases or passwords, on this page or in the future product.</p>
        <p>The full privacy policy will be published before qrypto opens.</p>
      </div>
    </div></div>
  );
}
