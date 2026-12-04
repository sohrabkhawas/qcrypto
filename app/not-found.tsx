import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="band page"><div className="wrap" style={{ maxWidth: 760 }}>
      <span className="kicker"><i />Not found</span>
      <h2 style={{ marginTop: 16 }}>This page does not exist.</h2>
      <p className="lead">It may have moved. Start again from the home page.</p>
      <div className="row" style={{ marginTop: 28 }}><Link className="btn pri" href="/">Back home</Link></div>
    </div></div>
  );
}
