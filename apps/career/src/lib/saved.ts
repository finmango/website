// Saved results: this browser only, never sent anywhere. No account.
export interface SavedResult { job: string; soc: string; place?: string; placeText?: string; at: number }
const KEY = 'career.saved';

export const readSaved = (): SavedResult[] => {
  try { return JSON.parse(localStorage.getItem(KEY) ?? '[]'); } catch { return []; }
};
const write = (list: SavedResult[]) => { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* private mode */ } };
const same = (a: SavedResult, b: Pick<SavedResult, 'soc' | 'job' | 'place'>) => a.soc === b.soc && a.job === b.job && a.place === b.place;

export const isSaved = (r: Pick<SavedResult, 'soc' | 'job' | 'place'>) => readSaved().some((s) => same(s, r));
export function toggleSaved(r: Omit<SavedResult, 'at'>): boolean {
  const list = readSaved();
  if (list.some((s) => same(s, r))) { write(list.filter((s) => !same(s, r))); return false; }
  write([{ ...r, at: Date.now() }, ...list].slice(0, 50));
  return true;
}
export const resultHash = (r: Pick<SavedResult, 'soc' | 'job' | 'place'>) => {
  const q = new URLSearchParams({ job: r.soc, title: r.job });
  if (r.place) q.set('place', r.place);
  return `result?${q}`;
};
