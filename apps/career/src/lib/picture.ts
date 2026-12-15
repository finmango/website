// The real picture: local pay next to the yearly budget for your household.
// Pure functions, so every rule here is tested in tests/picture.test.ts.
import { gap, yearlyPay } from './math';

/** A pay value: dollars, null when BLS hides it, '#' when above the BLS top code. */
export type Pay = number | null | '#';
type Six = [Pay, Pay, Pay, Pay, Pay, Pay];
/** As built by data-pipeline/wages.ts: [mean, 10th, 25th, median, 75th, 90th]. */
export interface OccWage { h?: Six; a?: Six; n?: number }
export interface WageFile { area: string; title: string; kind: 'metro' | 'state' | 'national'; year: number; occ: Record<string, OccWage> }
export type FamilyType = `${1 | 2}p${0 | 1 | 2 | 3 | 4}c`;
export interface CountyBudget { name: string; total: Record<FamilyType, number>; approx?: string }
export interface BudgetFile { state: string; year: number; dollars: number; counties: Record<string, CountyBudget> }
export interface TopCode { hourly: number; yearly: number }

const P10 = 1, P25 = 2, MEDIAN = 3, P90 = 5;

// ---- About you: household, hours and an offer, all kept in the URL ----

export interface Household { adults: 1 | 2; kids: 0 | 1 | 2 | 3 | 4; hours: number; offer: number | null }
export const DEFAULT_HOUSEHOLD: Household = { adults: 1, kids: 0, hours: 40, offer: null };
export const HOURS = { min: 10, max: 60 } as const;

export const familyType = (h: Pick<Household, 'adults' | 'kids'>): FamilyType => `${h.adults}p${h.kids}c` as FamilyType;

/** Read who=2p1c, hours=32, offer=18.50. Anything odd falls back to the default. */
export function readHousehold(q: URLSearchParams): Household {
  const who = q.get('who')?.match(/^([12])p([0-4])c$/);
  const hours = Number(q.get('hours'));
  const offer = Number(q.get('offer'));
  return {
    adults: who ? (Number(who[1]) as 1 | 2) : 1,
    kids: who ? (Number(who[2]) as Household['kids']) : 0,
    hours: Number.isInteger(hours) && hours >= HOURS.min && hours <= HOURS.max ? hours : 40,
    offer: q.has('offer') && offer > 0 && offer < 1000 ? Math.round(offer * 100) / 100 : null,
  };
}

/** Write only what differs from the default, so links stay short. */
export function writeHousehold(q: URLSearchParams, h: Household): URLSearchParams {
  const out = new URLSearchParams(q);
  for (const k of ['who', 'hours', 'offer']) out.delete(k);
  if (h.adults !== 1 || h.kids !== 0) out.set('who', familyType(h));
  if (h.hours !== 40) out.set('hours', String(h.hours));
  if (h.offer !== null) out.set('offer', String(h.offer));
  return out;
}

/** "$18.50", "18.5", "18" -> 18.5. Empty -> null. Anything else -> NaN. */
export function parseOffer(text: string): number | null {
  const t = text.replace(/[$,\s]/g, '');
  if (!t) return null;
  const n = Number(t);
  return /^\d+(\.\d{0,2})?$/.test(t) && n > 0 && n < 1000 ? n : NaN;
}

export function householdWords(h: Household): string {
  const a = h.adults === 1 ? '1 adult' : '2 adults';
  const k = h.kids === 0 ? 'no kids' : h.kids === 1 ? '1 kid' : `${h.kids} kids`;
  return `${a}, ${k}`;
}

// ---- Pay: metro, then state, then national, then the job family ----

const has = (w: OccWage | undefined): w is OccWage => !!w && ((w.h ?? w.a)?.[MEDIAN] ?? null) !== null;

/** Where the pay came from, most local first. */
export type PayLevel = 'metro' | 'state' | 'national' | 'family';
export interface PaySource { wage: OccWage; from: WageFile; level: PayLevel; /** BLS major group code when level is 'family'. */ family?: string }

