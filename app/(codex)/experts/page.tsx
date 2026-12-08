import type { Metadata } from 'next';
import PageHero from '@/components/PageHero';
import ExpertGrid from '@/components/ExpertGrid';
import CompassRose from '@/components/CompassRose';
import { EXPERTS_HERO, EXPERT_VIEWS } from '@/lib/codexContent';
import styles from '@/components/Codex.module.css';

export const metadata: Metadata = { title: 'Expert views', description: 'What the people building crypto say about quantum and AI risk, in their own words.' };

export default function ExpertsPage() {
  return (
    <>
      <PageHero {...EXPERTS_HERO} meta={<span className={styles.mono}>PUBLIC STATEMENTS &middot; {EXPERT_VIEWS.length} VOICES</span>} />
      <section className={styles.chap}><div className={styles.wrap}>
        <ExpertGrid />
        <p className={styles.disc}>These are public statements, quoted briefly and linked to the reports where they appeared. None of these people or organisations is affiliated with qrypto or endorses it.</p>
        <div className={styles.orn} aria-hidden="true"><CompassRose /></div>
      </div></section>
    </>
  );
}
