'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

/* Adds .in to .rv elements (and a few named blocks) as they scroll into view, and runs count-ups. */
export default function Reveal() {
  const path = usePathname();

  useEffect(() => {
    const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const count = (el: Element) => {
      el.querySelectorAll<HTMLElement>('[data-count]').forEach((c) => {
        if (rm) return;
        const n = Number(c.dataset.count), t0 = performance.now();
        const step = (t: number) => {
          const k = Math.min(1, (t - t0) / 1400);
          const v = Math.max(1, Math.round(n * (1 - Math.pow(1 - k, 3))));
          c.textContent = (c.dataset.pre ?? '') + v + (c.dataset.suf ?? '');
          if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    };
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        io.unobserve(e.target);
        count(e.target);
      });
    }, { threshold: 0.15 });
    document.querySelectorAll('.rv:not(.in), #steps, #spec').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [path]);

  return null;
}
