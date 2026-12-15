import { STORIES } from '../content/mango-stories';

export function StoryRings({ seen }: { seen: Set<string> }) {
  return (
    <section aria-label="Mango Stories" className="rings">
      {STORIES.map((s) => (
        <a key={s.id} href={`#/story/${s.id}`} className={`ring${seen.has(s.id) ? ' seen' : ''}`}>
          <span className="ring-art"><span className="ring-inner" aria-hidden="true">{s.emoji}</span></span>
          <span className="ring-label">{s.ring}</span>
          <span className="sr-only">{seen.has(s.id) ? ' (watched)' : ''}</span>
        </a>
      ))}
    </section>
  );
}
