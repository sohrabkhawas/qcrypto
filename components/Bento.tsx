'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';

const SCAN = ['#ff5a5f', '#ffa53a', '#34c77b', '#34c77b', '#ffa53a', '#34c77b', '#34c77b', '#ff5a5f', '#34c77b', '#ffa53a', '#34c77b', '#34c77b', '#34c77b', '#ffa53a', '#ff5a5f', '#34c77b', '#34c77b', '#34c77b'];
const Tick = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" aria-hidden="true"><path d="M4 12l5 5 11-11" /></svg>
);

export default function Bento() {
  const protRef = useRef<HTMLDivElement>(null);

  /* The coin in Auto-protect travels the full width of its card. */
  useEffect(() => {
    const pa = protRef.current;
    if (!pa) return;
    const coin = pa.querySelector<HTMLElement>('.coin')!;
    const ro = new ResizeObserver(() => coin.style.setProperty('--d', String(Math.max(0, pa.clientWidth - 96 - 12))));
    ro.observe(pa);
    return () => ro.disconnect();
  }, []);

  return (
    <section className="band"><div className="wrap">
      <span className="kicker rv"><i />The qrypto edition</span>
      <h2 className="rv d1" style={{ marginTop: 16, maxWidth: '15ch' }}>Six tools. One calm plan.</h2>
      <p className="lead rv d2">Everything is in development now. Join early access to be first in.</p>
      <div className="bento">
        <Link className="tile t-ink s4 rv" href="/soon/check">
          <div><span className="soon">Coming soon</span><h3 style={{ marginTop: 16 }}>Wallet check</h3><p>Paste any wallet address. See in seconds if it is high risk, at risk or safe for now, on Bitcoin, Ethereum, Solana and more.</p></div>
          <div className="art"><div className="scan">{SCAN.map((c, i) => <i key={i} style={{ ['--c' as string]: c, animationDelay: `${Math.floor(i / 6) * 0.45}s` }} />)}</div></div>
        </Link>
        <Link className="tile t-co s2 rv d1" href="/soon/check">
          <div><span className="soon">Coming soon</span><h3 style={{ marginTop: 16 }}>To-do list</h3><p>One clear step per wallet, biggest amounts first.</p></div>
          <div className="art"><div className="todo"><div><Tick />Move BTC vault</div><div><Tick />Fresh ETH wallet</div><div><Tick />Protect SOL</div></div></div>
        </Link>
        <Link className="tile t-mist s2 rv" href="/soon/warning">
          <div><span className="soon">Coming soon</span><h3 style={{ marginTop: 16 }}>Early warning</h3><p>Alarm wallets that attackers would break first. If one breaks, you hear first.</p></div>
          <div className="art" style={{ display: 'grid', placeItems: 'center' }}>
            <div className="radar" style={{ backgroundColor: '#0e1116' }}><b style={{ left: '30%', top: '28%' }} /><b style={{ left: '64%', top: '58%', animationDelay: '1s' }} /><b style={{ left: '40%', top: '70%', animationDelay: '2s' }} /></div>
          </div>
        </Link>
        <Link className="tile t-ink s4 rv d1" href="/soon/protect">
          <div><span className="soon">Coming soon</span><h3 style={{ marginTop: 16 }}>Auto-protect</h3><p>Approve a backup move once. If a real attack starts, your money moves to a safe wallet by itself. We never hold your keys.</p></div>
          <div className="art"><div className="prot" ref={protRef}>
            <div className="wal" style={{ color: '#ffa53a' }}><span className="coin" style={{ ['--d' as string]: 0 }} /></div>
            <svg width="120" height="20" viewBox="0 0 120 20" aria-hidden="true"><path d="M0 10h112" stroke="#ffffff33" strokeWidth="2" strokeDasharray="6 8" /><path d="M106 4l8 6-8 6" fill="none" stroke="#ffffff55" strokeWidth="2" /></svg>
            <div className="wal" style={{ color: '#7d90ff', opacity: 1 }} />
          </div></div>
        </Link>
        <Link className="tile t-tint s3 rv" href="/news">
          <div><span className="soon" style={{ color: 'var(--co)' }}>Read now</span><h3 style={{ marginTop: 16 }}>News</h3><p>Quantum and AI news in plain English, each story linked to its original source.</p></div>
          <div className="art"><div className="newsl" style={{ color: 'var(--co)' }}><i /><i /><i /><i /><i /></div></div>
        </Link>
        <Link className="tile t-mist s3 rv d1" href="/soon/scores">
          <div><span className="soon">Coming soon</span><h3 style={{ marginTop: 16 }}>Chain scores</h3><p>A score out of 100 for how ready each blockchain is for safer, future-proof wallets.</p></div>
          <div className="art"><div className="bars">{[40, 85, 60, 95, 30].map((h, i) => <i key={i} style={{ height: `${h}%`, animationDelay: `${i * 0.15}s` }} />)}</div></div>
        </Link>
      </div>
    </div></section>
  );
}
