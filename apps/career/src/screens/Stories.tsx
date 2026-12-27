// Stories: a list, like Podcasts. A blue dot marks one you have not watched.
import { Icon } from '../components/Icon';
import { TeacherPrompt } from '../components/TeacherPrompt';
import { STORIES } from '../content/mango-stories';

export function Stories({ seen }: { seen: Set<string> }) {
  return (
    <main className="screen" id="main" tabIndex={-1}>
      <header className="title-row"><h1 className="large-title">Stories</h1></header>
      <p className="lead">Short lessons on pay, budgets and AI at work.</p>
      <TeacherPrompt id="stories" />
      <ul className="list">
        {[...STORIES].sort((a, b) => Number(seen.has(a.id)) - Number(seen.has(b.id))).map((s) => {
          const watched = seen.has(s.id);
          return (
            <li key={s.id}>
              <a href={`#/story/${s.id}`} className="row">
                {watched ? <span className="dot-space" /> : <span className="unread-dot" />}
                <span className="story-thumb"><Icon name={s.icon} size={28} stroke={1.6} /></span>
                <span className="row-main">
                  <span className="row-title strong">{s.title}</span>
                  <span className="row-sub">{s.cards.length} cards{watched ? ' · Watched' : ' · New'}{s.sample ? ' · Draft' : ''}</span>
                </span>
                <span className="chev"><Icon name="next" size={16} stroke={2.4} /></span>
              </a>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
