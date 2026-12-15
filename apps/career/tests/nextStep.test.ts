// Your next step: exactly one card, picked by the blueprint rule.
import { describe, expect, it } from 'vitest';
import { STORIES, storyById } from '../src/content/mango-stories';
import { nextStep, paths, skillFor } from '../src/lib/nextStep';
import { DEFAULT_HOUSEHOLD, type OccWage, type WageFile } from '../src/lib/picture';
import type { WageFiles } from '../src/lib/placeData';
import type { JobFile, TaskEntry } from '../src/lib/snapshot';

const TOP = { hourly: 115, yearly: 239200 };
const w = (median: number): OccWage => ({ h: [median, median - 4, median - 2, median, median + 2, median + 4] });
const metro: WageFile = { area: '10420', title: 'Akron, OH', kind: 'metro', year: 2025, occ: { '35-2014': w(17), '35-1011': w(25), '51-3011': w(18), '35-2021': w(15), '35-0000': w(16) } };
const files: WageFiles = { metro, state: null, national: null };
const job = (tasks: TaskEntry[] = [], related: JobFile['related'] = []): JobFile => ({ soc: '35-2014', title: 'Cooks', about: '', education: null, zone: null, tasks, related });

const related: JobFile['related'] = [
  ['35-2021', 'Food Preparation Workers', '35-2021', 'High school diploma or GED'],
  ['51-3011', 'Bakers', '51-3011', null],
  ['35-1011', 'Chefs and Head Cooks', '35-1011', "Associate's degree"],
  ['35-2013', 'Cooks, Private Household', '35-2013', null], // no pay here: never a job-family guess
  ['55-1011', 'Military', null, null],
];

describe('paths', () => {
  it('keeps related jobs with a higher local median, sorted by pay gain', () => {
    const p = paths(related, files, DEFAULT_HOUSEHOLD, TOP, 17 * 2080, 40000);
    expect(p.map((o) => o.soc)).toEqual(['35-1011', '51-3011']);
    expect(p[0].gain).toBe((25 - 17) * 2080);
    expect(p[0].closes).toBe(true); // $52,000 >= $40,000
    expect(p[1].closes).toBe(false); // $37,440
    expect(p[0].education).toBe("Associate's degree");
  });
  it('limits the list', () => {
    expect(paths(related, files, DEFAULT_HOUSEHOLD, TOP, 0, null, 1)).toHaveLength(1);
  });
});

describe('the next step rule', () => {
  const core = (text: string, ai: boolean, tag: 'assist' | 'auto' | null = null): TaskEntry => [text, true, ai, tag];
  const tasks = [core('Write menus', true, 'auto'), core('Plan orders', true, 'assist'), core('Cook food', false)];
  const opts = paths(related, files, DEFAULT_HOUSEHOLD, TOP, 17 * 2080, 40000);

  it('gap below zero shows paths and the moving-up story', () => {
    const s = nextStep(-5000, 'low', job(tasks), opts);
    expect(s.kind).toBe('paths');
    expect(s.story).toBe('moving-up');
  });
  it('gap below zero with no better-paying related job asks about hours and training', () => {
    expect(nextStep(-5000, 'high', job(tasks), []).kind).toBe('questions');
  });
  it('gap fine and AI use high shows one skill: a task where AI helps first', () => {
    const s = nextStep(3000, 'high', job(tasks), opts);
    expect(s).toMatchObject({ kind: 'skill', task: 'Plan orders', uses: 'assist', story: 'ai-at-work' });
  });
  it('with no task AI helps on, the skill is a task with little AI use', () => {
    expect(skillFor(job([core('Write menus', true, 'auto'), core('Cook food', false)]))).toEqual({ task: 'Cook food', uses: 'human' });
  });
  it('otherwise shows questions to ask an employer', () => {
    const s = nextStep(3000, 'medium', job(tasks), opts);
    expect(s.kind).toBe('questions');
    if (s.kind === 'questions') expect(s.questions.join(' ')).toMatch(/hours.*training/);
  });
  it('with no place yet, high AI use still gets a skill', () => {
    expect(nextStep(null, 'high', job(tasks), []).kind).toBe('skill');
  });
  it('every next step names a story that exists', () => {
    for (const s of [nextStep(-1, 'low', job(tasks), opts), nextStep(1, 'high', job(tasks), []), nextStep(1, 'low', job(), [])]) {
      expect(storyById(s.story), s.story).toBeDefined();
    }
  });
});

describe('Mango Stories', () => {
  it('there are eight, each with 5 to 8 cards of one short idea and one action', () => {
    expect(STORIES).toHaveLength(8);
    expect(new Set(STORIES.map((s) => s.id)).size).toBe(8);
    for (const s of STORIES) {
      expect(s.cards.length, s.id).toBeGreaterThanOrEqual(5);
      expect(s.cards.length, s.id).toBeLessThanOrEqual(8);
      for (const c of s.cards) expect(c.body.split(/\s+/).length, `${s.id}: ${c.title}`).toBeLessThanOrEqual(25);
      expect(s.action.label.length).toBeGreaterThan(0);
    }
  });
});
