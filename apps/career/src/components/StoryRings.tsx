// Story rings: unread stories first with an accent ring; watched ones move to
// the end with a thin gray ring. Each ring holds the story's line drawing.
import { STORIES } from '../content/mango-stories';
import { Icon } from './Icon';

export function StoryRings({ seen }: { seen: Set<string> }) {
  const ordered = [...STORIES].sort((a, b) => Number(seen.has(a.id)) - Number(seen.has(b.id)));
  return (
    <section aria-label="Mango Stories" className="rings">
      {ordered.map((s) => {
        const watched = seen.has(s.id);
        return (
          <a key={s.id} href={`#/story/${s.id}`} className={`ring${watched ? ' seen' : ''}`}>
            <span className="ring-art">
              <span className="ring-inner"><Icon name={s.icon} size={28} stroke={1.6} /></span>
            </span>
            <span className="ring-label">{s.ring}</span>
            <span className="sr-only">{watched ? ' (watched)' : ' (new)'}</span>
          </a>
        );
      })}
    </section>
  );
}
