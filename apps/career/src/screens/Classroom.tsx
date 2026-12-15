// Classroom start: opened from one link, #/class. Turns classroom mode on
// for this tab and offers ready-made examples.
import { useEffect } from 'react';
import { Icon } from '../components/Icon';
import { Logo, PoweredBy } from '../components/Logo';
import { EXAMPLES } from '../content/classroom';
import { setClassroom } from '../lib/classroom';
import { go } from '../lib/route';

export function Classroom() {
  useEffect(() => { setClassroom(true); }, []);
  return (
    <main className="screen classroom" id="main" tabIndex={-1}>
      <header className="title-row">
        <span className="large-title"><Logo size={36} /></span>
        <PoweredBy />
      </header>
      <section className="group" aria-labelledby="class-title">
        <h1 id="class-title" className="group-title">Classroom mode is on</h1>
        <div className="cell"><p>Bigger type for a projector, a teacher prompt on each screen, and stories that move only when you tap.</p></div>
        <p className="foot">Nothing is collected. It turns off when this tab closes.</p>
      </section>
      <section className="group" aria-labelledby="ex-title">
        <h2 id="ex-title" className="group-title">Start with an example</h2>
        <ul className="list">
          {EXAMPLES.map((e) => (
            <li key={e.hash}>
              <button className="row" onClick={() => go(e.hash)}>
                <span className="row-main">{e.label}</span>
                <span className="chev"><Icon name="next" size={16} stroke={2.4} /></span>
              </button>
            </li>
          ))}
        </ul>
      </section>
      <div className="thumb-zone">
        <button className="btn-primary" onClick={() => go('home')}>Start with the class’s own job</button>
        <button className="link-btn" style={{ alignSelf: 'center' }} onClick={() => { setClassroom(false); go('home'); }}>Turn classroom mode off</button>
      </div>
    </main>
  );
}
