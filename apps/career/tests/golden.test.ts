// Golden tests: the built data must reproduce the sourced numbers in the
// SEED deck (BLS OEWS, May 2025). Run after `npm run data:build`:
//   npm run test:golden
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { yearlyPay } from '../src/lib/math';
import type { WageFile } from '../data-pipeline/wages';
import type { BudgetFile } from '../data-pipeline/budgets';
import type { PlaceEntry } from '../data-pipeline/places';
import { AI_LIMIT, snapshot, type JobFile } from '../src/lib/snapshot';

const DATA = path.join(__dirname, '..', 'public', 'data');
const read = <T>(rel: string): T => {
  const file = path.join(DATA, rel);
  if (!fs.existsSync(file)) throw new Error(`${rel} is not built yet: add the raw files and run npm run data:build`);
  return JSON.parse(fs.readFileSync(file, 'utf8')) as T;
};

const LAS_VEGAS = '29820';
const SAN_FRANCISCO = '41860';
const GOLDEN: [string, string, string, number, number][] = [
  [LAS_VEGAS, '35-0000', 'Food preparation and serving', 18.41, 38292.8],
  [LAS_VEGAS, '15-0000', 'Computer and mathematical', 47.47, 98737.6],
  [SAN_FRANCISCO, '35-0000', 'Food preparation and serving', 22.91, 47652.8],
  [SAN_FRANCISCO, '43-0000', 'Office and administrative support', 32.96, 68556.8],
  [SAN_FRANCISCO, '15-0000', 'Computer and mathematical', 80.51, 167460.8],
];

describe('golden wages (BLS OEWS, May 2025)', () => {
  it.each(GOLDEN)('metro %s, %s (%s)', (area, soc, _name, hourly, yearly) => {
    const f = read<WageFile>(`wages/${area}.json`);
    expect(f.year).toBe(2025);
    const mean = f.occ[soc]?.h?.[0];
    expect(mean).toBe(hourly);
    expect(yearlyPay(mean as number, 40)).toBe(yearly);
  });
});

describe('each place loads only the data it needs', () => {
  const find = (name: string, st: string) => read<PlaceEntry[]>(`places/${name[0].toLowerCase()}.json`).find((e) => e[0] === name && e[1] === st)!;

  it.each([
    ['Las Vegas', 'NV', LAS_VEGAS],
    ['San Francisco', 'CA', SAN_FRANCISCO],
    ['Akron', 'OH', '10420'],
  ])('%s, %s -> one place shard, one wage file, one budget file', (name, st, metro) => {
    const place = find(name, st);
    expect(place[4]).toBe(metro);
    expect(read<WageFile>(`wages/${place[4]}.json`).occ['00-0000']).toBeDefined();
    const budgets = read<BudgetFile>(`budgets/${place[2].slice(0, 2)}.json`);
    expect(Object.keys(budgets.counties[place[2]].total)).toHaveLength(10);
  });

  it('a county outside any metro falls back to statewide pay', () => {
    const place = find('Esmeralda County', 'NV');
    expect(place[4]).toBeNull();
    expect(read<WageFile>('wages/st-32.json').kind).toBe('state');
  });

  it('no wage or budget file is bigger than 150 KB', () => {
    for (const dir of ['wages', 'budgets', 'places']) {
      for (const f of fs.readdirSync(path.join(DATA, dir))) {
        expect(fs.statSync(path.join(DATA, dir, f)).size, `${dir}/${f}`).toBeLessThan(150_000);
      }
    }
  });
});

describe('AI snapshot data (O*NET + Anthropic Economic Index)', () => {
  const jobs = fs.existsSync(path.join(DATA, 'jobs')) ? fs.readdirSync(path.join(DATA, 'jobs')) : [];

  it('every job with task data gives two task groups, a count and a two-sentence summary', () => {
    expect(jobs.length).toBeGreaterThan(800);
    let withTasks = 0;
    for (const f of jobs) {
      const job = read<JobFile>(`jobs/${f}`);
      const s = snapshot(job);
      expect(s.used.length + s.little.length, f).toBe(job.tasks.length);
      if (!job.tasks.length) { expect(s.summary).toMatch(/do not have a task list/); continue; }
      expect(s.summary.split(/(?<=\.)\s/), f).toHaveLength(2);
      withTasks++;
    }
    expect(withTasks).toBeGreaterThan(700);
    expect(AI_LIMIT).toMatch(/not that the job is going away/);
  });

  it('software developers show more AI use than restaurant cooks', () => {
    const dev = snapshot(read<JobFile>('jobs/15-1252.json'));
    const cook = snapshot(read<JobFile>('jobs/35-2014.json'));
    expect(dev.share).toBeGreaterThan(cook.share);
    expect(dev.level).toBe('high');
  });

  it('the job index finds common nicknames', () => {
    const index = read<[string, string, number][]>('job-index.json');
    for (const [name, soc] of [['Line Cook', '35-2014'], ['Certified Nursing Assistant (CNA)', '31-1131'], ['Baristas', '35-3023'], ['Software Engineer', '15-1252']]) {
      expect(index.some((e) => e[0].toLowerCase() === name.toLowerCase() && e[1] === soc), name).toBe(true);
    }
  });
});
