// Story rings: unread stories first with a thick accent ring; watched ones
// move to the end with a thin gray ring. Each cover is the story's own color.
import { STORIES, STORY_BACKGROUNDS } from '../content/mango-stories';

export const coverOf = (id: string) => STORY_BACKGROUNDS[STORIES.findIndex((s) => s.id === id) % STORY_BACKGROUNDS.length];

export function StoryRings({ seen }: { seen: Set<string> }) {
  const ordered = [...STORIES].sort((a, b) => Number(seen.has(a.id)) - Number(seen.has(b.id)));
  return (
    <section aria-label="Mango Stories" className="rings">
      {ordered.map((s) => {
        const watched = seen.has(s.id);
        return (
          <a key={s.id} href={`#/story/${s.id}`} className={`ring${watched ? ' seen' : ''}`}>
            <span className="ring-art">
              <span className="ring-inner" aria-hidden="true" style={{ background: coverOf(s.id) }}>{s.emoji}</span>
            </span>
            <span className="ring-label">{s.ring}</span>
            <span className="sr-only">{watched ? ' (watched)' : ' (new)'}</span>
          </a>
        );
      })}
    </section>
  );
}
