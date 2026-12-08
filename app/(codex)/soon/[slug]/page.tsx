import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { TOOLS } from '@/lib/codexContent';
import styles from '@/components/Codex.module.css';

const SOON: Record<string, { title: string; body: string }> = Object.fromEntries(
  [['check', 'lens'], ['warning', 'canary'], ['protect', 'coins'], ['scores', 'starchart']].map(([slug, img]) => {
    const t = TOOLS.find((x) => x.img === img)!;
    return [slug, { title: t.title, body: t.body }];
  })
);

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
    <section className={styles.chap}><div className={styles.wrap} style={{ maxWidth: 760 }}>
      <span className={`${styles.tag} ${styles.soon}`}>COMING SOON</span>
      <h1 style={{ marginTop: 16 }}>{s.title}</h1>
      <p className={styles.lead} style={{ marginTop: 16 }}>{s.body}</p>
      <div className={styles.orn} aria-hidden="true" style={{ justifyContent: 'flex-start', paddingLeft: 0 }} />
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <Link className={styles.cta} href="/#join"><b>GET NOTIFIED</b><i>&rarr;</i></Link>
        {slug === 'scores' ? <Link className={styles.tag} href="/intel">Read the Intel feed</Link> : <Link className={styles.tag} href="/">Back to the film</Link>}
      </div>
    </div></section>
  );
}
