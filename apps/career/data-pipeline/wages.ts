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
  kind: 'metro' | 'state' | 'national';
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

export async function readOews(file: string, kind: WageFile['kind'], occupations: Map<string, Occupation>) {
  const year = yearFromName(file);
  const files = new Map<string, WageFile>();
  // AREA_TYPE: 1 = national, 2 = state, 4 = metro (MSA), 6 = BLS nonmetropolitan area.
  const wantType = { national: '1', state: '2', metro: '4' }[kind];
  for await (const r of xlsxRows(file, REQUIRED)) {
    if (r.area_type !== wantType) continue;
    if (r.i_group && r.i_group !== 'cross-industry') continue;
    if (!['total', 'major', 'detailed'].includes(r.o_group)) continue;
    const area = kind === 'national' ? 'us' : kind === 'state' ? `st-${r.area.padStart(2, '0')}` : r.area.padStart(5, '0');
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

export function findOewsFile(rawDir: string, prefix: 'MSA' | 'state' | 'national', optional = false): string {
  const hit = fs.readdirSync(rawDir).find((f) => new RegExp(`^${prefix}_M\\d{4}_dl\\.xlsx$`, 'i').test(f));
  if (!hit && optional) return '';
  if (!hit) throw new LayoutError(`missing ${prefix}_M<year>_dl.xlsx in ${rawDir}: run npm run data:fetch, or see data-pipeline/README.md`);
  return path.join(rawDir, hit);
}

/**
 * O*NET splits some jobs that BLS pay data keeps together. These point each
 * split job at the BLS line that holds it. Checked against the May 2025 titles.
 */
export const PAY_GROUPS: Record<string, string> = {
  '21-1011': '21-1018', // Substance abuse and behavioral disorder counselors
  '21-1014': '21-1018', // Mental health counselors
  '25-2055': '25-2052', // Special ed teachers, kindergarten
  '25-2056': '25-2052', // Special ed teachers, elementary
  '25-9042': '25-9045', // Teaching assistants, preschool to secondary
  '25-9043': '25-9045', // Teaching assistants, special education
  '25-9049': '25-9045', // Teaching assistants, all other
  '29-1024': '29-1029', // Prosthodontists
  '51-2022': '51-2028', // Electrical and electronic assemblers
  '51-2023': '51-2028', // Electromechanical assemblers
  '53-1042': '53-1047', // Supervisors of helpers and laborers
  '53-1043': '53-1047', // Supervisors of material movers
  '53-1044': '53-1047', // Supervisors of passenger attendants
  '53-1049': '53-1047', // Supervisors of transportation workers, all other
};

/**
 * The BLS code that holds pay for a job: its own code, a mapped group, or the
 * BLS group code ending in 0 (13-1022 -> 13-1020). null when BLS has no pay
 * for it (military jobs, legislators, fishers and hunters).
 */
export function payCodeFor(soc: string, known: Set<string>): string | null {
  if (known.has(soc)) return soc;
  const mapped = PAY_GROUPS[soc];
  if (mapped && known.has(mapped)) return mapped;
  const group = `${soc.slice(0, 6)}0`;
  if (known.has(group)) return group;
  return null;
}

/** The top-code note in a BLS workbook: "# = ... $115.00 per hour or $239,200 per year". */
export function topCodeFrom(text: string): { hourly: number; yearly: number } {
  const m = text.match(/#\s*=\s*indicates a wage equal to or greater than \$([\d.,]+) per hour or \$([\d.,]+) per year/i);
  if (!m) throw new LayoutError('cannot find the "# = indicates a wage equal to or greater than" note in the BLS file');
  return { hourly: Number(m[1].replace(/,/g, '')), yearly: Number(m[2].replace(/,/g, '')) };
}
