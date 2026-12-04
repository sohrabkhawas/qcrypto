import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="band" style={{ paddingTop: 56, paddingBottom: 56 }}>
      <div className="wrap cols">
        <div>
          <Link className="logo" href="/" style={{ fontSize: 20 }}>qrypto</Link>
          <p className="soft" style={{ marginTop: 8 }}>Keep your crypto safe from tomorrow’s computers.</p>
          <p className="soft sm" style={{ marginTop: 6 }}>hello@qrypto.network</p>
        </div>
        <div><b>Explore</b><Link href="/how-it-works">How it works</Link><Link href="/news">News</Link><Link href="/about">About</Link><Link href="/#join">Early access</Link></div>
        <div><b>Coming soon</b><Link href="/soon/check">Wallet check</Link><Link href="/soon/warning">Early warning</Link><Link href="/soon/protect">Auto-protect</Link><Link href="/soon/scores">Chain scores</Link></div>
        <div><b>Legal</b><Link href="/privacy">Privacy</Link><span className="soft sm" style={{ display: 'block', marginTop: 6 }}>Not financial advice.</span></div>
      </div>
    </footer>
  );
}
