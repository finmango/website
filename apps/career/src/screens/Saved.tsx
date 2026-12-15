import { useState } from 'react';
import { readSaved, resultHash, toggleSaved } from '../lib/saved';

export function Saved() {
  const [list, setList] = useState(readSaved);
  return (
    <main className="screen" id="main" tabIndex={-1}>
      <header className="top"><h1>Saved</h1></header>
      {list.length === 0 ? (
        <section className="card empty">
          <div className="empty-emoji" aria-hidden="true">🔖</div>
          <h2>Nothing saved yet</h2>
          <p className="muted">Results you save stay on this phone only. No account needed.</p>
        </section>
      ) : (
        <ul className="saved-list">
          {list.map((r) => (
            <li key={`${r.soc}-${r.job}-${r.place}`} className="card saved-item">
              <a href={`#/${resultHash(r)}`}>
                <strong>{r.job}</strong>
                {r.placeText && <span className="muted">{r.placeText}</span>}
              </a>
              <button className="link-btn" onClick={() => { toggleSaved(r); setList(readSaved()); }} aria-label={`Remove ${r.job}`}>Remove</button>
            </li>
          ))}
        </ul>
      )}
      <p className="fine">Saved on this phone only. <a href="#/notes">Data notes</a></p>
    </main>
  );
}
