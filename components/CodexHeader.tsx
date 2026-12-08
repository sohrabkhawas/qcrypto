'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import BlockQ from './BlockQ';
import styles from './Codex.module.css';

const LINKS = [
  { href: '/', label: 'Home' },
  { href: '/how-it-works', label: 'How it works' },
  { href: '/news', label: 'Intel' },
  { href: '/experts', label: 'Expert views' },
  { href: '/soon/check', label: 'Wallet check' },
  { href: '/privacy', label: 'Privacy policy' }
];

export default function CodexHeader() {
  const active = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <>
      <header className={styles.header}>
        <div className={`${styles.wrap} ${styles.hd}`}>
          <Link className={styles.brand} href="/"><BlockQ size={26} /><span className={styles.brandText}>qrypto</span></Link>
          <div className={styles.right}>
            <Link className={styles.wallet} href="/soon/check">Wallet check</Link>
            <Link className={styles.cta} href="/#join"><b>JOIN THE WAITLIST</b><i>&rarr;</i></Link>
            <button className={styles.menu} aria-label="Open menu" onClick={() => setOpen(true)}>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor"><rect width="5" height="5" /><rect x="9" width="5" height="5" /><rect y="9" width="5" height="5" /><rect x="9" y="9" width="5" height="5" /></svg>
            </button>
          </div>
        </div>
      </header>
      <nav className={`${styles.sheetNav} ${open ? styles.sheetNavOn : ''}`} aria-label="Menu">
        <button className={`${styles.menu} ${styles.navClose}`} aria-label="Close menu" onClick={() => setOpen(false)}>&#10005;</button>
        <ol className={styles.navList}>
          {LINKS.map((l) => (
            <li key={l.href}>
              <Link href={l.href} onClick={() => setOpen(false)} className={active === l.href ? styles.on : undefined} aria-current={active === l.href ? 'page' : undefined}>{l.label}<span>&#8599;</span></Link>
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}
