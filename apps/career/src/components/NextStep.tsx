// Your next step: one group, picked by the rule in lib/nextStep.ts, plus the
// Mango Story that fits.
import { storyById } from '../content/mango-stories';
import { money } from '../lib/format';
import type { NextStep as Step } from '../lib/nextStep';
import { go } from '../lib/route';
import { Icon } from './Icon';
import { InfoButton } from './SourceSheet';

const Chev = () => <span className="chev"><Icon name="next" size={16} stroke={2.4} /></span>;

export function NextStep({ step, open }: { step: Step; open: (soc: string, title: string) => void }) {
  const story = storyById(step.story);
  return (
    <section className="group next" aria-labelledby="next-title">
      <div className="group-head">
        <h2 id="next-title" className="group-title">Your next step</h2>
        {step.kind === 'paths' && <InfoButton ids={['onet', 'oews']} label="paths" />}
      </div>

      {step.kind === 'paths' && (
        <>
          <p className="next-lead">Related jobs that pay more here. They use many of the same skills.</p>
          <ul className="list paths">
            {step.options.map((o) => (
              <li key={o.soc}>
                <button className="row path" onClick={() => open(o.soc, o.title)}>
                  <span className="row-main">
                    <span className="row-title strong">{o.title}</span>
                    <span className="row-sub"><b>+{money(o.gain)}</b> a year · median {money(o.median.value)}{o.median.atLeast ? '+' : ''}</span>
                    {o.education && <span className="row-sub">Usually: {o.education}</span>}
                    {o.closes && <span className="covers-note">Covers your budget</span>}
                  </span>
                  <Chev />
                </button>
              </li>
            ))}
          </ul>
          {!step.options.some((o) => o.closes) && <p className="foot">These narrow the gap. None covers the budget on its own yet.</p>}
        </>
      )}

      {step.kind === 'skill' && (
        <>
          <p className="next-lead">{step.uses === 'assist' ? 'Pay covers the budget, and AI use is high. Get good at using AI for one task:' : 'Pay covers the budget, and AI use is high. Grow a part of the job where AI is used little so far:'}</p>
          <div className="cell"><p className="skill-task">{step.task}</p></div>
        </>
      )}

      {step.kind === 'questions' && (
        <>
          <p className="next-lead">Ask an employer about hours and training before you say yes.</p>
          <ol className="list questions">{step.questions.map((q) => <li key={q} className="row">{q}</li>)}</ol>
        </>
      )}

      {story && (
        <div className="list">
          <button className="row story-link" onClick={() => go(`story/${story.id}`)}>
            <span className="ring-art" aria-hidden="true"><span className="ring-inner"><Icon name={story.icon} size={20} stroke={1.7} /></span></span>
            <span className="row-main"><span className="row-sub">Watch the story</span><span className="row-title strong">{story.title}</span></span>
            <Chev />
          </button>
        </div>
      )}
    </section>
  );
}
