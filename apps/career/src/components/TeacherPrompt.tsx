import { PROMPTS, type PromptId } from '../content/classroom';
import { useClassroom } from '../lib/classroom';

/** A teacher prompt card, shown only in classroom mode. */
export function TeacherPrompt({ id }: { id: PromptId }) {
  const on = useClassroom();
  if (!on) return null;
  return (
    <aside className="teacher-prompt" aria-label="Teacher prompt">
      <span className="teacher-label">🍎 Teacher prompt</span>
      <p>{PROMPTS[id]}</p>
    </aside>
  );
}
