'use client';

import { useMemo, useState } from 'react';
import { EXPERT_VIEWS, EXPERT_VIEW_KINDS, type ViewKind } from '@/lib/codexContent';
import styles from './Codex.module.css';

export default function ExpertGrid() {
  const [view, setView] = useState<'All' | ViewKind>('All');
  const items = useMemo(() => EXPERT_VIEWS.filter((e) => view === 'All' || e.view === view), [view]);

  return (
    <>
      <div className={styles.filters} role="group" aria-label="Filter views">
        {EXPERT_VIEW_KINDS.map((v) => (
          <button key={v} type="button" aria-pressed={v === view} onClick={() => setView(v)}>{v}</button>
        ))}
      </div>
      <div className={styles.qs}>
        {items.map((e) => (
          <article className={styles.q} key={e.name}>
            <span className={`${styles.tag} ${e.view === 'Act now' ? '' : styles.gold}`} style={{ alignSelf: 'flex-start' }}>{e.view.toUpperCase()}</span>
            {e.quote && <blockquote>&ldquo;{e.quote}&rdquo;</blockquote>}
            <p className={styles.para}>{e.para}</p>
            <div className={styles.who}>
              <div><b>{e.name}</b><span>{e.role} &middot; {e.date}</span></div>
              <a className={styles.src} href={e.url} target="_blank" rel="noopener noreferrer">{e.src} &#8599;</a>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
