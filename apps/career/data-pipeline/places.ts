// Places: every city, town and county in the 50 states and DC, keyed to a
// 5-digit county FIPS code and, where the county is in a metro area, the
// metro's CBSA code. The county is the join key for wages and budgets.
import path from 'node:path';
import { delimitedRows, xlsxRows } from './lib/table';

/** [label, state, countyFips, countyName, metroCode | null] */
export type PlaceEntry = [string, string, string, string, string | null];

export interface PlacesResult {
  entries: PlaceEntry[];
  counties: Map<string, { name: string; state: string; metro: string | null }>;
  metros: Record<string, string>;
  dropped: string[];
  /** Connecticut planning region -> old county -> number of towns it took from that county. */
  ctRegionOldCounties: Map<string, Map<string, number>>;
}

const MAX_STATE_FIPS = 56; // 50 states + DC; territories are left out of version 1

const SUFFIX =
  /\s+(city and borough|consolidated government|metropolitan government|metro government|unified government|urban county|city|town|village|borough|CDP|municipality|plantation|corporation)(\s+\(balance\))?$/i;

export const cleanPlaceName = (raw: string) => raw.replace(SUFFIX, '').replace(/\s+\(balance\)$/i, '').trim();

export async function buildPlaces(rawDir: string): Promise<PlacesResult> {
  // 1. Metro areas (OMB July 2023), county -> CBSA. Micropolitan areas do not
  //    get their own BLS wages, so only metropolitan areas count here.
  const metroOf = new Map<string, string>();
  const metros: Record<string, string> = {};
  for await (const r of xlsxRows(path.join(rawDir, 'list1_2023.xlsx'), ['cbsa_code', 'fips_state_code', 'fips_county_code'])) {
    if (!r.cbsa_code || !/^Metropolitan/.test(r.metropolitan_micropolitan_statistical_area)) continue;
    const fips = r.fips_state_code.padStart(2, '0') + r.fips_county_code.padStart(3, '0');
    metroOf.set(fips, r.cbsa_code);
    metros[r.cbsa_code] = r.cbsa_title;
  }

  // 2. Counties. Connecticut's 8 old counties became 9 planning regions in
  //    2022; the 2023 metro list and BLS use the regions, so swap them in.
  const counties: PlacesResult['counties'] = new Map();
  const add = (fips: string, name: string, state: string) =>
    counties.set(fips, { name, state, metro: metroOf.get(fips) ?? null });
  for (const r of delimitedRows(path.join(rawDir, 'national_county2020.txt'))) {
    if (Number(r.statefp) > MAX_STATE_FIPS || r.statefp === '09') continue;
    add(r.statefp + r.countyfp, r.countyname, r.state);
  }
  const ct = delimitedRows(path.join(rawDir, 'ct_cou_to_cousub_crosswalk.txt'));
  const ctTownRegion = new Map<string, string>(); // town name -> region fips
  const ctOldToNew = new Map<string, Set<string>>();
  const ctRegionOldCounties = new Map<string, Map<string, number>>();
  for (const r of ct) {
    if (!/^\d{3}$/.test(r.new_countyfp)) continue; // footnote / blank lines
    const region = '09' + r.new_countyfp;
    add(region, r.new_county_namelsad, 'CT');
    ctTownRegion.set(cleanPlaceName(r.cousub_namelsad).toLowerCase(), region);
    const olds = ctRegionOldCounties.get(region) ?? new Map<string, number>();
    olds.set('09' + r.old_countyfp, (olds.get('09' + r.old_countyfp) ?? 0) + 1);
    ctRegionOldCounties.set(region, olds);
    const old = ctOldToNew.get(r.old_countyfp) ?? new Set();
    old.add(region);
    ctOldToNew.set(r.old_countyfp, old);
  }

  // 3. Places (cities, towns, CDPs), one entry per county they touch.
  const entries: PlaceEntry[] = [];
  const dropped: string[] = [];
  const seen = new Set<string>();
  const push = (label: string, fips: string) => {
    const c = counties.get(fips);
    if (!c) return dropped.push(`${label} (${fips}): county not found`);
    const key = `${label.toLowerCase()}|${fips}`;
    if (seen.has(key)) return;
    seen.add(key);
    entries.push([label, c.state, fips, c.name, c.metro]);
  };
  for (const r of delimitedRows(path.join(rawDir, 'national_place_by_county2020.txt'))) {
    if (Number(r.statefp) > MAX_STATE_FIPS) continue;
    const label = cleanPlaceName(r.placename);
    if (r.statefp !== '09') { push(label, r.statefp + r.countyfp); continue; }
    // Connecticut: find the planning region by town name, else by old county
    // when that county sits wholly inside one region.
    const byTown = ctTownRegion.get(label.toLowerCase());
    const regions = ctOldToNew.get(r.countyfp);
    if (byTown) push(label, byTown);
    else if (regions?.size === 1) push(label, [...regions][0]);
    else dropped.push(`${r.placename}, CT: old county ${r.countyfp} spans several planning regions`);
  }
  for (const [town, region] of ctTownRegion) {
    const label = town.replace(/\b\w/g, (m) => m.toUpperCase());
    push(label, region);
  }
  for (const [fips, c] of counties) push(c.name, fips);

  entries.sort((a, b) => a[0].localeCompare(b[0]) || a[1].localeCompare(b[1]));
  return { entries, counties, metros, dropped, ctRegionOldCounties };
}

/**
 * Shard key: the first two letters or digits of the name, so search loads
 * one small file ("Akron" -> "ak", "St. Louis" -> "st", "29 Palms" -> "29").
 * Must match shardOf in src/lib/data.ts.
 */
export const shardOf = (label: string) =>
  label.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 2).padEnd(2, '_');
