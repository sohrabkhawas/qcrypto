const ic = { width: 28, height: 28, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

export default function Steps() {
  return (
    <section className="band"><div className="wrap">
      <h2 className="rv" style={{ maxWidth: '14ch' }}>How we will work.</h2>
      <p className="lead rv d1">Three simple steps. No tech background needed.</p>
      <div className="steps" id="steps"><div className="path"><i /></div>
        <div className="step rv"><div className="ic"><svg {...ic}><path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M4 12h16" /></svg></div><h3>We check</h3><p>Paste your wallet addresses. We see whether each wallet’s lock is hidden or visible.</p></div>
        <div className="step rv d1"><div className="ic"><svg {...ic}><path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" /></svg></div><h3>We guide</h3><p>A short to-do list, biggest amounts first, in plain steps for your own wallet app.</p></div>
        <div className="step rv d2"><div className="ic"><svg {...ic}><path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z" /><path d="M9 12l2 2 4-4" /></svg></div><h3>We protect</h3><p>Early warning watches for real attacks. Auto-protect can move your money for you.</p></div>
      </div>
    </div></section>
  );
}
