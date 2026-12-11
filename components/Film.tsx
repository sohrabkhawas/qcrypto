'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import BlockQ from './BlockQ';
import { CHAPTERS, FILM_FAQ, SCENES, CLIPS, FRAMES_PER_CLIP, SHEETS_PER_CLIP, type Scene } from '@/lib/filmContent';
import { sheetUrl, posterUrl } from '@/lib/cdn';
import styles from './Film.module.css';

type SceneF = Scene & { len: number };
const S: SceneF[] = SCENES.map((s) => ({ ...s, len: s.len ?? 2.4 }));
const N = S.length;
const LAYOUT_CLASS: Record<Scene['layout'], string> = { left: styles.lLeft, right: styles.lRight, center: styles.lCenter, split: styles.lSplit, top: styles.lTop };

/* Wraps each word (and any <em> inside it) in the nested spans the reveal animation slides. */
function words(t: string) {
  return t.replace(/(<em>)?([^\s<]+)(<\/em>)?/g, (_m, a, w, c) => `<span class="${styles.w}"><span>${a ? '<em>' : ''}${w}${c ? '</em>' : ''}</span></span>`);
}

/* The final sky: a Block q constellation drawn from the same nine ink blocks as the logo, plus one key star. */
const BQ: [number, number][] = [[0, 1], [0, 2], [1, 0], [1, 3], [2, 0], [2, 3], [3, 1], [3, 2], [3, 3]];
const SKY_POINTS = [...BQ, [4, 3] as [number, number]];
const SKY_EDGES: [number, number][] = [[0, 1], [0, 2], [1, 3], [2, 4], [3, 5], [4, 6], [5, 8], [6, 7], [7, 8], [8, 9]];
const skyX = (c: number) => 1030 + c * 64;
const skyY = (r: number) => 170 + r * 64;

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const eo = (t: number) => 1 - Math.pow(1 - t, 3);
const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

