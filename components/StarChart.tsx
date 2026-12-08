/* A seeded field of stars joined into small constellations, used behind each page's hero.
   The generator is a pure linear-congruential PRNG so server and client render identically. */
export default function StarChart({ seed, className }: { seed: number; className?: string }) {
  let s = seed;
  const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const polylines: { points: string; key: string }[] = [];
  const dots: { cx: number; cy: number; r: number; o: number; key: string }[] = [];

  for (let c = 0; c < 5; c++) {
    const x0 = r() * 1200, y0 = r() * 600;
    const pts: [number, number][] = [];
    const n = 4 + ((r() * 3) | 0);
    for (let k = 0; k < n; k++) pts.push([x0 + r() * 220 - 110, y0 + r() * 160 - 80]);
    polylines.push({ key: `c${c}`, points: pts.map((p) => `${p[0].toFixed(0)},${p[1].toFixed(0)}`).join(' ') });
    pts.forEach((p, i) => dots.push({ key: `c${c}-${i}`, cx: p[0], cy: p[1], r: 1 + r() * 1.6, o: 0.7 }));
  }
  for (let k = 0; k < 70; k++) dots.push({ key: `bg${k}`, cx: r() * 1200, cy: r() * 600, r: r() * 0.9 + 0.2, o: r() * 0.5 + 0.1 });

  return (
    <svg className={className} viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {polylines.map((l) => (
        <polyline key={l.key} points={l.points} stroke="#d8b26a" strokeOpacity={0.28} strokeWidth={0.7} fill="none" strokeDasharray="1 4" />
      ))}
      {dots.map((d) => (
        <circle key={d.key} cx={d.cx} cy={d.cy} r={d.r} fill={d.key.startsWith('bg') ? '#fff' : '#f3e6c4'} fillOpacity={d.o} />
      ))}
    </svg>
  );
}
