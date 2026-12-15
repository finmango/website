// Living costs: EPI Family Budget Calculator, full dataset (.xlsx), county rows.
// One JSON file per state, keyed by county FIPS, holding the yearly total for
// each of the 10 family types (1 or 2 adults, 0 to 4 children).
import fs from 'node:fs';
import path from 'node:path';
import { LayoutError, xlsxRows, type Row } from './lib/table';

export const FAMILY_TYPES = ['1p0c', '1p1c', '1p2c', '1p3c', '1p4c', '2p0c', '2p1c', '2p2c', '2p3c', '2p4c'] as const;
export type FamilyType = (typeof FAMILY_TYPES)[number];

export interface BudgetFile {
  state: string;
  year: number;
  counties: Record<string, { name: string; total: Partial<Record<FamilyType, number>> }>;
}

/** "1p2c", "1 parent 2 children", "2 adults, 1 child" -> "1p2c". */
export function familyType(raw: string): FamilyType | null {
  const v = raw.toLowerCase().trim();
  const m = v.match(/^(\d)\s*p\s*(\d)\s*c$/) ?? v.match(/(\d)\s*(?:adult|parent)s?\D+?(\d)\s*(?:child|children|kid)s?/);
  if (!m) return null;
  const t = `${m[1]}p${m[2]}c`;
  return (FAMILY_TYPES as readonly string[]).includes(t) ? (t as FamilyType) : null;
}

/** Which header names the EPI file uses. Matched by name, never by position. */
export function epiColumns(h: string[]) {
  const find = (...tests: RegExp[]) => h.find((c) => tests.some((t) => t.test(c)));
  return {
    fips: find(/^county_fips$/, /^fips$/, /^countyfips$/, /^county_fips_code$/),
    stateFips: find(/^st_fips$/, /^state_fips$/, /^statefips$/),
    county: find(/^county$/, /^county_name$/, /^areaname$/, /^area_name$/),
    family: find(/^family$/, /^family_type$/, /^family_size$/),
    total: find(/^total$/, /^total_annual$/, /^annual_total$/, /^total_cost$/),
  };
}

export function yearFromEpiName(file: string): number {
  const m = path.basename(file).match(/(20\d{2})/);
  if (!m) throw new LayoutError(`${file}: put the edition year in the file name, e.g. fbc_data_2025.xlsx`);
  return Number(m[1]);
}

export function countyFips(r: Row, cols: ReturnType<typeof epiColumns>): string | null {
  const raw = (r[cols.fips!] ?? '').replace(/\D/g, '');
  if (raw.length >= 4 && raw.length <= 5) return raw.padStart(5, '0');
  if (cols.stateFips && raw.length <= 3) return r[cols.stateFips].replace(/\D/g, '').padStart(2, '0') + raw.padStart(3, '0');
  return null;
}

export async function readEpi(file: string): Promise<Map<string, BudgetFile>> {
  const year = yearFromEpiName(file);
  const isHeader = (h: string[]) => {
    const c = epiColumns(h);
    return Boolean(c.fips && c.family && c.total);
  };
  const states = new Map<string, BudgetFile>();
  let cols: ReturnType<typeof epiColumns> | null = null;
  let rows = 0;
  for await (const r of xlsxRows(file, isHeader, /county/i)) {
    cols ??= epiColumns(Object.keys(r));
    const fips = countyFips(r, cols);
    const fam = familyType(r[cols.family!] ?? '');
    const total = Number((r[cols.total!] ?? '').replace(/[$,]/g, ''));
    if (!fips || !fam || !Number.isFinite(total) || total <= 0) continue;
    const st = fips.slice(0, 2);
    let f = states.get(st);
    if (!f) states.set(st, (f = { state: st, year, counties: {} }));
    const c = (f.counties[fips] ??= { name: cols.county ? r[cols.county] : '', total: {} });
    c.total[fam] = Math.round(total);
    rows++;
  }
  if (rows === 0) throw new LayoutError(`${file}: found the header but no county budget rows`);
  return states;
}

export function findEpiFile(rawDir: string): string {
  const hit = fs.readdirSync(rawDir).find((f) => /^fbc.*\.xlsx$/i.test(f));
  if (!hit) throw new LayoutError(`missing the EPI Family Budget Calculator file (fbc_data_<year>.xlsx) in ${rawDir}: see data-pipeline/README.md`);
  return path.join(rawDir, hit);
}
