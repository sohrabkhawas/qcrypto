import Armillary from './Armillary';
import StarChart from './StarChart';
import type { Hero } from '@/lib/codexContent';
import styles from './Codex.module.css';

export default function PageHero({ seed, kick, title, lead, img, alt, cap, meta }: Hero) {
  return (
    <section className={styles.hero}>
      <StarChart seed={seed} className={styles.chart} />
      <div className={`${styles.wrap} ${styles.hgrid}`}>
        <div>
          <div className={`${styles.kick} ${styles.mono}`}>{kick}</div>
          <h1 dangerouslySetInnerHTML={{ __html: title }} />
          <p className={styles.lead}>{lead}</p>
          {meta && <div className={styles.meta}>{meta}</div>}
        </div>
        <figure className={styles.niche}>
          <Armillary className={styles.rings} />
          <div className={styles.arch}><img src={`/film/img/${img}.webp`} alt={alt} /></div>
          <figcaption className={styles.mono}>{cap}</figcaption>
        </figure>
      </div>
    </section>
  );
}
