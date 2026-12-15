// Which stories this browser has watched. Browser only, never sent anywhere.
const KEY = 'career.seenStories';
export const readSeen = (): Set<string> => {
  try { return new Set(JSON.parse(localStorage.getItem(KEY) ?? '[]')); } catch { return new Set(); }
};
export const markSeen = (id: string) => {
  const s = readSeen(); s.add(id);
  try { localStorage.setItem(KEY, JSON.stringify([...s])); } catch { /* private mode */ }
  return s;
};
