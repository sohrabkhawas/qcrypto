'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import BlockQ from './BlockQ';

const LINKS = [
  { href: '/', label: 'Home' },
  { href: '/how-it-works', label: 'How it works' },
  { href: '/news', label: 'News' },
  { href: '/about', label: 'About' }
];

export default function Nav() {
  const path = usePathname();
  const home = path === '/';
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  return (
    <nav className={`top${!home || scrolled ? ' solid' : ''}`} aria-label="Main">
      <div className="wrap">
        <Link className="logo" href="/" aria-label="qrypto home"><BlockQ />qrypto</Link>
        <div className="links">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={path === l.href ? 'on' : undefined} aria-current={path === l.href ? 'page' : undefined}>{l.label}</Link>
          ))}
        </div>
        <Link className="btn pri" href="/#join" style={{ minHeight: 40 }}>Join early access</Link>
      </div>
    </nav>
  );
}
