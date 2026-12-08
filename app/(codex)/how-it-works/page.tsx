import type { Metadata } from 'next';
import Link from 'next/link';
import PageHero from '@/components/PageHero';
import CompassRose from '@/components/CompassRose';
import TeamsForm from '@/components/TeamsForm';
import { HOW_HERO, RISK_LEVELS, TOOLS, MOVE_STEPS, NEVER_DO, ROMAN, TEAMS_BADGE, TEAMS_LEAD, TEAMS_FEATURES, TEAMS_PROCESS } from '@/lib/codexContent';
import styles from '@/components/Codex.module.css';

export const metadata: Metadata = { title: 'How it works', description: 'How qrypto shows which wallets are exposed to quantum and AI-driven attacks, and helps you move to safety.' };

const RISK_CLASS = { 'r-hi': 'rHi', 'r-mid': 'rMid', 'r-ok': 'rOk' } as const;

export default function HowItWorks() {
  return (
    <>
      <PageHero {...HOW_HERO} meta={<span className={`${styles.tag} ${styles.soon}`}>PRE-LAUNCH &middot; TOOLS COMING SOON</span>} />

      <nav className={`${styles.wrap} ${styles.pageNav}`} aria-label="On this page">
        <a href="#lock">The lock</a>
        <a href="#threats">Two threats</a>
        <a href="#tools">The four tools</a>
        <a href="#move">Step by step</a>
        <a href="#for-teams" className={styles.pageNavTeams}>For funds and exchanges</a>
      </nav>

      <section className={styles.chap} id="lock"><div className={styles.wrap}>
        <div className={styles.chHd}>
          <div className={styles.num}>I</div>
          <div>
            <h2>The lock on your wallet</h2>
            <p>Every wallet has a private key, which you keep secret, and a public key, which can be worked out from it. Today, nobody can go the other way: from the public key back to the private key. That is the part a large quantum computer could change.</p>
          </div>
        </div>
        <div className={styles.cards}>
          {RISK_LEVELS.map((r) => (
            <div className={styles.card} key={r.tag}>
              <span className={`${styles.dot} ${styles[RISK_CLASS[r.cls]]}`}>{r.tag}</span>
              <h3>{r.h}</h3>
              <p>{r.p}</p>
            </div>
          ))}
        </div>
        <p className={styles.note}>The blockchain is public and permanent. Exposed keys are not something an attacker has to steal: they are already written down for anyone to read.</p>
      </div></section>

      <section className={`${styles.chap} ${styles.alt}`} id="threats"><div className={styles.wrap}>
        <div className={styles.chHd}>
          <div className={styles.num}>II</div>
          <div>
            <h2>Two threats, one answer</h2>
            <p>Quantum computers are the long-range danger. AI is the accelerant that makes any weakness faster to find and use.</p>
          </div>
        </div>
        <div className={styles.twin}>
          <figure className={styles.vig}>
            <img src="/film/img/machine.webp" alt="A gold quantum computer hanging like a chandelier over Renaissance scholars" loading="lazy" />
            <figcaption>THE MACHINE &middot; SCENE III</figcaption>
          </figure>
          <div>
            <div className={styles.card} style={{ marginBottom: 16 }}>
              <span className={styles.tag}>QUANTUM</span>
              <h3>A computer that works differently</h3>
              <p>A large enough quantum computer could work out a private key from its public key. No machine that size has been shown in public yet, but standards bodies and governments are already asking everyone to move to quantum-safe cryptography.</p>
            </div>
            <div className={styles.card}>
              <span className={styles.tag}>AI</span>
              <h3>Attacks at machine speed</h3>
              <p>AI can read the whole ledger, list every exposed wallet and act in seconds. When a weakness appears, there will be no time to react by hand. qrypto watches for AI-driven attack patterns as well as quantum ones.</p>
            </div>
            <p className={styles.note}>See the <a href="/intel">Intel feed</a> for what happened in December 2026, when AI-found weaknesses in some internet cryptography and a US security warning put this risk in the headlines.</p>
          </div>
        </div>
      </div></section>

      <section className={styles.chap} id="tools"><div className={styles.wrap}>
        <div className={styles.chHd}>
          <div className={styles.num}>III</div>
          <div>
            <h2>The four tools</h2>
            <p>Built to work together: find what is exposed, hear about trouble first, move fast, and stay informed.</p>
          </div>
        </div>
        <div className={styles.tools}>
          {TOOLS.map((t, i) => (
            <article className={styles.tool} key={t.title}>
              <div className={styles.ar}><img src={`/film/img/${t.img}.webp`} alt={t.alt} loading="lazy" /></div>
              <div>
                <span className={styles.rn}>{ROMAN[i]}</span>{' '}
                {t.img === 'lens' ? (
                  <Link className={styles.tag} href="/check">LIVE &middot; TRY IT</Link>
                ) : (
                  <span className={`${styles.tag} ${styles.soon}`}>COMING SOON</span>
                )}
                <h3>{t.title}</h3>
                <p>{t.body}</p>
              </div>
            </article>
          ))}
        </div>
      </div></section>

      <section className={`${styles.chap} ${styles.alt}`} id="move"><div className={styles.wrap}>
        <div className={styles.twin}>
          <div>
            <div className={styles.chHd}>
              <div className={styles.num}>IV</div>
              <div>
                <h2>Moving to safety, step by step</h2>
                <p>Blockchains are adding quantum-safe wallet types. qrypto does not invent new cryptography; it helps you use what your chain adopts, in the right order.</p>
              </div>
            </div>
            <ol className={styles.steps}>
              {MOVE_STEPS.map(([t, p], i) => (
                <li key={t}>
                  <span className={styles.rn}>{ROMAN[i]}</span>
                  <div><h3>{t}</h3><p>{p}</p></div>
                </li>
              ))}
            </ol>
          </div>
          <figure className={styles.vig} style={{ alignSelf: 'center' }}>
            <img src="/film/img/lattice.webp" alt="A scholar placing a glowing cobalt cube inside a gold lattice pavilion" loading="lazy" style={{ aspectRatio: '4/5' }} />
            <figcaption>THE LATTICE &middot; SCENE X</figcaption>
          </figure>
        </div>
      </div></section>

      <section className={styles.chap} id="for-teams"><div className={styles.wrap}>
        <div className={styles.teamsBox}>
          <span className={styles.teamsBadge}>{TEAMS_BADGE}</span>
          <div className={styles.twin}>
            <div>
              <div className={styles.chHd} style={{ marginBottom: 20 }}>
                <div className={styles.num}>V</div>
                <div><h2>For funds and exchanges</h2></div>
              </div>
              <p className={styles.note} style={{ margin: '0 0 18px' }}>{TEAMS_LEAD}</p>
              <div className={styles.teamsGrid} style={{ marginTop: 0 }}>
                {TEAMS_FEATURES.map((f) => <div key={f}>{f}</div>)}
              </div>
              <p className={styles.note}>How we work with you: {TEAMS_PROCESS.map((p, i) => <span key={p}><b>{p}</b>{i < TEAMS_PROCESS.length - 1 ? ' → ' : ''}</span>)}</p>
            </div>
            <TeamsForm />
          </div>
        </div>
      </div></section>

      <section className={styles.chap}><div className={styles.wrap}>
        <div className={styles.chHd}>
          <div className={styles.num}>VI</div>
          <div>
            <h2>What qrypto will never do</h2>
            <p>Security scams spike whenever there is fear in the market. If anyone claiming to be qrypto asks for any of these, it is not us.</p>
          </div>
        </div>
        <div className={styles.never}>
          {NEVER_DO.map(([b, s]) => <div key={b}><b>{b}</b><span>{s}</span></div>)}
        </div>
        <div className={styles.orn} aria-hidden="true"><CompassRose /></div>
      </div></section>
    </>
  );
}
