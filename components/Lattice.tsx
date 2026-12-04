'use client';

import { useEffect, useRef } from 'react';

/* A living grid of blocks. Waves out from (cx, cy) and brightens near the pointer. */
export default function Lattice({ cx, cy, k }: { cx: number; cy: number; k: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W = 0, H = 0, mx = -999, my = -999, raf = 0, vis = true;
    const P = 26, S = 14;

    const frame = (t: number) => {
      ctx.clearRect(0, 0, W, H);
      const ox = W * cx, oy = H * cy, ts = t / 1000;
      for (let y = P / 2; y < H; y += P) for (let x = P / 2; x < W; x += P) {
        const d = Math.hypot(x - ox, y - oy), wave = (Math.sin(d / 60 - ts * 1.6) + 1) / 2;
        const near = Math.max(0, 1 - Math.hypot(x - mx, y - my) / 160);
        const a = 0.035 + wave * 0.1 * k + near * 0.45;
        const hash = (Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
        const lit = hash > 0.985 && Math.sin(ts * 2 + hash * 40) > 0.3;
        ctx.fillStyle = lit ? `rgba(125,144,255,${0.55 + near * 0.4})` : near > 0.05 ? `rgba(125,144,255,${a})` : `rgba(238,240,244,${a})`;
        const s = S * (0.7 + wave * 0.3 + near * 0.3);
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(x - s / 2, y - s / 2, s, s, 3); else ctx.rect(x - s / 2, y - s / 2, s, s);
        ctx.fill();
      }
      if (!RM && vis) raf = requestAnimationFrame(frame);
    };
    const size = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (RM) frame(0);
    };
    const host = cv.parentElement!;
    const move = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; };
    const leave = () => { mx = my = -999; };
    const ro = new ResizeObserver(size); ro.observe(cv); size();
    host.addEventListener('pointermove', move);
    host.addEventListener('pointerleave', leave);
    const io = new IntersectionObserver((es) => { vis = es[0].isIntersecting; cancelAnimationFrame(raf); if (vis && !RM) raf = requestAnimationFrame(frame); });
    io.observe(cv);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); host.removeEventListener('pointermove', move); host.removeEventListener('pointerleave', leave); };
  }, [cx, cy, k]);

  return <canvas ref={ref} aria-hidden="true" />;
}
