'use client';

import { EXPERTS, stance } from '@/lib/content';

export default function Experts() {
  const open = (i: number) => {
    const card = document.getElementById('xp' + i);
    if (!card) return;
    card.classList.add('in');
    const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    card.scrollIntoView({ behavior: rm ? 'auto' : 'smooth', block: 'center' });
    /* Toggled directly so React never re-renders the card and drops the .in class added by Reveal. */
    card.classList.add('flash');
    window.setTimeout(() => card.classList.remove('flash'), 1800);
  };

  return (
    <section className="band" id="experts" style={{ background: 'var(--mist)' }}><div className="wrap">
      <span className="kicker rv"><i />Expert views</span>
      <h2 className="rv d1" style={{ marginTop: 16, maxWidth: '16ch' }}>Experts agree on one thing: start preparing now.</h2>
      <p className="lead rv d2">They disagree on when. Tap a face to read what each one said.</p>
      <div className="spec" id="spec" role="group" aria-label="Where each expert sits, from urgent to plenty of time">
        <div className="ln" />
        {EXPERTS.map((x, i) => (
          <button key={x.ini} type="button" onClick={() => open(i)}
            className={`av ${i % 2 ? 'dn' : 'up'}${x.inst ? ' inst' : ''}`}
            style={{ ['--x' as string]: `${x.pos}%`, ['--y' as string]: i % 2 ? 1 : -1, ['--i' as string]: i }}
            aria-label={`${x.n}: ${stance(x.pos)[1]}`}>
            {x.ini}<em>{x.n}</em>
          </button>
        ))}
      </div>
      <div className="ends"><span>← Urgent: act now</span><span>Plenty of time, still prepare →</span></div>
      <div className="xgrid">
        {EXPERTS.map((x, i) => {
          const [k, label] = stance(x.pos);
          return (
            <article key={x.ini} id={'xp' + i} className={`xcard rv${i === 0 ? ' big' : ''}`}>
              <div className="xh"><span className={`xav${x.inst ? ' inst' : ''}`} aria-hidden="true">{x.ini}</span><div><b>{x.n}</b><span>{x.r}</span></div></div>
              <span className={`stance s${k}`}>{label}</span>
              {x.q && <blockquote>“{x.q}”</blockquote>}
              <p>{x.t}</p>
              <a className="xsrc" href={x.u} target="_blank" rel="noopener noreferrer">{x.src} · {x.d} ↗</a>
            </article>
          );
        })}
      </div>
      <p className="soft sm" style={{ marginTop: 20 }}>Where each person sits on the line is our reading of the linked source, not their own rating. Summaries are in our words.</p>
    </div></section>
  );
}
