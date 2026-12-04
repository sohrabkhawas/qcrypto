/* The Block q mark: nine ink blocks on a 4×5 grid plus one cobalt key block. */
export const Q_BLOCKS: [number, number][] = [
  [10.5, 1], [16.5, 1], [4.5, 7], [22.5, 7], [4.5, 13], [22.5, 13], [10.5, 19], [16.5, 19], [22.5, 19]
];

export default function BlockQ({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <g fill="currentColor">
        {Q_BLOCKS.map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width="5" height="5" rx="1" />)}
      </g>
      <rect x="22.5" y="25" width="5" height="5" rx="1" fill="#2f4bff" />
    </svg>
  );
}
