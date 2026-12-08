import type { Metadata } from 'next';
import PageHero from '@/components/PageHero';
import CompassRose from '@/components/CompassRose';
import { PRIVACY_HERO, PRIVACY_SECTIONS, ROMAN } from '@/lib/codexContent';
import styles from '@/components/Codex.module.css';

export const metadata: Metadata = { title: 'Privacy' };

export default function Privacy() {
  return (
    <>
      <PageHero {...PRIVACY_HERO} meta={<span className={styles.mono}>EFFECTIVE DATE: SET AT LAUNCH</span>} />
      <section className={styles.chap}><div className={`${styles.wrap} ${styles.doc}`}>
        <ol className={styles.toc}>
          {PRIVACY_SECTIONS.map(([title], i) => (
            <li key={title}><a href={`#p${i}`}>{ROMAN[i]} &middot; {title}</a></li>
          ))}
        </ol>
        <div className={styles.prose}>
          <div className={styles.draft} role="note"><b>DRAFT.</b> This policy is a working draft for legal review and is not yet in force.</div>
          <p className={styles.drop}>This policy explains what qrypto collects when you visit this site or join the waitlist, why we collect it, and the choices you have. It is written to be read, not skimmed past.</p>
          {PRIVACY_SECTIONS.map(([title, body], i) => (
            <div key={title}>
              <h2 id={`p${i}`}><span>{ROMAN[i]}</span>{title}</h2>
              <div dangerouslySetInnerHTML={{ __html: body }} />
            </div>
          ))}
          <div className={styles.orn} aria-hidden="true"><CompassRose /></div>
        </div>
      </div></section>
    </>
  );
}