export const familyOf = (code: string) => `${code.slice(0, 2)}-0000`;

/**
 * Pay for a BLS code in a place. The metro's numbers when BLS publishes a
 * median there, else the state's, else national. When BLS publishes none of
 * those (rare jobs in small states, with no national file built), the job's
 * family in the place: 35-2013 falls back to 35-0000.
 */
export function pickPay(code: string, f: { metro: WageFile | null; state: WageFile | null; national?: WageFile | null }): PaySource | null {
  const own = ([['metro', f.metro], ['state', f.state], ['national', f.national]] as const)
    .find(([, w]) => w && has(w.occ[code]));
  if (own) return { wage: own[1]!.occ[code], from: own[1]!, level: own[0] };
  const fam = familyOf(code);
  const local = [f.metro, f.state].find((w) => w && has(w.occ[fam]));
  return local ? { wage: local.occ[fam], from: local, level: 'family', family: fam } : null;
}

// ---- The math ----

/** A yearly amount. atLeast: BLS caps it at the top code, so the real value is this or more. */
export interface Amount { value: number; atLeast: boolean }

export function toYearly(v: Pay, by: 'hour' | 'year', hours: number, top: TopCode): Amount | null {
  if (v === null) return null;
  if (v === '#') return { value: by === 'hour' ? yearlyPay(top.hourly, hours) : top.yearly, atLeast: true };
  return { value: by === 'hour' ? yearlyPay(v, hours) : v, atLeast: false };
}

export interface Picture {
  /** 'year' for jobs BLS reports only by the year (teachers): hours do not change them. */
  by: 'hour' | 'year';
  p10: Amount | null;
  lower: Amount | null;
  median: Amount;
  p90: Amount | null;
  offer: Amount | null;
  budget: number;
  /** Pay minus budget. Below zero means short. */
  gapMedian: number;
  gapLower: number | null;
  gapOffer: number | null;
  /** The one big number: the offer when there is one, else the median. */
  headline: 'offer' | 'median';
  headlineGap: number;
  /** True when the headline gap is a floor (pay above the BLS top code). */
  headlineAtLeast: boolean;
}

export function picture(wage: OccWage, budget: number, h: Household, top: TopCode): Picture | null {
  const by = wage.h ? 'hour' : 'year';
  const row = (wage.h ?? wage.a)!;
  const at = (i: number) => toYearly(row[i], by, h.hours, top);
  const median = at(MEDIAN);
  if (!median) return null;
  const lower = at(P25);
  const offer = h.offer !== null ? { value: yearlyPay(h.offer, h.hours), atLeast: false } : null;
  const gapMedian = gap(median.value, budget);
  const gapOffer = offer ? gap(offer.value, budget) : null;
  return {
    by, p10: at(P10), lower, median, p90: at(P90), offer, budget,
    gapMedian,
    gapLower: lower ? gap(lower.value, budget) : null,
    gapOffer,
    headline: offer ? 'offer' : 'median',
    headlineGap: gapOffer ?? gapMedian,
    headlineAtLeast: !offer && median.atLeast,
  };
}

/** Hours a week at this hourly pay that would cover the budget, or null if over 80. */
export function hoursToCover(hourly: number, budget: number): number | null {
  if (!(hourly > 0)) return null;
  const hrs = Math.ceil(budget / (hourly * 52));
  return hrs <= 80 ? hrs : null;
}

/** Positions (0 to 100) on a shared scale for the pay bar and its markers. */
export function scale(values: (number | null | undefined)[]): (v: number) => number {
  const xs = values.filter((v): v is number => typeof v === 'number');
  const lo = Math.min(...xs), hi = Math.max(...xs);
  const pad = (hi - lo) * 0.08 || hi * 0.1 || 1;
  const a = Math.max(0, lo - pad), b = hi + pad;
  return (v) => Math.min(100, Math.max(0, ((v - a) / (b - a)) * 100));
}
