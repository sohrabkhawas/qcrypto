/* A gold compass-rose ornament used as a divider between codex chapters. */
export default function CompassRose({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 34 34" aria-hidden="true" fill="none" stroke="#d8b26a" strokeWidth={0.9}>
      <circle cx={17} cy={17} r={13} />
      <path d="M17 2l3 15-3 15-3-15z" fill="#d8b26a33" />
      <path d="M2 17l15-3 15 3-15 3z" />
      <circle cx={17} cy={17} r={2} fill="#2f4bff" stroke="none" />
    </svg>
  );
}
