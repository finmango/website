// Loads the small static JSON files built by data-pipeline. Each place loads
// only its own files: one place shard, one wage file, one budget file.
const BASE = `${import.meta.env.BASE_URL}data/`;
const cache = new Map<string, Promise<unknown>>();

export function loadJson<T>(rel: string): Promise<T> {
  let p = cache.get(rel);
  if (!p) {
    p = fetch(BASE + rel).then((r) => {
      if (!r.ok) throw new Error(`${rel}: ${r.status}`);
      return r.json();
    });
    p.catch(() => cache.delete(rel));
    cache.set(rel, p);
  }
  return p as Promise<T>;
}

/** [label, state, countyFips, countyName, metroCode | null] */
export type PlaceEntry = [string, string, string, string, string | null];

export interface Place { label: string; state: string; county: string; countyName: string; metro: string | null }

const toPlace = (e: PlaceEntry): Place => ({ label: e[0], state: e[1], county: e[2], countyName: e[3], metro: e[4] });

const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Must match shardOf in data-pipeline/places.ts. */
export const shardOf = (q: string) => fold(q).replace(/[^a-z0-9]/g, '').slice(0, 2).padEnd(2, '_');

/** Search cities, towns and counties. "akron", "akron oh", "summit county". */
export async function searchPlaces(query: string, limit = 8): Promise<Place[]> {
  const q = fold(query.trim()).replace(/,/g, ' ').replace(/\s+/g, ' ');
  if (q.length < 2) return [];
  const m = q.match(/^(.*?)\s+([a-z]{2})$/);
  const [name, st] = m ? [m[1], m[2]] : [q, ''];
  if (name.replace(/[^a-z0-9]/g, '').length < 2) return [];
  const list = await loadJson<PlaceEntry[]>(`places/${shardOf(name)}.json`).catch(() => [] as PlaceEntry[]);
  const hits: PlaceEntry[] = [];
  for (const e of list) {
    const n = fold(e[0]);
    if (!n.startsWith(name)) continue;
    if (st && e[1].toLowerCase() !== st) continue;
    hits.push(e);
  }
  // Exact names first, then places in a metro (more people), then A-Z.
  hits.sort((a, b) => Number(fold(b[0]) === name) - Number(fold(a[0]) === name) || Number(!!b[4]) - Number(!!a[4]) || a[0].localeCompare(b[0]));
  return hits.slice(0, limit).map(toPlace);
}

export const placeText = (p: Place) =>
  p.label === p.countyName ? `${p.label}, ${p.state}` : `${p.label}, ${p.state} (${p.countyName})`;

/** [title people search for, soc, rank: 0 O*NET title, 1 common title, 2 other] */
export type JobIndexEntry = [string, string, 0 | 1 | 2];
export interface Job { title: string; soc: string; occupation: string }

const jobIndex = () => loadJson<JobIndexEntry[]>('job-index.json');

/** Search job titles and nicknames: "line cook", "cna", "software engineer". */
export async function searchJobs(query: string, limit = 8): Promise<Job[]> {
  const q = fold(query.trim()).replace(/\s+/g, ' ');
  if (q.length < 2) return [];
  const index = await jobIndex();
  const occupation = new Map(index.filter((e) => e[2] === 0).map((e) => [e[1], e[0]]));
  const scored: [number, JobIndexEntry][] = [];
  for (const e of index) {
    const t = fold(e[0]);
    const at = t.indexOf(q);
    if (at < 0) continue;
    const wordStart = at === 0 || /[\s(/-]/.test(t[at - 1]);
    if (!wordStart) continue;
    // Exact title, then starts-with, then word match; common titles before rare ones; shorter first.
    const score = (t === q ? 0 : at === 0 ? 100 : 200) + e[2] * 10 + Math.min(t.length, 99) / 100;
    scored.push([score, e]);
  }
  scored.sort((a, b) => a[0] - b[0]);
  const out: Job[] = [];
  const seen = new Set<string>();
  for (const [, e] of scored) {
    const key = `${fold(e[0])}|${e[1]}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ title: e[0], soc: e[1], occupation: occupation.get(e[1]) ?? e[0] });
    if (out.length >= limit) break;
  }
  return out;
}

export const jobBySoc = async (soc: string, title?: string): Promise<Job | null> => {
  const index = await jobIndex();
  const occ = index.find((e) => e[1] === soc && e[2] === 0);
  return occ ? { title: title || occ[0], soc, occupation: occ[0] } : null;
};

/** Rebuild a place from the URL form "Akron~OH~39153". */
export async function placeFromKey(key: string): Promise<Place | null> {
  const [label, state, county] = key.split('~');
  if (!label || !state || !county) return null;
  const list = await loadJson<PlaceEntry[]>(`places/${shardOf(label)}.json`);
  const e = list.find((p) => p[0] === label && p[1] === state && p[2] === county);
  return e ? toPlace(e) : null;
}
export const placeKey = (p: Place) => `${p.label}~${p.state}~${p.county}`;
