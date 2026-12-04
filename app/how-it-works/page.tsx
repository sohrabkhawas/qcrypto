import type { Metadata } from 'next';
import Link from 'next/link';
import { WORDS } from '@/lib/content';

export const metadata: Metadata = { title: 'How it works', description: 'The whole idea of quantum risk to crypto, in plain words.' };

export default function HowItWorks() {
  return (
    <div className="band page"><div className="wrap">
      <span className="kicker"><i />How it works</span>
      <h2 style={{ marginTop: 16, maxWidth: '16ch' }}>The whole idea, in plain words.</h2>
      <p className="lead">No tech background needed. Here is every word we use, explained once.</p>
      <div className="wl" style={{ marginTop: 36 }}>
        {WORDS.map(([w, d]) => <div key={w}><b>{w}</b><span className="soft">{d}</span></div>)}
      </div>
      <div className="row" style={{ marginTop: 32 }}>
        <Link className="btn pri" href="/#join">Join early access</Link>
        <Link className="btn" href="/#story">Watch the story of a lock</Link>
      </div>
    </div></div>
  );
}
