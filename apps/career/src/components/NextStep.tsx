// Your next step: one card, picked by the rule in lib/nextStep.ts, plus the
// Mango Story that fits.
import { storyById } from '../content/mango-stories';
import { money } from '../lib/format';
import type { NextStep as Step } from '../lib/nextStep';
import { go } from '../lib/route';
import { InfoButton } from './SourceSheet';
import { coverOf } from './StoryRings';

export function NextStep({ step, open }: { step: Step; open: (soc: string, title: string) => void }) {
  const story = storyById(step.story);
  return (
    <section className="card next" aria-labelledby="next-title">
      <div className="card-head">
        <h2 id="next-title" className="h2">Your next step</h2>
        {step.kind === 'paths' && <InfoButton ids={['onet', 'oews']} label="paths" />}
      </div>

      {step.kind === 'paths' && (
        <>
          <p className="next-lead">Related jobs that pay more here. Your skills carry over.</p>
          <ul className="paths">
            {step.options.map((o) => (
              <li key={o.soc}>
                <button className="path" onClick={() => open(o.soc, o.title)}>
                  <span className="path-title">{o.title}</span>
                  <span className="path-pay"><b>+{money(o.gain)}</b> a year · median {money(o.median.value)}{o.median.atLeast ? '+' : ''}</span>
                  <span className="path-meta">
                    {o.education && <span className="chip">🎓 {o.education}</span>}
                    {o.closes && <span className="tag tag-covers">Covers your budget</span>}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {!step.options.some((o) => o.closes) && <p className="fine-left">These narrow the gap. None covers the budget on its own yet.</p>}
        </>
      )}

      {step.kind === 'skill' && (
        <>
          <p className="next-lead">{step.uses === 'assist' ? 'Pay covers the budget, and AI use is high. Get good at using AI for one task:' : 'Pay covers the budget, and AI use is high. Grow a part of the job where AI is used little so far:'}</p>
          <p className="skill-task">{step.task}</p>
        </>
      )}

      {step.kind === 'questions' && (
        <>
          <p className="next-lead">Ask an employer about hours and training before you say yes.</p>
          <ol className="questions">{step.questions.map((q) => <li key={q}>{q}</li>)}</ol>
        </>
      )}

      {story && (
        <button className="story-link" onClick={() => go(`story/${story.id}`)}>
          <span className="ring-art" aria-hidden="true"><span className="ring-inner" style={{ background: coverOf(story.id) }}>{story.emoji}</span></span>
          <span><span className="muted">Watch the story</span><b>{story.title}</b></span>
        </button>
      )}
    </section>
  );
}
