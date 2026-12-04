'use client';

import { useEffect, useRef } from 'react';
import { ART, TAG_COLOR, THREATS } from '@/lib/content';

/* Pinned section: vertical scrolling drives a sideways track of threat cards. Stacks on narrow screens. */
export default function Threats() {
  const secRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLElement>(null);
  const lblRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const th = secRef.current, tt = trackRef.current, bar = barRef.current, lbl = lblRef.current;
    if (!th || !tt || !bar || !lbl) return;
    const wide = () => window.innerWidth > 980;
    const items = () => tt.querySelectorAll<HTMLElement>('.tcard,.era');
    const update = () => {
      if (!wide()) return;
      const r = th.getBoundingClientRect(), total = th.offsetHeight - window.innerHeight;
      const p = Math.min(1, Math.max(0, -r.top / total));
      tt.style.transform = `translate3d(${(-(tt.scrollWidth - window.innerWidth) * p).toFixed(1)}px,0,0)`;
      bar.style.setProperty('--p', p.toFixed(4));
      let era = 0;
      items().forEach((el) => { const b = el.getBoundingClientRect(); el.classList.toggle('on', b.left < window.innerWidth * 0.82 && b.right > 0); });
      tt.querySelectorAll('.era').forEach((e, i) => { if (e.getBoundingClientRect().left < window.innerWidth * 0.55) era = i; });
      lbl.querySelectorAll('span').forEach((s, i) => s.classList.toggle('on', i === era));
    };
    const size = () => {
      if (!wide()) { th.style.height = ''; tt.style.transform = ''; items().forEach((c) => c.classList.add('on')); return; }
      th.style.height = Math.round(tt.scrollWidth - window.innerWidth + window.innerHeight * 1.2) + 'px';
      update();
    };
    size();
    document.fonts?.ready.then(size);
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', size);
    return () => { window.removeEventListener('scroll', update); window.removeEventListener('resize', size); };
  }, []);

  return (
    <section className="threats" id="threats" ref={secRef} aria-label="How AI and quantum could put crypto at risk">
      <div className="pin">
        <div className="thead">
          <div>
            <span className="kicker" style={{ color: 'var(--co2)' }}><i style={{ background: 'var(--co2)' }} />The threat timeline</span>
            <h2 style={{ marginTop: 14 }}>How AI and quantum could put crypto at risk.</h2>
          </div>
          <div className="tlegend">
            {(Object.keys(TAG_COLOR) as (keyof typeof TAG_COLOR)[]).map((t) => <span key={t} className="tag" style={{ ['--c' as string]: TAG_COLOR[t] }}>{t}</span>)}
          </div>
        </div>
        <div className="ttrack" ref={trackRef}>
          {THREATS.map((t, i) => 'era' in t ? (
            <div className="era" aria-hidden="true" key={i}><b>{t.era}</b><span>{t.sub}</span></div>
          ) : (
            <article className="tcard" key={i} style={{ ['--c' as string]: TAG_COLOR[t.tag] }}>
              <span className="tag" style={{ ['--c' as string]: TAG_COLOR[t.tag] }}>{t.tag}</span>
              <div className="tart" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ART[t.art]() }} />
              <h3>{t.h}</h3>
              <p>{t.p}</p>
              <div className="tp"><b>What protects you</b>{t.w}</div>
            </article>
          ))}
        </div>
        <div className="tprog" aria-hidden="true">
          <div className="bar"><i ref={barRef} /></div>
          <div className="lbl" ref={lblRef}><span className="on">Already happening</span><span>The next few years</span><span>Later</span></div>
        </div>
      </div>
    </section>
  );
}
