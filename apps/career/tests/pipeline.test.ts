// Parser checks on small spreadsheets shaped like the real BLS and EPI files.
// These prove the parsing rules; tests/golden.test.ts proves the real data.
import ExcelJS from 'exceljs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { familyType, readEpi, yearFromEpiName } from '../data-pipeline/budgets';
import { cleanPlaceName, shardOf } from '../data-pipeline/places';
import { pay, readOews, yearFromName, type Occupation } from '../data-pipeline/wages';
import { yearlyPay } from '../src/lib/math';
import { readAei } from '../data-pipeline/jobs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'career-pipeline-'));

async function xlsx(file: string, sheet: string, rows: unknown[][]) {
  const wb = new ExcelJS.Workbook();
  wb.addWorksheet(sheet).addRows(rows);
  await wb.xlsx.writeFile(path.join(dir, file));
  return path.join(dir, file);
}

const OEWS_HEAD = ['AREA', 'AREA_TITLE', 'AREA_TYPE', 'PRIM_STATE', 'NAICS', 'NAICS_TITLE', 'I_GROUP', 'OWN_CODE', 'OCC_CODE', 'OCC_TITLE', 'O_GROUP', 'TOT_EMP',
  'H_MEAN', 'A_MEAN', 'H_PCT10', 'H_PCT25', 'H_MEDIAN', 'H_PCT75', 'H_PCT90', 'A_PCT10', 'A_PCT25', 'A_MEDIAN', 'A_PCT75', 'A_PCT90', 'ANNUAL', 'HOURLY'];
const occ = (area: string, title: string, type: number, code: string, name: string, group: string, h: (number | string)[], a: (number | string)[] = [], annual = '') =>
  [area, title, type, 'NV', '000000', 'Cross-industry', 'cross-industry', 1235, code, name, group, '1,000', h[0], a[0] ?? '', h[1], h[2], h[3], h[4], h[5], a[1] ?? '', a[2] ?? '', a[3] ?? '', a[4] ?? '', a[5] ?? '', annual, ''];

describe('OEWS wages', () => {
  let metro: Awaited<ReturnType<typeof readOews>>;
  const occupations = new Map<string, Occupation>();
  beforeAll(async () => {
    const file = await xlsx('MSA_M2025_dl.xlsx', 'MSA_M2025_dl', [
      OEWS_HEAD,
      occ('29820', 'Las Vegas-Henderson-North Las Vegas, NV', 4, '35-0000', 'Food Preparation and Serving Related Occupations', 'major', [18.41, 13.1, 15, 17.5, 20.2, 25]),
      occ('29820', 'Las Vegas-Henderson-North Las Vegas, NV', 4, '29-1218', 'Obstetricians and Gynecologists', 'detailed', ['#', 50, '#', '#', '#', '#']),
      occ('29820', 'Las Vegas-Henderson-North Las Vegas, NV', 4, '25-2021', 'Elementary School Teachers', 'detailed', ['', '', '', '', '', ''], [62000, 45000, 52000, 60000, 70000, 80000], 'TRUE'),
      occ('29820', 'Las Vegas-Henderson-North Las Vegas, NV', 4, '15-1252', 'Software Developers', 'detailed', ['*', '*', '*', '*', '*', '*'], ['*', '*', '*', '*', '*', '*']),
      occ('3200006', 'Nevada nonmetropolitan area', 6, '35-0000', 'Food Preparation and Serving Related Occupations', 'major', [16, 12, 13, 15, 18, 22]),
    ]);
    metro = await readOews(file, 'metro', occupations);
  });

  it('reads the year from the file name', () => {
    expect(metro.year).toBe(2025);
    expect(() => yearFromName('wages.xlsx')).toThrow();
  });
  it('keeps metros and leaves out BLS nonmetro areas', () => expect([...metro.files.keys()]).toEqual(['29820']));
  it('reproduces the Las Vegas food service mean and yearly pay', () => {
    const h = metro.files.get('29820')!.occ['35-0000'].h!;
    expect(h[0]).toBe(18.41);
    expect(yearlyPay(h[0] as number, 40)).toBe(38292.8);
  });
  it('keeps the BLS top code as "#", not a number', () => expect(metro.files.get('29820')!.occ['29-1218'].h).toEqual(['#', 50, '#', '#', '#', '#']));
  it('stores yearly pay for jobs paid only by the year', () => {
    const t = metro.files.get('29820')!.occ['25-2021'];
    expect(t.h).toBeUndefined();
    expect(t.a![3]).toBe(60000);
  });
  it('turns hidden cells into null', () => expect(pay('*')).toBeNull());
  it('collects occupation titles and groups', () => expect(occupations.get('35-0000')?.group).toBe('major'));
  it('stops on a file with the wrong columns, naming what it found', async () => {
    fs.mkdirSync(path.join(dir, 'bad'), { recursive: true });
    const bad = await xlsx('bad/MSA_M2025_dl.xlsx', 'x', [['AREA', 'WAGE'], ['1', '2']]);
    await expect(readOews(bad, 'metro', new Map())).rejects.toThrow(/no header row with columns area, area_title.*\["area","wage"\]/);
  });
});

