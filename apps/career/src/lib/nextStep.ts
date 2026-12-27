// Your next step: exactly one card per result, picked by the blueprint rule.
//   Gap below zero      -> paths: related jobs that pay more here.
//   Gap fine, AI high   -> one skill to build.
//   Otherwise           -> questions to ask an employer about hours and training.
import { roundTo100 } from './math';
import { picture, pickPay, type Amount, type Household, type TopCode } from './picture';
import type { WageFiles } from './placeData';
import type { JobFile, Level } from './snapshot';

export interface PathOption { soc: string; title: string; education: string | null; median: Amount; gain: number; closes: boolean }

/**
 * Related jobs with a higher local median, sorted by pay gain. Pay must be the
 * related job's own figure (metro, state or national), never a job-family guess.
 */
export function paths(related: JobFile['related'], files: WageFiles, h: Household, top: TopCode, baseMedian: number, budget: number | null, limit = 3): PathOption[] {
  const out: PathOption[] = [];
  const seen = new Set<string>();
  for (const [soc, title, code, education] of related) {
    if (!code || seen.has(code)) continue;
    seen.add(code);
    const pay = pickPay(code, files);
    if (!pay || pay.level === 'family') continue;
    const p = picture(pay.wage, budget ?? 0, h, top);
    if (!p) continue;
    const gain = p.median.value - baseMedian;
    if (roundTo100(gain) <= 0) continue;
    out.push({ soc, title, education, median: p.median, gain, closes: budget !== null && p.median.value >= budget });
  }
  return out.sort((a, b) => b.gain - a.gain).slice(0, limit);
}

export type NextStep =
  | { kind: 'paths'; options: PathOption[]; story: string }
  | { kind: 'skill'; task: string; uses: 'assist' | 'human'; story: string }
  | { kind: 'questions'; questions: string[]; story: string };

export const QUESTIONS = [
  'How many hours a week can I count on? Do they change by season?',
  'Is there paid training? What can it lead to here?',
  'When is pay reviewed, and what earns a raise?',
  'What tools or AI does the team use, and will I be trained on them?',
];

/** One skill: a core task where people use AI to help, else a core task with little AI use. */
export function skillFor(job: JobFile): { task: string; uses: 'assist' | 'human' } | null {
  const core = job.tasks.filter((t) => t[1]);
  const assist = core.find((t) => t[2] && t[3] === 'assist');
  if (assist) return { task: assist[0], uses: 'assist' };
  const human = core.find((t) => !t[2]);
  return human ? { task: human[0], uses: 'human' } : null;
}

/**
 * gap: the headline gap (null when there is no place or no pay).
 * options: paths(...) for this job, used only when the gap is below zero.
 */
export function nextStep(gap: number | null, level: Level | null, job: JobFile, options: PathOption[]): NextStep {
  if (gap !== null && gap < 0 && options.length) return { kind: 'paths', options, story: 'moving-up' };
  if ((gap === null || gap >= 0) && level === 'high') {
    const skill = skillFor(job);
    if (skill) return { kind: 'skill', ...skill, story: 'ai-at-work' };
  }
  return { kind: 'questions', questions: QUESTIONS, story: 'ask-employer' };
}
