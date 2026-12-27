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
import { DEFAULT_HOUSEHOLD, picture, pickPay, type WageFile as AppWageFile } from '../src/lib/picture';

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
  const find = (name: string, st: string) => read<PlaceEntry[]>(`places/${name.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 2)}.json`).find((e) => e[0] === name && e[1] === st)!;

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

// New budget tests from the EPI file (2026 edition, 2025 dollars), as the
// blueprint asks: values copied by hand from fbc_data_2026.xlsx, sheet County.
const EPI: [string, string, string, number][] = [
  ['32003', 'Clark County, NV', '1p0c', 51409],
  ['32003', 'Clark County, NV', '2p2c', 118519],
  ['06075', 'San Francisco County, CA', '1p0c', 74229],
  ['06075', 'San Francisco County, CA', '2p2c', 220468],
  ['39153', 'Summit County, OH', '1p0c', 42762],
  ['39153', 'Summit County, OH', '2p2c', 106340],
];

describe('golden budgets (EPI Family Budget Calculator)', () => {
  it.each(EPI)('%s %s %s', (fips, _name, family, total) => {
    const f = read<BudgetFile>(`budgets/${fips.slice(0, 2)}.json`);
    expect(f.year).toBe(2026);
    expect(f.dollars).toBe(2025);
    expect(f.counties[fips].total[family as '1p0c']).toBe(total);
  });

  it('Las Vegas food prep at the mean, 1 adult in Clark County: $13,116.20 short', () => {
    const wage = read<WageFile>(`wages/${LAS_VEGAS}.json`).occ['35-0000'];
    const p = picture({ h: [wage.h![0], null, null, wage.h![0], null, null] }, 51409, DEFAULT_HOUSEHOLD, { hourly: 115, yearly: 239200 })!;
    expect(p.median.value).toBe(38292.8);
    expect(p.gapMedian).toBe(-13116.2);
  });
});

describe('any job in any county returns a gap', () => {
  it('every county has a budget, and every job with a BLS pay code gets pay there', () => {
    const counties = new Map<string, string | null>();
    for (const f of fs.readdirSync(path.join(DATA, 'places'))) for (const e of read<PlaceEntry[]>(`places/${f}`)) counties.set(e[2], e[4]);
    expect(counties.size).toBeGreaterThan(3100);
    const codes = fs.readdirSync(path.join(DATA, 'jobs')).map((f) => read<JobFile>(`jobs/${f}`).pay).filter((p): p is [string] => !!p).map((p) => p[0]);
    expect(codes.length).toBeGreaterThan(840);
    const files = new Map<string, AppWageFile | null>();
    const wage = (area: string) => {
      if (!files.has(area)) files.set(area, fs.existsSync(path.join(DATA, `wages/${area}.json`)) ? read<AppWageFile>(`wages/${area}.json`) : null);
      return files.get(area)!;
    };
    const budgets = new Map<string, BudgetFile>();
    const levels: Record<string, number> = {};
    for (const [fips, metro] of counties) {
      const st = fips.slice(0, 2);
      if (!budgets.has(st)) budgets.set(st, read<BudgetFile>(`budgets/${st}.json`));
      const budget = budgets.get(st)!.counties[fips]?.total['1p0c'] ?? 0;
      expect(budget, `budget for ${fips}`).toBeGreaterThan(0);
      for (const code of codes) {
        const pay = pickPay(code, { metro: metro ? wage(metro) : null, state: wage(`st-${st}`), national: wage('us') });
        expect(pay, `${code} in ${fips}`).not.toBeNull();
        levels[pay!.level] = (levels[pay!.level] ?? 0) + 1;
        expect(picture(pay!.wage, budget, DEFAULT_HOUSEHOLD, { hourly: 115, yearly: 239200 }), `${code} in ${fips}`).not.toBeNull();
      }
    }
    // Most answers are local: metro or state pay, not the job-family fallback.
    const total = Object.values(levels).reduce((a, b) => a + b, 0);
    expect((levels.metro + levels.state) / total).toBeGreaterThan(0.85);
  }, 120_000);
});

describe('paths from real data', () => {
  it('a line cook in Akron has related jobs that pay more there', async () => {
    const { paths } = await import('../src/lib/nextStep');
    const job = read<JobFile>('jobs/35-2014.json');
    const files = { metro: read<AppWageFile>('wages/10420.json'), state: read<AppWageFile>('wages/st-39.json'), national: null };
    const base = pickPay('35-2014', files)!;
    const median = picture(base.wage, 106340, DEFAULT_HOUSEHOLD, { hourly: 115, yearly: 239200 })!.median.value;
    const p = paths(job.related, files, DEFAULT_HOUSEHOLD, { hourly: 115, yearly: 239200 }, median, 42762);
    expect(p.length).toBeGreaterThan(0);
    for (const o of p) expect(o.gain).toBeGreaterThan(0);
    expect(p.map((o) => o.title)).toContain('Chefs and Head Cooks');
  });
});
