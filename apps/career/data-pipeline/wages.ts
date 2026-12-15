// Wages: BLS OEWS (May release), one JSON file per metro area and per state.
// Metro files come from MSA_M<year>_dl.xlsx, state files from state_M<year>_dl.xlsx.
import fs from 'node:fs';
import path from 'node:path';
import { LayoutError, xlsxRows, type Row } from './lib/table';

/** A pay value: dollars, null when BLS hides it, '#' when it is above the BLS top code. */
export type Pay = number | null | '#';

export interface OccWage {
  /** Hourly mean, 10th, 25th, median, 75th, 90th percentile. */
  h?: [Pay, Pay, Pay, Pay, Pay, Pay];
  /** Yearly values in the same order, for jobs BLS reports only by the year (teachers). */
  a?: [Pay, Pay, Pay, Pay, Pay, Pay];
  /** Number of jobs, when BLS shows it. */
  n?: number;
}

export interface WageFile {
  area: string;
  title: string;
  kind: 'metro' | 'state';
  year: number;
  occ: Record<string, OccWage>;
}

export interface Occupation { soc: string; title: string; group: 'total' | 'major' | 'detailed' }

const REQUIRED = ['area', 'area_title', 'area_type', 'occ_code', 'occ_title', 'o_group', 'h_mean', 'a_mean', 'h_median'];
const H = ['h_mean', 'h_pct10', 'h_pct25', 'h_median', 'h_pct75', 'h_pct90'];
const A = ['a_mean', 'a_pct10', 'a_pct25', 'a_median', 'a_pct75', 'a_pct90'];

export function pay(raw: string | undefined): Pay {
  const v = (raw ?? '').trim();
  if (v === '#') return '#';
  if (v === '' || v.startsWith('*')) return null;
  const n = Number(v.replace(/[$,]/g, ''));
  if (!Number.isFinite(n)) throw new LayoutError(`unexpected pay value "${raw}"`);
  return n;
}

const isTrue = (v: string | undefined) => /^(true|1|yes|y)$/i.test((v ?? '').trim());

/** The year in a BLS file name, e.g. MSA_M2025_dl.xlsx -> 2025. */
export function yearFromName(file: string): number {
  const m = path.basename(file).match(/_M(\d{4})_/i);
  if (!m) throw new LayoutError(`${file}: cannot read the data year from the file name (expected ..._M2025_...)`);
  return Number(m[1]);
}

export function parseRow(r: Row): OccWage {
  const w: OccWage = {};
  const hourly = H.map((k) => pay(r[k])) as OccWage['h'];
  // BLS marks jobs paid only by the year with ANNUAL=TRUE: no hourly numbers.
  if (isTrue(r.annual) || hourly!.every((v) => v === null)) w.a = A.map((k) => pay(r[k])) as OccWage['a'];
  else w.h = hourly;
  const n = Number((r.tot_emp ?? '').replace(/,/g, ''));
  if (Number.isFinite(n) && n > 0) w.n = n;
  return w;
}

export async function readOews(file: string, kind: 'metro' | 'state', occupations: Map<string, Occupation>) {
  const year = yearFromName(file);
  const files = new Map<string, WageFile>();
  // AREA_TYPE: 2 = state, 4 = metro (MSA), 6 = BLS nonmetropolitan area.
  const wantType = kind === 'state' ? '2' : '4';
  for await (const r of xlsxRows(file, REQUIRED)) {
    if (r.area_type !== wantType) continue;
    if (r.i_group && r.i_group !== 'cross-industry') continue;
    if (!['total', 'major', 'detailed'].includes(r.o_group)) continue;
    const area = kind === 'state' ? `st-${r.area.padStart(2, '0')}` : r.area.padStart(5, '0');
    let f = files.get(area);
    if (!f) files.set(area, (f = { area, title: r.area_title, kind, year, occ: {} }));
    f.occ[r.occ_code] = parseRow(r);
    if (!occupations.has(r.occ_code)) {
      occupations.set(r.occ_code, { soc: r.occ_code, title: r.occ_title, group: r.o_group as Occupation['group'] });
    }
  }
  if (files.size === 0) throw new LayoutError(`${file}: no ${kind} rows (AREA_TYPE ${wantType}) found`);
  return { year, files };
}

export function findOewsFile(rawDir: string, prefix: 'MSA' | 'state'): string {
  const hit = fs.readdirSync(rawDir).find((f) => new RegExp(`^${prefix}_M\\d{4}_dl\\.xlsx$`, 'i').test(f));
  if (!hit) throw new LayoutError(`missing ${prefix}_M<year>_dl.xlsx in ${rawDir}: run npm run data:fetch, or see data-pipeline/README.md`);
  return path.join(rawDir, hit);
}
