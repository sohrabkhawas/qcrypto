import Link from 'next/link';
import CodexHeader from '@/components/CodexHeader';
import CodexFooter from '@/components/CodexFooter';
import styles from '@/components/Codex.module.css';

export default function NotFound() {
  return (
    <>
      <CodexHeader />
      <main>
        <section className={styles.chap}><div className={styles.wrap} style={{ maxWidth: 760 }}>
          <span className={styles.mono}>404</span>
          <h1 style={{ marginTop: 16 }}>This page does not exist.</h1>
          <p className={styles.lead} style={{ marginTop: 16 }}>It may have moved. Start again from the film, or pick a page below.</p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 28 }}>
            <Link className={styles.cta} href="/"><b>BACK TO THE FILM</b><i>&rarr;</i></Link>
          </div>
        </div></section>
      </main>
      <CodexFooter />
    </>
  );
}
