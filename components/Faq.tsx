import { FAQ } from '@/lib/content';

export default function Faq() {
  return (
    <section className="band"><div className="wrap faqwrap">
      <h2 className="rv">Questions, answered simply.</h2>
      <div className="rv d1">
        {FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
      </div>
    </div></section>
  );
}
