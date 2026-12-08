'use client';

import { useEffect, useMemo, useState } from 'react';
import { NEWS, NEWS_CATS, EXPERT_VIEWS, EXPERT_VIEW_KINDS, type NewsCat, type ViewKind } from '@/lib/codexContent';
import styles from './Codex.module.css';

type Tab = 'All' | 'News' | 'Expert views';
const TABS: Tab[] = ['All', 'News', 'Expert views'];
const TAB_SLUG: Record<Tab, string> = { All: 'all', News: 'news', 'Expert views': 'expert' };
const SLUG_TAB: Record<string, Tab> = { all: 'All', news: 'News', expert: 'Expert views' };

const fmtNewsDate = (iso: string) => {
  const [y, m, d] = iso.split('-');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${+d} ${months[+m - 1]} ${y}`;
};

/* Expert dates are loose strings ("3 Dec 2026", "Dec 2026", "Feb 2026"). Parsed only to sort
   the merged feed by recency; the original string is still what's shown. */
const MONTH: Record<string, string> = { Jan: '01', Feb: '02', Mar: '03', Apr: '04', May: '05', Jun: '06', Jul: '07', Aug: '08', Sep: '09', Oct: '10', Nov: '11', Dec: '12' };
function parseExpertDate(d: string): string {
  const parts = d.split(' ');
  if (parts.length === 3) return `${parts[2]}-${MONTH[parts[1]]}-${parts[0].padStart(2, '0')}`;
  return `${parts[1]}-${MONTH[parts[0]]}-15`;
}

export default function IntelFeed() {
  const [tab, setTab] = useState<Tab>('All');
  const [newsCat, setNewsCat] = useState<'All' | NewsCat>('All');
  const [viewKind, setViewKind] = useState<'All' | ViewKind>('All');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const q = new URLSearchParams(window.location.search).get('tab');
    if (q && SLUG_TAB[q]) setTab(SLUG_TAB[q]);
  }, []);

  const items = useMemo(() => {
    const news = tab !== 'Expert views'
      ? NEWS.filter((n) => newsCat === 'All' || n.cat === newsCat).map((n) => ({ kind: 'news' as const, sort: n.date, ...n }))
      : [];
    const experts = tab !== 'News'
      ? EXPERT_VIEWS.filter((e) => viewKind === 'All' || e.view === viewKind).map((e) => ({ kind: 'expert' as const, sort: parseExpertDate(e.date), ...e }))
      : [];
    return [...news, ...experts].sort((a, b) => (a.sort < b.sort ? 1 : a.sort > b.sort ? -1 : 0));
  }, [tab, newsCat, viewKind]);

  return (
    <>
      <div className={styles.filters} role="tablist" aria-label="Show">
        {TABS.map((t) => (
          <button key={t} type="button" role="tab" aria-selected={t === tab} aria-pressed={t === tab} onClick={() => setTab(t)} data-tab={TAB_SLUG[t]}>{t}</button>
        ))}
      </div>
      {tab !== 'Expert views' && (
        <div className={styles.filters} role="group" aria-label="Filter by topic">
          {NEWS_CATS.map((c) => (
            <button key={c} type="button" aria-pressed={c === newsCat} onClick={() => setNewsCat(c)}>{c}</button>
          ))}
        </div>
      )}
      {tab === 'Expert views' && (
        <div className={styles.filters} role="group" aria-label="Filter views">
          {EXPERT_VIEW_KINDS.map((v) => (
            <button key={v} type="button" aria-pressed={v === viewKind} onClick={() => setViewKind(v)}>{v}</button>
          ))}
        </div>
      )}
      <ol className={styles.tl}>
        {items.map((it) => it.kind === 'news' ? (
          <li key={`n-${it.title}`}>
            <time dateTime={it.date}>{fmtNewsDate(it.date)}</time>
            <div className={styles.it}>
              <span className={`${styles.tag} ${it.cat === 'AI' ? '' : styles.gold}`}>NEWS &middot; {it.cat.toUpperCase()}</span>
              <h3>{it.title}</h3>
              <p>{it.body}</p>
              <a className={styles.src} href={it.url} target="_blank" rel="noopener noreferrer">Source: {it.src} &#8599;</a>
            </div>
          </li>
        ) : (
          <li key={`e-${it.name}-${it.date}`}>
            <time>{it.date}</time>
            <div className={styles.it}>
              <span className={`${styles.tag} ${it.view === 'Act now' ? '' : styles.gold}`}>EXPERT VIEW &middot; {it.view.toUpperCase()}</span>
              {it.quote && <blockquote className={styles.feedQuote}>&ldquo;{it.quote}&rdquo;</blockquote>}
              <h3>{it.name}</h3>
              <p className={styles.feedRole}>{it.role}</p>
              <p>{it.para}</p>
              <a className={styles.src} href={it.url} target="_blank" rel="noopener noreferrer">{it.src} &#8599;</a>
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}
