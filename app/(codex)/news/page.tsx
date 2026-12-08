import type { Metadata } from 'next';
import PageHero from '@/components/PageHero';
import NewsTimeline from '@/components/NewsTimeline';
import { NEWS_HERO, NEWS, NEWS_UPDATED } from '@/lib/codexContent';
import styles from '@/components/Codex.module.css';

export const metadata: Metadata = { title: 'News', description: 'Quantum and AI threats to crypto security, in order, with every item linked to its original report.' };

export default function NewsPage() {
  return (
    <>
      <PageHero {...NEWS_HERO} meta={<><span className={styles.mono}>UPDATED {NEWS_UPDATED.toUpperCase()}</span><span className={styles.mono}>{NEWS.length} ITEMS</span></>} />
      <section className={styles.chap}><div className={`${styles.wrap} ${styles.layout}`}>
        <div>
          <NewsTimeline />
          <p className={styles.disc}>Summaries are written by qrypto from the linked reports. Follow each link for the full story.</p>
        </div>
        <aside className={styles.side}>
          <div className={styles.panel}>
            <span className={styles.mono} style={{ color: '#d8b26a' }}>THE SHORT VERSION</span>
            <h3>What December 2026 changed</h3>
            <p>Nothing has been broken. What changed is the timeline: governments, AI labs, exchanges and developers all moved post-quantum work to the top of their lists in the same week.</p>
            <p>For holders, the practical step is the same as before: know which wallets have exposed keys, and be ready to move.</p>
          </div>
          <figure className={styles.vig} style={{ marginTop: 16 }}>
            <img src="/film/img/armillary.webp" alt="A brass armillary sphere beside a candle at sunset" loading="lazy" style={{ aspectRatio: '4/5' }} />
            <figcaption>THE STUDY &middot; SCENE I</figcaption>
          </figure>
        </aside>
      </div></section>
    </>
  );
}