describe('EPI budgets', () => {
  it('reads family types written several ways', () => {
    expect(familyType('1p2c')).toBe('1p2c');
    expect(familyType('2 adults, 1 child')).toBe('2p1c');
    expect(familyType('1 parent 4 children')).toBe('1p4c');
    expect(familyType('3p0c')).toBeNull();
  });
  it('needs the edition year in the file name', () => {
    expect(yearFromEpiName('fbc_data_2025.xlsx')).toBe(2025);
    expect(() => yearFromEpiName('fbc_data.xlsx')).toThrow();
  });
  it('groups county totals by state, matching columns by name', async () => {
    const file = await xlsx('fbc_data_2025.xlsx', 'County', [
      ['Family Budget Calculator, 2025'],
      ['state_alpha', 'county_fips', 'county', 'family', 'housing', 'total'],
      ['NV', '32003', 'Clark County', '1p0c', '15000', '50,337'],
      ['NV', '32003', 'Clark County', '2p2c', '20000', '98000'],
      ['OH', '39153', 'Summit County', '1p0c', '11000', '41000'],
    ]);
    const states = await readEpi(file);
    expect(states.get('32')!.counties['32003'].total).toEqual({ '1p0c': 50337, '2p2c': 98000 });
    expect(states.get('39')!.year).toBe(2025);
  });
});

describe('places', () => {
  it('drops the Census type word from names', () => {
    expect(cleanPlaceName('Akron city')).toBe('Akron');
    expect(cleanPlaceName('Nashville-Davidson metropolitan government (balance)')).toBe('Nashville-Davidson');
    expect(cleanPlaceName('Juneau city and borough')).toBe('Juneau');
    expect(cleanPlaceName('Paradise CDP')).toBe('Paradise');
  });
  it('shards by the first two letters or digits', () => {
    expect(shardOf('Akron')).toBe('ak');
    expect(shardOf('St. Louis')).toBe('st');
    expect(shardOf('Española')).toBe('es');
    expect(shardOf('29 Palms')).toBe('29');
    expect(shardOf('X')).toBe('x_');
  });
});

describe('AI use by task (Anthropic Economic Index)', () => {
  const head = 'date_start,date_end,geo_id,geo_level,category_name,hierarchy_level,metric_id,value,node_name,node_external_id';
  const row = (metric: string, value: number, id: string, geo = 'GLOBAL,global') =>
    `2026-05-01,2026-06-01,${geo},onet,0,${metric},${value},"Task, with a comma",${id}`;

  it('counts work use only, and tags assist vs automate from Claude.ai chats', async () => {
    const chat = path.join(dir, 'aei_claude_ai_test.csv');
    const api = path.join(dir, 'aei_1p_api_test.csv');
    fs.writeFileSync(chat, [head,
      row('pct', 0.0, '1'), row('use_case_work_pct', 1.2, '1'),                    // recipes at home: not work
      row('pct', 0.3, '2'), row('use_case_work_pct', 60, '2'),
      row('collaboration_bucket_augmentation_pct', 70, '2'), row('collaboration_bucket_automation_pct', 30, '2'),
      row('pct', 0.1, '3'), row('use_case_work_pct', 40, '3'),
      row('collaboration_bucket_augmentation_pct', 52, '3'), row('collaboration_bucket_automation_pct', 48, '3'),
      row('pct', 0.2, '4', 'USA,country'),                                          // not global: ignored
    ].join('\n'));
    fs.writeFileSync(api, [head,
      row('pct', 0.5, '2'), row('use_case_work_pct', 95, '2'),
      row('collaboration_bucket_augmentation_pct', 5, '2'), row('collaboration_bucket_automation_pct', 95, '2'),
    ].join('\n'));
    const ai = await readAei([chat, api]);
    expect([...ai.observed].sort()).toEqual(['2', '3']);
    expect(ai.droppedNotWork).toBe(1);
    expect(ai.tag.get('2')).toBe('assist'); // API's 95% automation does not count toward the tag
    expect(ai.tag.get('3')).toBeNull();     // too close to call
  });
});

describe('BLS pay codes for O*NET jobs', async () => {
  const { payCodeFor, topCodeFrom } = await import('../data-pipeline/wages');
  const known = new Set(['35-2014', '13-1020', '21-1018', '25-9045', '53-1047']);
  it('uses the job’s own code, a mapped line, or the group ending in 0', () => {
    expect(payCodeFor('35-2014', known)).toBe('35-2014');
    expect(payCodeFor('13-1022', known)).toBe('13-1020');
    expect(payCodeFor('21-1014', known)).toBe('21-1018');
    expect(payCodeFor('25-9043', known)).toBe('25-9045');
    expect(payCodeFor('53-1043', known)).toBe('53-1047');
    expect(payCodeFor('55-1011', known)).toBeNull();
  });
  it('reads the top code note', () => {
    expect(topCodeFrom('x #  = indicates a wage equal to or greater than $115.00 per hour or $239,200 per year y')).toEqual({ hourly: 115, yearly: 239200 });
    expect(() => topCodeFrom('nothing here')).toThrow(/top|equal to or greater/);
  });
});
