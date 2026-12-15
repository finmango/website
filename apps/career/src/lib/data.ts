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

export function shardOf(q: string) {
  const c = fold(q).replace(/[^a-z0-9]/g, '').charAt(0);
  return /[a-z]/.test(c) ? c : '0';
}

/** Search cities, towns and counties. "akron", "akron oh", "summit county". */
export async function searchPlaces(query: string, limit = 8): Promise<Place[]> {
  const q = fold(query.trim()).replace(/,/g, ' ').replace(/\s+/g, ' ');
  if (q.length < 2) return [];
  const m = q.match(/^(.*?)\s+([a-z]{2})$/);
  const [name, st] = m ? [m[1], m[2]] : [q, ''];
  const list = await loadJson<PlaceEntry[]>(`places/${shardOf(name)}.json`);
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
