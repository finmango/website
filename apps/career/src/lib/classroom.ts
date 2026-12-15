// Classroom mode: the same screens with bigger type and teacher prompts,
// opened from one link (#/class). It collects nothing: the on/off flag lives
// in this browser tab's sessionStorage and ends when the tab closes.
import { useEffect, useState } from 'react';

const KEY = 'career.classroom';
const EVENT = 'career-classroom';

export const isClassroom = () => { try { return sessionStorage.getItem(KEY) === '1'; } catch { return false; } };

export function setClassroom(on: boolean) {
  try { if (on) sessionStorage.setItem(KEY, '1'); else sessionStorage.removeItem(KEY); } catch { /* private mode */ }
  dispatchEvent(new Event(EVENT));
}

export function useClassroom(): boolean {
  const [on, setOn] = useState(isClassroom);
  useEffect(() => {
    const sync = () => setOn(isClassroom());
    addEventListener(EVENT, sync);
    sync(); // a child may have switched it on before this listener was added
    return () => removeEventListener(EVENT, sync);
  }, []);
  return on;
}
