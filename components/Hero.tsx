'use client';

import { useEffect, useRef } from 'react';
import Lattice from './Lattice';
import { Q_BLOCKS } from './BlockQ';

type B = { g: SVGGElement; cx: number; cy: number; x: number; y: number; vx: number; vy: number; rot: number; vr: number; key: boolean; i: number };

export default function Hero() {
  const heroRef = useRef<HTMLElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  /* Play with the q: blocks dodge the pointer, burst on tap, and ripple every few seconds. */
  useEffect(() => {
    const svg = svgRef.current, hero = heroRef.current;
    if (!svg || !hero || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const blocks: B[] = [...svg.querySelectorAll<SVGGElement>('.qb')].map((g, i) => {
      const r = g.querySelector('rect')!;
      return { g, cx: +r.getAttribute('x')! + 2.5, cy: +r.getAttribute('y')! + 2.5, x: 0, y: 0, vx: 0, vy: 0, rot: 0, vr: 0, key: g.classList.contains('qk'), i };
    });
    let px = -99, py = -99, raf = 0, lastWave = 0;
    const t0 = performance.now();
    const timers: number[] = [];
    const local = (e: PointerEvent) => { const r = svg.getBoundingClientRect(); px = (e.clientX - r.left) / r.width * 32; py = (e.clientY - r.top) / r.height * 32; };
    const leave = () => { px = py = -99; };
    const burst = () => blocks.forEach((b) => {
      const a = Math.atan2(b.cy - 16, b.cx - 16) + (Math.random() - 0.5), f = 2.2 + Math.random() * 1.6;
      b.vx += Math.cos(a) * f; b.vy += Math.sin(a) * f; b.vr += (Math.random() - 0.5) * 40;
    });
    const step = (now: number) => {
      const t = (now - t0) / 1000;
      if (now - lastWave > 6500 && now - t0 > 2500) {
        lastWave = now;
        blocks.forEach((b) => timers.push(window.setTimeout(() => { b.vr += b.key ? 0 : 22; b.vy -= 0.6; }, b.i * 70)));
      }
      blocks.forEach((b) => {
        const dx = b.cx + b.x - px, dy = b.cy + b.y - py, d = Math.hypot(dx, dy);
        if (d < 9 && d > 0.01) { const f = (9 - d) / 9 * 0.9; b.vx += dx / d * f; b.vy += dy / d * f; }
        const hy = b.key ? Math.sin(t * 2.2) * 0.9 : Math.sin(t * 1.4 + b.i * 0.7) * 0.18;
        b.vx += -b.x * 0.09; b.vy += (hy - b.y) * 0.09; b.vr += -b.rot * 0.08;
        b.vx *= 0.82; b.vy *= 0.82; b.vr *= 0.84;
        b.x += b.vx; b.y += b.vy; b.rot += b.vr;
        b.g.setAttribute('transform', `translate(${b.x.toFixed(2)} ${b.y.toFixed(2)}) rotate(${b.rot.toFixed(1)} ${b.cx} ${b.cy})`);
      });
      raf = requestAnimationFrame(step);
    };
    hero.addEventListener('pointermove', local);
    hero.addEventListener('pointerleave', leave);
    svg.addEventListener('click', burst);
    raf = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(raf); timers.forEach(clearTimeout); hero.removeEventListener('pointermove', local); hero.removeEventListener('pointerleave', leave); svg.removeEventListener('click', burst); };
  }, []);

  return (
    <header className="hero" ref={heroRef}>
      <Lattice cx={0.8} cy={0.5} k={0.75} />
      <div className="inner">
        <div>
          <span className="edition fadein"><b />Launching soon · qrypto.network</span>
          <h1>
            <span className="ln"><span>Keep your crypto</span></span>
            <span className="ln"><span>safe from <em>tomorrow’s</em></span></span>
            <span className="ln"><span>computers.</span></span>
          </h1>
          <p className="lead fadein">Future quantum computers may unlock some crypto wallets. qrypto will show you which of yours are at risk, and move them to safety, in plain words.</p>
          <div className="row fadein" style={{ marginTop: 28 }}>
            <a className="btn light" href="#join">Join early access</a>
            <a className="btn line" href="#story">See how it works</a>
          </div>
        </div>
        <svg className="bigq" ref={svgRef} viewBox="0 0 32 32" role="img" aria-label="The qrypto Block q. Move your pointer near it or tap it.">
          <g fill="#eef0f4">
            {Q_BLOCKS.map(([x, y], i) => (
              <g className="qb" key={i}><rect x={x} y={y} width="5" height="5" rx="1" style={{ animationDelay: `${0.05 + i * 0.07}s` }} /></g>
            ))}
          </g>
          <g className="qb qk"><rect className="key" x="22.5" y="25" width="5" height="5" rx="1" style={{ animationDelay: '.9s,1.7s' }} /></g>
        </svg>
        <div className="qhint fadein">Move near the q, or tap it</div>
      </div>
      <div className="scrollcue"><span>Scroll</span><i /></div>
    </header>
  );
}
