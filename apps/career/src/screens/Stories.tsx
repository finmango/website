import { TeacherPrompt } from '../components/TeacherPrompt';
import { coverOf } from '../components/StoryRings';
import { STORIES } from '../content/mango-stories';

export function Stories({ seen }: { seen: Set<string> }) {
  return (
    <main className="screen" id="main" tabIndex={-1}>
      <header className="top"><h1>Stories</h1></header>
      <p className="muted lead">Two-minute lessons. Tap to start.</p>
      <TeacherPrompt id="stories" />
      <ul className="story-grid">
        {[...STORIES].sort((a, b) => Number(seen.has(a.id)) - Number(seen.has(b.id))).map((s) => (
          <li key={s.id}>
            <a href={`#/story/${s.id}`} className="story-tile" style={{ background: coverOf(s.id) }}>
              <span className="story-tile-top">
                <span className="story-tile-emoji" aria-hidden="true">{s.emoji}</span>
                {!seen.has(s.id) && <span className="new-pill">New</span>}
              </span>
              <span className="story-tile-title">{s.title}</span>
              <span className="story-tile-meta">{s.cards.length} cards{seen.has(s.id) ? ' · Watched' : ''}{s.sample ? ' · Sample' : ''}</span>
            </a>
          </li>
        ))}
      </ul>
    </main>
  );
}
