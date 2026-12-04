import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SOON } from '@/lib/content';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(SOON).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: SOON[slug]?.title ?? 'Coming soon' };
}

export default async function Soon({ params }: Props) {
  const { slug } = await params;
  const s = SOON[slug];
  if (!s) notFound();
  return (
    <div className="band page"><div className="wrap" style={{ maxWidth: 900 }}>
      <span className="kicker"><i />Coming soon</span>
      <h2 style={{ marginTop: 16 }}>{s.title}</h2>
      <p className="lead">{s.body}</p>
      <div className="row" style={{ marginTop: 28 }}>
        <Link className="btn pri" href="/#join">Get notified</Link>
        {slug === 'scores' ? <Link className="btn" href="/news">Read the news</Link> : <Link className="btn" href="/">Back home</Link>}
      </div>
    </div></div>
  );
}
