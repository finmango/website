// The app's money math. Every function works in cents internally so the
// golden numbers in BLUEPRINT.md come out exact; screens round to $100.

export const WEEKS_PER_YEAR = 52;
/** BLS turns hourly pay into yearly pay at 2,080 hours (40 x 52). */
export const BLS_FULL_TIME_HOURS = 2080;

const toCents = (dollars: number) => Math.round(dollars * 100);
const fromCents = (cents: number) => cents / 100;

/** Yearly pay = hourly pay x hours a week x 52. */
export function yearlyPay(hourly: number, hoursPerWeek = 40): number {
  if (!(hourly >= 0) || !(hoursPerWeek >= 0)) throw new RangeError('pay and hours must be zero or more');
  return fromCents(Math.round(toCents(hourly) * hoursPerWeek * WEEKS_PER_YEAR));
}

/** Gap = yearly pay minus yearly budget. Below zero means pay falls short. */
export function gap(yearly: number, budget: number): number {
  return fromCents(toCents(yearly) - toCents(budget));
}

export type GapVerdict = 'short' | 'covers';
export const verdict = (g: number): GapVerdict => (g < 0 ? 'short' : 'covers');

/** Round to the nearest $100 for display. Exact numbers stay in tests. */
export function roundTo100(dollars: number): number {
  return Math.round(dollars / 100) * 100;
}
