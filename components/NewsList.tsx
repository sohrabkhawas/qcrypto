'use client';

import { useMemo, useState } from 'react';
import { NEWS, NEWS_CATS, type NewsCat } from '@/lib/content';
import { CHAIN_NAME } from '@/lib/icons';
import ChainIcon from './ChainIcon';

export default function NewsList() {
  const [cat, setCat] = useState<'All' | NewsCat>('All');
  const [q, setQ] = useState('');
  const query = q.trim().toLowerCase();
  const list = useMemo(
    () => NEWS.filter((n) => (cat === 'All' || n.cat === cat) && (!query || `${n.t} ${n.s} ${n.src}`.toLowerCase().includes(query))),
    [cat, query]
  );

  return (
    <>
      <div className="nctl">
        <div className="chips" role="group" aria-label="Filter by type">
          {NEWS_CATS.map((c) => (
            <button key={c} type="button" className="chip" aria-pressed={c === cat} onClick={() => setCat(c)}>
              {c}<span>{c === 'All' ? NEWS.length : NEWS.filter((n) => n.cat === c).length}</span>
            </button>
          ))}
        </div>
        <label>
          <span style={{ position: 'absolute', left: -9999 }}>Search news</span>
          <input className="nsearch" type="search" placeholder="Search news" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
      </div>
      <div className="nall" key={cat + query}>
        {list.length === 0 && <p className="soft">No stories match. Try another word.</p>}
        {list.map((n, i) => {
          const top = i === 0 && cat === 'All' && !query;
          return (
            <a key={n.u} className={`ncard${top ? ' top' : ''}`} style={{ ['--i' as string]: i }} href={n.u} target="_blank" rel="noopener noreferrer">
              {top && n.big && <span className="nf-big" aria-hidden="true">{n.big}</span>}
              <span className="nmeta"><span className="cat" data-c={n.cat}>{n.cat}</span>{n.date}</span>
              <h3>{n.t}</h3>
              <p>{n.s}</p>
              <span className="nfoot">
                <span>{n.src} ↗</span>
                {n.ch.length > 0 && <span className="chs">{n.ch.map((k) => <i key={k} className="ci" title={CHAIN_NAME[k]}><ChainIcon k={k} /></i>)}</span>}
              </span>
            </a>
          );
        })}
      </div>
    </>
  );
}
