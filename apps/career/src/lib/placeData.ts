// Everything a result needs about one place: its metro and state pay files,
// national pay when built, the state's budget file and the build's meta.
// Shared by The real picture and the next step, so each file loads once.
import { useEffect, useState } from 'react';
import type { Meta } from '../components/SourceSheet';
import { loadJson, type Place } from './data';
import {
  familyType, picture, pickPay,
  type BudgetFile, type CountyBudget, type Household, type PaySource, type Picture, type TopCode, type WageFile,
} from './picture';

export interface WageFiles { metro: WageFile | null; state: WageFile | null; national: WageFile | null }
export interface PlaceData { files: WageFiles; budget: BudgetFile | null; meta: Meta }

const soft = <T,>(p: Promise<T>) => p.catch(() => null);
export const DEFAULT_TOP: TopCode = { hourly: 115, yearly: 239200 };

export function usePlaceData(place: Place | null): PlaceData | null {
  const [data, setData] = useState<PlaceData | null>(null);
  useEffect(() => {
    if (!place) return;
    let live = true;
    setData(null);
    const st = place.county.slice(0, 2);
    (async () => {
      const [metro, state, budget, meta] = await Promise.all([
        place.metro ? soft(loadJson<WageFile>(`wages/${place.metro}.json`)) : null,
        soft(loadJson<WageFile>(`wages/st-${st}.json`)),
        soft(loadJson<BudgetFile>(`budgets/${st}.json`)),
        soft(loadJson<Meta>('meta.json')),
      ]);
      const national = meta?.wages?.national ? await soft(loadJson<WageFile>('wages/us.json')) : null;
      if (live) setData({ files: { metro, state, national }, budget, meta: meta ?? {} });
    })();
    return () => { live = false; };
  }, [place?.county, place?.metro]); // eslint-disable-line react-hooks/exhaustive-deps
  return place ? data : null;
}

export interface View {
  pay: PaySource | null;
  county: CountyBudget | null;
  budget: number | null;
  top: TopCode;
  pic: Picture | null;
}

/** Pay, budget and the gap for one job in one place and household. */
export function view(d: PlaceData, code: string | null, place: Place, h: Household): View {
  const pay = code ? pickPay(code, d.files) : null;
  const county = d.budget?.counties[place.county] ?? null;
  const budget = county?.total[familyType(h)] ?? null;
  const top = d.meta.wages?.topCode ?? DEFAULT_TOP;
  return { pay, county, budget, top, pic: pay && budget ? picture(pay.wage, budget, h, top) : null };
}
