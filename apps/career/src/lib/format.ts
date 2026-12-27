import { roundTo100 } from './math';

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

/** "$38,300": rounded to the nearest $100, no sign. */
export const money = (dollars: number) => usd.format(Math.abs(roundTo100(dollars)));

/** Plain-words gap: "$12,000 short a year" or "$4,500 to spare a year". */
export function gapWords(g: number): string {
  if (roundTo100(g) === 0) return 'about even';
  return g < 0 ? `${money(g)} short a year` : `${money(g)} to spare a year`;
}

export const hourly = (dollars: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 }).format(dollars);
