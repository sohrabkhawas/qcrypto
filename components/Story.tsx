'use client';

import { memo, useEffect, useRef, useState } from 'react';
import { SCENE_SVG } from '@/lib/scene';

const CAPS = [
  { h: 'Every wallet has a lock.', hl: 'lock.', p: 'Your money sits behind a lock that only your private key opens. Today, only a scrambled version of that lock is on the blockchain.' },
  { h: 'Sending money shows it.', hl: 'shows', p: 'The moment you send from a wallet, its real lock becomes visible to everyone. On some blockchains, like Solana, it is visible from day one.' },
  { h: 'Tomorrow’s computers could pick it.', hl: 'pick', p: 'A powerful future quantum computer could study a visible lock and work out the key. Not today, but moving money safely takes time.' },
  { h: 'qrypto moves you first.', hl: 'first.', p: 'We spot the wallets with visible locks and help you move the money to a fresh wallet with a hidden lock. Calmly, and before it matters.' }
];
const HEX = '0123456789abcdef';

/* Never re-renders, so React does not reset the parts the scroll handler animates. */
const Scene = memo(function Scene() {
  return <svg className="scene" id="scene" viewBox="0 0 600 460" role="img" aria-label="A wallet's lock is hidden, becomes visible after a payment, is scanned by a quantum computer, and the money moves to a new wallet" dangerouslySetInnerHTML={{ __html: SCENE_SVG }} />;
});

/* A pinned, scroll-driven story of one wallet's lock, in four stages. */
export default function Story() {
  const secRef = useRef<HTMLElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const barsRef = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const st = secRef.current, sc = sceneRef.current, bars = barsRef.current;
    if (!st || !sc || !bars) return;
    const E = (id: string) => sc.querySelector<SVGElement>('#' + id)!;
    const bs = [...bars.querySelectorAll<HTMLElement>('b')];
    let last = -1;
    const run = () => {
      const r = st.getBoundingClientRect(), total = st.offsetHeight - window.innerHeight;
      const p = Math.min(1, Math.max(0, -r.top / total)), s = Math.min(3, Math.floor(p * 4)), local = p * 4 - s;
      bs.forEach((b, i) => b.style.setProperty('--f', String(i < s ? 1 : i === s ? local : 0)));
      if (s !== last) { last = s; setStage(s); }
      E('lock').setAttribute('opacity', s >= 1 && s < 3 ? '1' : '0');
      E('hash').setAttribute('opacity', s === 0 ? '1' : '0');
      E('pay').setAttribute('opacity', s === 1 ? '1' : '0');
      E('pay').setAttribute('transform', `translate(${s === 1 ? local * 60 : 0} ${s === 1 ? -local * 40 : 0})`);
      E('bot').setAttribute('opacity', s === 2 ? '1' : s === 3 ? '0.35' : '0');
      E('ray').setAttribute('width', String(s === 2 ? Math.round(local * 150) : 0));
      E('crack').setAttribute('opacity', s === 2 && local > 0.6 ? '1' : '0');
      E('w1').style.transform = s === 3 ? 'translate(-170px, -150px) scale(.55)' : 'none';
      E('w1').style.opacity = s === 3 ? '0.35' : '1';
      E('w2').setAttribute('opacity', s === 3 ? '1' : '0');
      E('w2').style.transform = s === 3 ? `translate(40px,${Math.round((1 - Math.min(1, local * 2)) * 40)}px)` : 'translate(40px,40px)';
      E('arrow').setAttribute('opacity', s === 3 && local > 0.3 ? '1' : '0');
    };
    run();
    window.addEventListener('scroll', run, { passive: true });
    window.addEventListener('resize', run);
    const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tick = rm ? 0 : window.setInterval(() => {
      if (last !== 0) return;
      let s = '';
      for (let i = 0; i < 4; i++) s += HEX[Math.floor(Math.random() * 16)];
      E('hasht').textContent = s + '…' + HEX[Math.floor(Math.random() * 16)] + '1c0';
    }, 140);
    return () => { window.removeEventListener('scroll', run); window.removeEventListener('resize', run); clearInterval(tick); };
  }, []);

  return (
    <section className="story" id="story" ref={secRef}>
      <div className="pin">
        <div>
          <div className="storyk" aria-hidden="true">
            The story of one lock · <span className="roll">{[1, 2, 3, 4].map((n) => <span key={n} style={{ ['--s' as string]: stage }}>{n}</span>)}</span> of 4
          </div>
          <div className="caps">
            {CAPS.map((c, ci) => (
              <div key={ci} className={`cap ${ci === stage ? 'on' : ci < stage ? 'above' : 'below'}`} aria-hidden={ci !== stage}>
                <h2 aria-label={c.h}>
                  {c.h.split(' ').map((w, k) => (
                    <span key={k}><span className="w" aria-hidden="true"><i style={{ ['--i' as string]: k }} className={w === c.hl ? 'hl' : undefined}>{w}</i></span>{' '}</span>
                  ))}
                </h2>
                <p>{c.p}</p>
              </div>
            ))}
          </div>
          <div className="sbar" ref={barsRef}><i><b /></i><i><b /></i><i><b /></i><i><b /></i></div>
        </div>
        <div ref={sceneRef} style={{ display: 'contents' }}>
          <Scene />
        </div>
      </div>
    </section>
  );
}
