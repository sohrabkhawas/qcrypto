import { ICON_PATHS, type ChainKey } from '@/lib/icons';

export default function ChainIcon({ k }: { k: ChainKey }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <path fillRule="evenodd" d={ICON_PATHS[k]} />
    </svg>
  );
}