export default function Film() {
  const [navOpen, setNavOpen] = useState(false);
  const [reduce, setReduce] = useState(false);
  const [msg, setMsg] = useState('');
  const [soundOn, setSoundOn] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const cvRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const skyRef = useRef<SVGSVGElement>(null);
  const dustRef = useRef<HTMLCanvasElement>(null);
  const filmRef = useRef<HTMLDivElement>(null);
  const sceneRefs = useRef<(HTMLElement | null)[]>([]);
  const railRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const starRefs = useRef<(SVGGElement | null)[]>([]);
  const lineRefs = useRef<(SVGLineElement | null)[]>([]);
  const chapRef = useRef<HTMLDivElement>(null);
  const timeRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLDivElement>(null);
  const loadRef = useRef<HTMLDivElement>(null);
  const jumpRef = useRef<(j: number | 'last') => void>(() => {});
  const soundOnRef = useRef(false);
  const audioCtxRef = useRef<AudioContext | null>(null);

  /* A soft two-note chime, synthesized rather than loaded from a file so there's
     no audio asset to license or ship — just a couple of short sine tones. */
  const playChapterChime = () => {
    const ctx = audioCtxRef.current;
    if (!soundOnRef.current || !ctx) return;
    const now = ctx.currentTime;
    [392, 587.33].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const t0 = now + i * 0.09;
      gain.gain.setValueAtTime(0, t0);
      gain.gain.linearRampToValueAtTime(0.08, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.5);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.55);
    });
  };

  const toggleSound = () => {
    if (!audioCtxRef.current) audioCtxRef.current = new AudioContext();
    audioCtxRef.current.resume();
    const next = !soundOnRef.current;
    soundOnRef.current = next;
    setSoundOn(next);
  };

  useEffect(() => {
    setReduce(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  useEffect(() => {
    if (reduce) return;
    const stage = stageRef.current, cv = cvRef.current, canvas = canvasRef.current, sky = skyRef.current, dust = dustRef.current, film = filmRef.current;
    if (!stage || !cv || !canvas || !sky || !dust || !film) return;
    const cx = canvas.getContext('2d');
    if (!cx) return;

    const SC = sceneRefs.current as HTMLElement[];
    const SHD = SC.map((c) => c.querySelector<HTMLElement>(`.${styles.sh}`)!);
    const WD = SC.map((l) => [...l.querySelectorAll<HTMLElement>(`.${styles.w} > span`)]);
    const ACT = SC.map((l) => l.querySelector<HTMLElement>(`.${styles.act}`));
    const FT = SC.map((l) => l.querySelector<HTMLElement>(`.${styles.foot}`));

    const START: number[] = [];
    let tot = 0;
    S.forEach((s) => { START.push(tot); tot += s.len; });
    const WIN = S.map((s, i): [number, number] => {
      const a = i ? START[i] - S[i - 1].len * (S[i - 1].leave ?? 0.24) : 0;
      const b = s.still ? tot : START[i] + s.len * (s.leave ?? 0.5);
      return [a, b];
    });
    film.style.height = `${tot * 100 + 100}vh`;

    /* ---------- frame store: posters first, then each clip's sprite sheets coarse-to-fine ---------- */
    const SHEETS = SHEETS_PER_CLIP;
    const POST: HTMLImageElement[] = [];
    const SH: HTMLImageElement[][] = Array.from({ length: CLIPS }, () => []);
    let dirty = true;
    const poster = (i: number) => {
      if (POST[i]) return POST[i];
      const im = new Image();
      im.decoding = 'async';
      im.onload = () => { dirty = true; };
      im.src = posterUrl(`s${String(i + 1).padStart(2, '0')}`);
      POST[i] = im;
      return im;
    };
    const order = (n: number) => {
      const o: number[] = [], seen = new Set<number>();
      for (let st = 8; st >= 1; st = (st / 2) | 0) {
        for (let k = 0; k < n; k += st) if (!seen.has(k)) { seen.add(k); o.push(k); }
        if (st === 1) break;
      }
      if (!seen.has(n - 1)) o.splice(1, 0, n - 1);
      return o;
    };
    const queue: [number, number][] = [], queued = new Set<number>();
    let active = 0, loaded = 0;
    const pump = () => {
      while (active < 4 && queue.length) {
        const [c, k] = queue.shift()!;
        if (SH[c][k]) continue;
        active++;
        const im = new Image();
        im.decoding = 'async';
        im.onload = () => { SH[c][k] = im; loaded++; active--; dirty = true; pump(); };
        im.onerror = () => { active--; pump(); };
        im.src = sheetUrl(c, k);
      }
    };
    const want = (c: number) => {
      if (c < 0 || c >= CLIPS || queued.has(c)) return;
      queued.add(c);
      order(SHEETS).forEach((k) => queue.push([c, k]));
      pump();
    };
    const wantFirst = (c: number) => {
      if (c < 0 || c >= CLIPS) return;
      if (!queued.has(c)) want(c);
      const mine = queue.filter((q) => q[0] === c), rest = queue.filter((q) => q[0] !== c);
      queue.length = 0;
      queue.push(...mine, ...rest);
    };
    const frameFor = (c: number, k: number): [HTMLImageElement, number] | null => {
      const has = (f: number) => f >= 0 && f < FRAMES_PER_CLIP && SH[c][f >> 2];
      if (has(k)) return [SH[c][k >> 2], k];
      for (let d = 1; d < FRAMES_PER_CLIP; d++) {
        if (has(k - d)) return [SH[c][(k - d) >> 2], k - d];
        if (has(k + d)) return [SH[c][(k + d) >> 2], k + d];
      }
      return null;
    };

    /* ---------- motion ---------- */
    let BASE = '';
    const frameBase = () => { BASE = innerWidth > 700 ? 'translate(-50%,-50%) translate(4.5%,0) scale(1.1)' : 'translate(-50%,-50%)'; };
    frameBase();

    let shown = -1, lastDraw = '', lastCh = S[0].ch;
    const draw = (img: HTMLImageElement | undefined, key: string, f?: number) => {
      if (!img || !img.complete || !img.naturalWidth) return;
      if (key === lastDraw && !dirty) return;
      if (f == null) cx.drawImage(img, 0, 0, 1600, 900);
      else {
        const q = f & 3, w = img.naturalWidth / 2, h = img.naturalHeight / 2;
        cx.drawImage(img, (q & 1) * w, (q >> 1) * h, w, h, 0, 0, 1600, 900);
      }
      lastDraw = key;
      dirty = false;
    };

    const text = (i: number, p: number, hold: boolean) => {
      const ws = WD[i], n = ws.length;
      ws.forEach((w, j) => {
        const a = eo(cl((p - (j / n) * 0.16) / 0.16));
        const b = hold ? 0 : ease(cl((p - 0.8 - (j / n) * 0.05) / 0.1));
        w.style.transform = `translateY(${(1 - a) * 108 - b * 108}%)`;
      });
      SHD[i].style.opacity = String(Math.min(eo(cl(p / 0.14)), hold ? 1 : 1 - ease(cl((p - 0.84) / 0.12))));
      const ac = ACT[i];
      if (ac) ac.style.clipPath = `inset(0 0 ${(1 - eo(cl((p - 0.14) / 0.16))) * 100}% 0)`;
      const ft = FT[i];
      if (ft) ft.style.clipPath = `inset(${(1 - eo(cl((p - 0.22) / 0.2))) * 100}% 0 0 0)`;
    };

    let vel = 0, prevY = 0;
    const render = (yv: number) => {
      const vh = innerHeight, u = cl(yv / vh, 0, tot - 1e-4);
      let i = 0;
      while (i < N - 1 && u >= START[i + 1]) i++;
      const p = (u - START[i]) / S[i].len, s = S[i];
      if (s.still) {
        draw(poster(12), 'still');
        cv.style.transform = `${BASE} scale(${1 + p * 0.05})`;
        sky.style.opacity = '1';
      } else {
        const k = Math.round(cl(p) * (FRAMES_PER_CLIP - 1)), fr = frameFor(i, k);
        if (fr) draw(fr[0], `${i}:${fr[1]}`, fr[1]); else draw(poster(i), `p${i}`);
        cv.style.transform = BASE;
        sky.style.opacity = '0';
      }
      wantFirst(i); want(i + 1); want(i + 2); if (i > 0) want(i - 1);
      starRefs.current.forEach((g, j) => g?.setAttribute('opacity', String(s.still ? cl((p - 0.08 - j * 0.035) / 0.06) : 0)));
      lineRefs.current.forEach((l, j) => l?.setAttribute('stroke-dashoffset', String(s.still ? 80 * (1 - cl((p - 0.14 - j * 0.035) / 0.08)) : 80)));

      let t = -1, q = 0;
      for (let k = 0; k < N; k++) {
        if (u >= WIN[k][0] && u < WIN[k][1]) { t = k; q = (u - WIN[k][0]) / (WIN[k][1] - WIN[k][0]); break; }
      }
      if (i === N - 1) { t = N - 1; q = cl((u - WIN[t][0]) / (S[t - 1].len * 0.24 + S[t].len * 0.5)); }
      SC.forEach((c, k) => {
        const on = k === t;
        c.style.visibility = on ? 'visible' : 'hidden';
        c.classList.toggle(styles.live, on);
      });
      if (t >= 0) {
        const hold = t === N - 1 || (!!S[t].act && q < 0.8);
        text(t, t === 0 ? Math.max(q, 0.3) : q, hold);
      }
      const hs = t >= 0 ? t : i;
      if (hs !== shown) {
        shown = hs;
        const hsScene = S[hs];
        const last = hs === N - 1;
        if (hsScene.ch !== lastCh) { lastCh = hsScene.ch; playChapterChime(); }
        if (chapRef.current) chapRef.current.textContent = `CH. ${hsScene.ch + 1} · ${CHAPTERS[hsScene.ch]}`;
        if (timeRef.current) timeRef.current.textContent = hsScene.time;
        if (countRef.current) countRef.current.textContent = `${String(hs + 1).padStart(2, '0')} / ${N}`;
        railRefs.current.forEach((b, j) => b?.classList.toggle(styles.on, j === hs));
        document.body.classList.toggle('end', last);
      }
      if (loadRef.current) loadRef.current.textContent = loaded < CLIPS * SHEETS ? `FILM ${Math.round((loaded / (CLIPS * SHEETS)) * 100)}%` : '';
      vel = yv - prevY; prevY = yv;
    };

    let target = scrollY, cur = target;
    prevY = cur;
    const onScroll = () => { target = scrollY; };
    const onResize = () => { target = scrollY; frameBase(); sizeDust(); dirty = true; };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onResize);

    /* ---------- dust motes, pushed by scroll speed ---------- */
    const dx = dust.getContext('2d');
    let DW = 0, DH = 0;
    const DP: { x: number; y: number; r: number; s: number; o: number; w: number }[] = [];
    function sizeDust() {
      const r = Math.min(2, devicePixelRatio || 1);
      DW = dust!.width = stage!.clientWidth * r;
      DH = dust!.height = stage!.clientHeight * r;
    }
    for (let j = 0; j < 60; j++) DP.push({ x: Math.random(), y: Math.random(), r: Math.random() * 1.5 + 0.4, s: Math.random() * 0.25 + 0.05, o: Math.random() * 0.45 + 0.12, w: Math.random() * 6.28 });
    const drawDust = () => {
      if (!dx) return;
      dx.clearRect(0, 0, DW, DH);
      const push = cl(vel / 40, -3, 3);
      DP.forEach((d) => {
        d.w += 0.01;
        d.y -= (d.s + push * 0.6) * 0.0009;
        d.x += Math.sin(d.w) * 0.00025;
        if (d.y < -0.02) d.y = 1.02;
        if (d.y > 1.02) d.y = -0.02;
        dx.beginPath();
        dx.fillStyle = `rgba(255,226,170,${d.o})`;
        dx.arc(d.x * DW, d.y * DH, d.r * (DW / 1400 + 0.6), 0, 6.28);
        dx.fill();
      });
    };

    let raf = 0;
    const loop = () => {
      const d = target - cur;
      cur = Math.abs(d) < 0.4 ? target : cur + d * 0.085;
      render(cur);
      drawDust();
      raf = requestAnimationFrame(loop);
    };

    sizeDust();
    poster(0);
    render(cur);
    raf = requestAnimationFrame(loop);

    if (location.hash === '#join') {
      setTimeout(() => { wantFirst(N - 1); scrollTo(0, START[N - 1] * innerHeight + S[N - 1].len * innerHeight * 0.75); }, 60);
    }

    jumpRef.current = (j) => {
      const idx = j === 'last' ? N - 1 : j;
      setNavOpen(false);
      wantFirst(idx);
      scrollTo(0, START[idx] * innerHeight + (idx === N - 1 ? S[idx].len * innerHeight * 0.75 : S[idx].len * innerHeight * 0.3));
    };

    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('scroll', onScroll);
      removeEventListener('resize', onResize);
      jumpRef.current = () => {};
    };
  }, [reduce]);

  useEffect(() => {
    if (!reduce) return;
    jumpRef.current = (j) => {
      const idx = j === 'last' ? N - 1 : j;
      setNavOpen(false);
      sceneRefs.current[idx]?.scrollIntoView();
    };
    return () => { jumpRef.current = () => {}; };
  }, [reduce]);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const em = (form.elements.namedItem('em') as HTMLInputElement);
    const who = (form.elements.namedItem('who') as HTMLSelectElement);
    const email = em.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setMsg('Please enter a valid email address.'); em.focus(); return; }
    setMsg('Joining…');
    try {
      const res = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email, role: who?.value })
      });
      const data = await res.json();
      if (!res.ok) { setMsg(data.error || 'Could not join the waitlist. Please try again.'); return; }
      setMsg(data.already ? 'You’re already on the waitlist — we’ll be in touch.' : 'You’re on the list — we’ll be in touch.');
      form.reset();
    } catch {
      setMsg('Could not reach the server. Please try again shortly.');
    }
  };

  return (
    <div className={styles.root}>
      <div className={styles.ui}>
        <div className={styles.top}>
          <a className={styles.brand} href="#" onClick={(e) => { e.preventDefault(); jumpRef.current(0); }} aria-label="qrypto, back to start"><BlockQ size={26} /><span className={styles.brandText}>qrypto</span></a>
          <div className={styles.right}>
            <Link className={styles.wallet} href="/check">
              <svg className={styles.walletIcon} width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" />
                <path d="M3 5v14a2 2 0 0 0 2 2h16v-5" />
                <path d="M18 12a2 2 0 0 0 0 4h4v-4Z" />
              </svg>
              Wallet check
              <span className={styles.walletBadge}>Free</span>
            </Link>
            <a className={styles.cta} href="#" onClick={(e) => { e.preventDefault(); jumpRef.current('last'); }}><b>JOIN THE WAITLIST</b><i>&rarr;</i></a>
            {!reduce && (
              <button className={styles.menu} aria-label={soundOn ? 'Mute chapter sounds' : 'Unmute chapter sounds'} aria-pressed={soundOn} onClick={toggleSound}>
                {soundOn ? (
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                  </svg>
                ) : (
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                    <line x1="23" y1="9" x2="17" y2="15" />
                    <line x1="17" y1="9" x2="23" y2="15" />
                  </svg>
                )}
              </button>
            )}
            <button className={styles.menu} aria-label="Open menu" onClick={() => setNavOpen(true)}>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor"><rect width="5" height="5" /><rect x="9" width="5" height="5" /><rect y="9" width="5" height="5" /><rect x="9" y="9" width="5" height="5" /></svg>
            </button>
          </div>
        </div>
        <div className={styles.rail}>
          {S.map((s, i) => (
            <button key={s.tag} ref={(el) => { railRefs.current[i] = el; }} aria-label={s.tag} className={i && S[i - 1].ch !== s.ch ? styles.ch : undefined} onClick={() => jumpRef.current(i)} />
          ))}
        </div>
        <div className={styles.vline} />
        <div className={`${styles.hud} ${styles.chap} ${styles.mono}`} ref={chapRef} />
        <div className={`${styles.hud} ${styles.time} ${styles.mono}`} ref={timeRef} />
        <div className={`${styles.hud} ${styles.count} ${styles.mono}`} ref={countRef} />
        <div className={`${styles.hud} ${styles.load} ${styles.mono}`} ref={loadRef} />
      </div>

      <nav className={`${styles.sheetNav} ${navOpen ? styles.sheetNavOn : ''}`} aria-label="Menu">
        <button className={`${styles.menu} ${styles.navClose}`} aria-label="Close menu" onClick={() => setNavOpen(false)}>&#10005;</button>
        <ol className={styles.navList}>
          {CHAPTERS.map((c, k) => {
            const i = S.findIndex((s) => s.ch === k);
            return <li key={c}><a href="#" onClick={(e) => { e.preventDefault(); jumpRef.current(i); }}>{c[0] + c.slice(1).toLowerCase()}<span>CH. {k + 1}</span></a></li>;
          })}
          <li className={`${styles.navGrp} ${styles.mono}`}>PAGES</li>
          {[['How it works', '/how-it-works'], ['Intel', '/intel'], ['Wallet check', '/check'], ['Privacy policy', '/privacy']].map(([label, href]) => (
            <li key={href}><Link href={href} onClick={() => setNavOpen(false)}>{label}<span>&#8599;</span></Link></li>
          ))}
        </ol>
      </nav>

      <main className={`${styles.film} ${reduce ? styles.flat : ''}`} ref={filmRef}>
        <div className={styles.stage} ref={stageRef} style={reduce ? { position: 'static', height: 'auto' } : undefined}>
          {!reduce && (
            <div className={styles.cv} ref={cvRef}>
              <canvas ref={canvasRef} width={1600} height={900} />
              <svg ref={skyRef} viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true">
                <defs><filter id="filmGlow"><feGaussianBlur stdDeviation="5" /></filter></defs>
                {SKY_EDGES.map((e, j) => (
                  <line key={j} ref={(el) => { lineRefs.current[j] = el; }} x1={skyX(SKY_POINTS[e[0]][1])} y1={skyY(SKY_POINTS[e[0]][0])} x2={skyX(SKY_POINTS[e[1]][1])} y2={skyY(SKY_POINTS[e[1]][0])} stroke="#c3ccff" strokeWidth={1.6} strokeDasharray="80" strokeDashoffset={80} opacity={0.85} />
                ))}
                {SKY_POINTS.map((p, j) => {
                  const k = j === 9;
                  return (
                    <g key={j} ref={(el) => { starRefs.current[j] = el; }} opacity={0}>
                      <circle cx={skyX(p[1])} cy={skyY(p[0])} r={k ? 17 : 11} fill={k ? '#2f4bff' : '#fff8e8'} filter="url(#filmGlow)" />
                      <rect x={skyX(p[1]) - (k ? 6 : 4)} y={skyY(p[0]) - (k ? 6 : 4)} width={k ? 12 : 8} height={k ? 12 : 8} fill={k ? '#a9b7ff' : '#fff'} />
                    </g>
                  );
                })}
              </svg>
            </div>
          )}
          {!reduce && <div className={styles.shade} />}
          {!reduce && <canvas className={styles.dust} ref={dustRef} />}
          {S.map((s, i) => (
            <section
              key={s.tag}
              ref={(el) => { sceneRefs.current[i] = el; }}
              className={`${styles.scene} ${LAYOUT_CLASS[s.layout]}`}
              aria-label={s.tag}
              style={reduce ? { background: `linear-gradient(90deg,#05070ae8,#05070a88 45%,transparent 70%),url(${posterUrl(`s${String(i + 1).padStart(2, '0')}`)}) center/cover` } : undefined}
            >
              <div className={styles.sh} />
              <div className={styles.copy}>
                <div className={styles.tagrow}>
                  <span className={styles.w}><span className={`${styles.tag} ${s.soon ? styles.soon : ''}`}>{s.tag}{s.soon ? ' · COMING SOON' : ''}</span></span>
                </div>
                <h2 dangerouslySetInnerHTML={{ __html: words(s.h) }} />
                <p dangerouslySetInnerHTML={{ __html: words(s.p) }} />
                {s.act === 'hint' && <div className={styles.act}><div className={`${styles.hint} ${styles.mono}`}>SCROLL TO BEGIN</div></div>}
                {s.act === 'faq' && (
                  <div className={styles.act}>
                    <div className={styles.faq}>
                      {FILM_FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
                    </div>
                  </div>
                )}
                {s.act === 'form' && (
                  <div className={styles.act}>
                    <form onSubmit={onSubmit} noValidate>
                      <label htmlFor="em">EMAIL</label>
                      <input id="em" name="em" type="email" autoComplete="email" placeholder="you@example.com" />
                      <label htmlFor="who">I AM</label>
                      <div className={styles.frow}>
                        <select id="who" name="who">
                          <option>Someone who holds crypto</option>
                          <option>An investment fund or treasury</option>
                          <option>An exchange or custodian</option>
                          <option>A wallet app or blockchain team</option>
                        </select>
                        <button className={styles.btn} type="submit">JOIN &rarr;</button>
                      </div>
                      <p className={styles.msg} role="status">{msg}</p>
                    </form>
                    <Link className={styles.more} href="/how-it-works">Want the detail? Read how it works &rarr;</Link>
                  </div>
                )}
              </div>
              {s.foot && (
                <footer className={styles.foot}>
                  <nav>
                    <Link href="/how-it-works">How it works</Link>
                    <Link href="/intel">Intel</Link>
                    <a href="#" onClick={(e) => { e.preventDefault(); jumpRef.current(11); }}>Questions</a>
                    <Link href="/privacy">Privacy</Link>
                  </nav>
                  <span>qrypto.network &middot; Quantum risk, made visible.</span>
                </footer>
              )}
            </section>
          ))}
        </div>
      </main>
    </div>
  );
}
