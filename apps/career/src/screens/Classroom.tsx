// Classroom start: opened from one link, #/class. Turns classroom mode on
// for this tab and offers ready-made examples.
import { useEffect } from 'react';
import { Logo, PoweredBy } from '../components/Logo';
import { EXAMPLES } from '../content/classroom';
import { setClassroom } from '../lib/classroom';
import { go } from '../lib/route';

export function Classroom() {
  useEffect(() => { setClassroom(true); }, []);
  return (
    <main className="screen classroom" id="main" tabIndex={-1}>
      <header className="top">
        <span className="brand"><Logo /></span>
        <PoweredBy />
      </header>
      <section className="card">
        <h1 className="h2">Classroom mode is on</h1>
        <p>Bigger type for a projector, a teacher prompt on each screen, and stories that move only when you tap.</p>
        <p className="muted">Nothing is collected. It turns off when this tab closes.</p>
      </section>
      <section className="card" aria-labelledby="ex-title">
        <h2 id="ex-title" className="h2">Start with an example</h2>
        <ul className="examples">
          {EXAMPLES.map((e) => <li key={e.hash}><button className="path" onClick={() => go(e.hash)}><span className="path-title">{e.label}</span></button></li>)}
        </ul>
      </section>
      <div className="thumb-zone">
        <button className="btn-accent" onClick={() => go('home')}>Start with the class’s own job</button>
        <button className="btn-ghost" onClick={() => { setClassroom(false); go('home'); }}>Turn classroom mode off</button>
      </div>
    </main>
  );
}
