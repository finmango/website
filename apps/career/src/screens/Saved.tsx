import { useState } from 'react';
import { Icon } from '../components/Icon';
import { readSaved, resultHash, toggleSaved } from '../lib/saved';

export function Saved() {
  const [list, setList] = useState(readSaved);
  return (
    <main className="screen" id="main" tabIndex={-1}>
      <header className="title-row"><h1 className="large-title">Saved</h1></header>
      {list.length === 0 ? (
        <section className="cell empty">
          <span className="empty-icon"><Icon name="saved" size={44} stroke={1.4} /></span>
          <h2>Nothing saved yet</h2>
          <p className="muted">Results you save stay on this phone only. No account needed.</p>
        </section>
      ) : (
        <ul className="list">
          {list.map((r) => (
            <li key={`${r.soc}-${r.job}-${r.place}`} className="row is-static">
              <a href={`#/${resultHash(r)}`} className="row-main" style={{ textDecoration: 'none' }}>
                <span className="row-title strong">{r.job}</span>
                {r.placeText && <span className="row-sub">{r.placeText}</span>}
              </a>
              <button className="link-btn danger" onClick={() => { toggleSaved(r); setList(readSaved()); }} aria-label={`Remove ${r.job}`}>Remove</button>
            </li>
          ))}
        </ul>
      )}
      <p className="fine">Saved on this phone only. <a href="#/notes">Data notes</a></p>
    </main>
  );
}
