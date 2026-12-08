import type { Metadata } from 'next';
import StarChart from '@/components/StarChart';
import WalletCheck, { SourceNote } from '@/components/WalletCheck';
import { WALLET_CHECK_HERO } from '@/lib/codexContent';
import styles from '@/components/Codex.module.css';

export const metadata: Metadata = { title: 'Wallet check' };

export default function Check() {
  return (
    <>
      <section className={styles.hero}>
        <StarChart seed={WALLET_CHECK_HERO.seed} className={styles.chart} />
        <div className={`${styles.wrap} ${styles.checkHeroWrap}`}>
          <div className={styles.checkHeroIntro}>
            <div className={`${styles.kick} ${styles.mono}`}>{WALLET_CHECK_HERO.kick}</div>
            <h1 dangerouslySetInnerHTML={{ __html: WALLET_CHECK_HERO.title }} />
            <p className={styles.lead}>{WALLET_CHECK_HERO.lead}</p>
            <div className={styles.meta}><span className={styles.mono}>NO WALLET CONNECTION · NO SIGNING</span></div>
          </div>
          <div className={styles.checkHeroForm}>
            <WalletCheck />
          </div>
        </div>
      </section>
      <section className={styles.chap}><div className={`${styles.wrap} ${styles.doc}`} style={{ gridTemplateColumns: 'minmax(0, 1fr)', maxWidth: 640 }}>
        <div className={styles.prose}>
          <div className={styles.note}>qrypto never asks you to connect a wallet, sign anything, or send funds to run a check. Only the address itself is sent out to run it. <SourceNote /></div>
        </div>
      </div></section>
    </>
  );
}
