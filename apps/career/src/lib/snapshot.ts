// AI snapshot math and words. "X of Y tasks" with observed AI use, a level
// compared with all jobs, and a two-sentence summary in plain words.
import { AI_LEVELS } from '../config';

export type AiTag = 'assist' | 'auto' | null;
/** [task text, core task?, AI observed?, assist/auto tag] — as built by data-pipeline/jobs.ts */
export type TaskEntry = [string, boolean, boolean, AiTag];

export interface JobFile {
  soc: string;
  title: string;
  about: string;
  education: string | null;
  zone: number | null;
  tasks: TaskEntry[];
  /** [soc, title, BLS pay code or null, typical education or null] */
  related: [string, string, string | null, string | null][];
  /** BLS pay code: [code], [code, wider BLS title], or null when BLS has no pay. */
  pay?: [string] | [string, string] | null;
}

export type Level = 'low' | 'medium' | 'high';

export interface Snapshot {
  used: TaskEntry[];
  little: TaskEntry[];
  x: number;
  y: number;
  share: number;
  level: Level | null;
  summary: string;
}

export const LEVEL_WORDS: Record<Level, string> = {
  low: 'less than most jobs',
  medium: 'about the same as most jobs',
  high: 'more than most jobs',
};

export function level(share: number): Level {
  if (share < AI_LEVELS.lowBelow) return 'low';
  if (share >= AI_LEVELS.highFrom) return 'high';
  return 'medium';
}

/** The plain-words limit, shown with every snapshot. */
export const AI_LIMIT =
  'This counts how people use Claude, one AI tool among many. AI use on a task means the task is changing. It does not mean the job is going away.';

export function snapshot(job: JobFile): Snapshot {
  const used = job.tasks.filter((t) => t[2]);
  const little = job.tasks.filter((t) => !t[2]);
  const x = used.length;
  const y = job.tasks.length;
  if (y === 0) {
    return { used, little, x, y, share: 0, level: null, summary: 'We do not have a task list for this job yet, so we cannot show how AI is changing it.' };
  }
  const share = x / y;
  const lv = level(share);
  const first = x === 0
    ? `We found little AI use in this job's ${y} tasks so far, ${LEVEL_WORDS[lv]}.`
    : `AI is already used for ${x} of ${y} tasks in this job, ${LEVEL_WORDS[lv]}.`;
  const assist = used.filter((t) => t[3] === 'assist').length;
  const auto = used.filter((t) => t[3] === 'auto').length;
  let second: string;
  if (x === 0) second = 'For now, this work still leans on people.';
  else if (assist + auto < 2) second = 'AI handles parts of the work, and people do the rest.';
  else if (assist > auto * 1.5) second = 'Most of the time, people use AI to help them do the work.';
  else if (auto > assist * 1.5) second = 'Often, people hand the whole task to AI.';
  else second = 'Sometimes AI helps, and sometimes people hand it the whole task.';
  return { used, little, x, y, share, level: lv, summary: `${first} ${second}` };
}

export const TAG_WORDS: Record<'assist' | 'auto', string> = { assist: 'AI helps', auto: 'AI does it' };
