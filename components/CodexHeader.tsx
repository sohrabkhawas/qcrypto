'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import BlockQ from './BlockQ';
import styles from './Codex.module.css';

const LINKS = [
  { href: '/how-it-works', label: 'How it works' },
  { href: '/news', label: 'News' },
  { href: '/experts', label: 'Expert views' },
  { href: '/privacy', label: 'Privacy' }
];

export default function CodexHeader() {
  const active = usePathname();
  return (
    <header className={styles.header}>
      <div className={`${styles.wrap} ${styles.hd}`}>
        <Link className={styles.brand} href="/"><BlockQ size={26} />qrypto</Link>
        <nav className={styles.main} aria-label="Pages">
          <Link href="/">Home</Link>
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={active === l.href ? styles.on : undefined} aria-current={active === l.href ? 'page' : undefined}>{l.label}</Link>
          ))}
        </nav>
        <Link className={styles.cta} href="/#join"><b>JOIN THE WAITLIST</b><i>&rarr;</i></Link>
      </div>
    </header>
  );
}
