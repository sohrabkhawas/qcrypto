'use client';

import { useMemo, useState } from 'react';
import { NEWS, NEWS_CATS, type NewsCat } from '@/lib/codexContent';
import styles from './Codex.module.css';

const fmt = (iso: string) => {
  const [y, m, d] = iso.split('-');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${+d} ${months[+m - 1]} ${y}`;
};

export default function NewsTimeline() {
  const [cat, setCat] = useState<'All' | NewsCat>('All');
  const items = useMemo(() => NEWS.filter((n) => cat === 'All' || n.cat === cat), [cat]);

  return (
    <>
      <div className={styles.filters} role="group" aria-label="Filter news">
        {NEWS_CATS.map((c) => (
          <button key={c} type="button" aria-pressed={c === cat} onClick={() => setCat(c)}>{c}</button>
        ))}
      </div>
      <ol className={styles.tl}>
        {items.map((n) => (
          <li key={n.title}>
            <time dateTime={n.date}>{fmt(n.date)}</time>
            <div className={styles.it}>
              <span className={`${styles.tag} ${n.cat === 'AI' ? '' : styles.gold}`}>{n.cat.toUpperCase()}</span>
              <h3>{n.title}</h3>
              <p>{n.body}</p>
              <a className={styles.src} href={n.url} target="_blank" rel="noopener noreferrer">Source: {n.src} &#8599;</a>
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}
