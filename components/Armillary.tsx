/* A gold-hairline armillary sphere, drawn behind each page's arched niche image. */
export default function Armillary({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 400 400" aria-hidden="true" fill="none" stroke="#d8b26a" strokeWidth={0.8}>
      <circle cx={200} cy={200} r={170} />
      <circle cx={200} cy={200} r={150} strokeDasharray="2 6" />
      <ellipse cx={200} cy={200} rx={170} ry={52} transform="rotate(-23 200 200)" />
      <ellipse cx={200} cy={200} rx={170} ry={52} transform="rotate(67 200 200)" />
      <ellipse cx={200} cy={200} rx={60} ry={170} />
      <line x1={200} y1={10} x2={200} y2={390} strokeDasharray="3 5" />
      <line x1={10} y1={200} x2={390} y2={200} strokeDasharray="3 5" />
      <circle cx={200} cy={30} r={3} fill="#d8b26a" />
      <circle cx={370} cy={200} r={2} fill="#d8b26a" />
    </svg>
  );
}
