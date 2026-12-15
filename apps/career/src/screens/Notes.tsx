// Data notes: every source, its year and its limits, in plain words, plus how
// the numbers are worked out. "Made by FinMango" appears here.
import { PoweredBy } from '../components/Logo';
import { Icon } from '../components/Icon';
import { SourceEntry, useMeta } from '../components/SourceSheet';
import { AI_LEVELS } from '../config';
import { go } from '../lib/route';
import type { SourceId } from '../lib/sources';

const ORDER: SourceId[] = ['oews', 'epi', 'onet', 'aei', 'census-places', 'omb-metros'];
const pct = (n: number) => `${Math.round(n * 100)}%`;

export function Notes() {
  const meta = useMeta();
  return (
    <main className="screen notes" id="main" tabIndex={-1}>
      <header className="top">
        <button className="icon-btn" onClick={() => (history.length > 1 ? history.back() : go('home'))} aria-label="Back"><Icon name="back" /></button>
        <span className="top-title">Data notes</span>
        <span style={{ width: 44 }} />
      </header>

      <section className="card">
        <h1 className="h2">Where every number comes from</h1>
        <p>Everything in NextStep comes from public data. Here is each source, its year, and what it does not show.</p>
      </section>

      <section className="card" aria-labelledby="math-title">
        <h2 id="math-title" className="h2">How we work it out</h2>
        <ul className="notes-list">
          <li><b>Yearly pay</b> is hourly pay × hours a week × 52. At 40 hours that is 2,080 hours, the way BLS does it.</li>
          <li><b>The gap</b> is yearly pay minus the basic budget for your household in your county.</li>
          <li><b>The lower end</b> is the 25th percentile: one in four workers earn less. It is not starting pay.</li>
          <li><b>Pay</b> is for your metro area, or your state outside a metro. If BLS has no figure there, we use your state, then national pay when we have it, then the whole job family, and say so.</li>
          <li><b>AI use</b> counts a task when people used Claude for it, and at least 1 in 10 of those chats were for work.</li>
          <li><b>AI level</b> compares with all jobs: under {pct(AI_LEVELS.lowBelow)} of tasks is less than most, {pct(AI_LEVELS.highFrom)} or more is more than most.</li>
          <li><b>Your next step:</b> pay falls short, we show related jobs that pay more here. Pay covers it and AI use is high, one skill to build. Otherwise, questions for an employer.</li>
          <li>Money is rounded to the nearest $100.</li>
        </ul>
      </section>

      <section className="card" aria-labelledby="src-title">
        <h2 id="src-title" className="h2">Sources</h2>
        {ORDER.map((id) => <SourceEntry key={id} id={id} meta={meta} />)}
      </section>

      <section className="card" aria-labelledby="priv-title">
        <h2 id="priv-title" className="h2">Your privacy</h2>
        <p>No account. What you type stays in the link and on this phone, and is never sent to us. Saved results stay in this browser only.</p>
      </section>

      <footer className="made-by">
        <span>Made by FinMango, a nonprofit.</span>
        <PoweredBy />
        {meta?.built && <span className="fine">Data built {meta.built}.</span>}
      </footer>
    </main>
  );
}
