import { CHAINS } from '@/lib/icons';
import ChainIcon from './ChainIcon';

export default function Ticker() {
  const row = (dup: boolean) => CHAINS.map((c) => (
    <span key={(dup ? 'b' : 'a') + c.key} aria-hidden={dup || undefined}><i className="cg"><ChainIcon k={c.key} /></i>{c.name}</span>
  ));
  return (
    <div className="ticker" aria-label="Blockchains qrypto will cover">
      <div className="track">{row(false)}{row(true)}</div>
    </div>
  );
}
