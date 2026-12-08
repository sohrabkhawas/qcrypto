import Link from 'next/link';
import BlockQ from './BlockQ';
import CompassRose from './CompassRose';
import styles from './Codex.module.css';

export default function CodexFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.wrap}>
        <div className={styles.orn} aria-hidden="true"><CompassRose /></div>
        <div className={styles.ft}>
          <div>
            <Link className={styles.brand} href="/" style={{ display: 'flex', color: '#fff', fontSize: 20 }}><BlockQ size={24} />qrypto</Link>
            <p>Quantum risk, made visible. Check your wallets, hear about attacks first and move to safety before Q-Day.</p>
          </div>
          <div>
            <h4>PRODUCT</h4>
            <Link href="/how-it-works">How it works</Link>
            <Link href="/how-it-works#tools">The four tools</Link>
            <Link href="/how-it-works#for-teams">For funds and exchanges</Link>
            <Link href="/#join">Waitlist</Link>
            <Link href="/">The film</Link>
          </div>
          <div>
            <h4>READING ROOM</h4>
            <Link href="/intel">Intel</Link>
          </div>
          <div>
            <h4>LEGAL</h4>
            <Link href="/privacy">Privacy policy</Link>
          </div>
        </div>
        <div className={styles.fine}>
          <span>qrypto.network</span>
          <span>Illustrations are AI-generated artwork from the qrypto film. Token symbols belong to their projects.</span>
        </div>
      </div>
    </footer>
  );
}
