import type { Metadata } from 'next';
import PageHero from '@/components/PageHero';
import WalletCheck, { SourceNote } from '@/components/WalletCheck';
import { WALLET_CHECK_HERO } from '@/lib/codexContent';
import styles from '@/components/Codex.module.css';

export const metadata: Metadata = { title: 'Wallet check' };

export default function Check() {
  return (
    <>
      <PageHero {...WALLET_CHECK_HERO} meta={<span className={styles.mono}>NO WALLET CONNECTION · NO SIGNING</span>} />
      <section className={styles.chap}><div className={`${styles.wrap} ${styles.doc}`} style={{ gridTemplateColumns: 'minmax(0, 1fr)', maxWidth: 640 }}>
        <div className={styles.prose}>
          <p className={styles.drop}>Scan a wallet you hold to see whether its key is already exposed to a future quantum computer, and whether it’s tied to any known threat. Or check an address before you pay it, to see if it’s been flagged for scams, theft or sanctions. Either way, this is a lookup against public records, not a guarantee: a clean result means nothing bad is on record yet.</p>
          <WalletCheck />
          <div className={styles.note} style={{ marginTop: 28 }}>qrypto never asks you to connect a wallet, sign anything, or send funds to run a check. Only the address itself is sent out to run it. <SourceNote /></div>
        </div>
      </div></section>
    </>
  );
}
