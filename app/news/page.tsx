import type { Metadata } from 'next';
import NewsList from '@/components/NewsList';
import { NEWS_UPDATED } from '@/lib/content';

export const metadata: Metadata = { title: 'News', description: 'Quantum and AI threats to crypto, summarised in plain English with links to every original report.' };

export default function NewsPage() {
  return (
    <div className="band page"><div className="wrap">
      <span className="kicker"><i />News</span>
      <h2 style={{ marginTop: 16, maxWidth: '17ch' }}>Quantum and AI threats to crypto, in plain words.</h2>
      <p className="lead">Every story is summarised by qrypto in plain English and links to the original report. Updated {NEWS_UPDATED}.</p>
      <div className="nstats">
        <div className="nstat"><b>Aug 2024</b><span>Bitcoin hit its lowest price since then on 3 December, after the US warning. <a href="https://www.bloomberg.com/news/articles/2026-12-04/bitcoin-hovers-around-two-year-low-after-ai-quantum-panic" target="_blank" rel="noopener noreferrer">Bloomberg</a></span></div>
        <div className="nstat"><b>2027</b><span>Cloudflare’s new deadline to be fully post-quantum, two years earlier than planned. <a href="https://www.cryptotimes.io/2026/12/03/cloudflare-speeds-cryptography-overhaul-after-nsas-post-quantum-alert/" target="_blank" rel="noopener noreferrer">The Crypto Times</a></span></div>
        <div className="nstat"><b>2 Dec</b><span>US security agencies told organisations to move to post-quantum encryption now. <a href="https://www.cnbc.com/2026/12/02/nsa-post-quantum-cryptography-ai-risk.html" target="_blank" rel="noopener noreferrer">CNBC</a></span></div>
      </div>
      <NewsList />
      <p className="soft sm" style={{ marginTop: 24 }}>Summaries are written by qrypto. Read the original story for full details. Not financial advice.</p>
    </div></div>
  );
}
