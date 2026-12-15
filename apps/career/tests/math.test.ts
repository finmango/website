import { describe, expect, it } from 'vitest';
import { BLS_FULL_TIME_HOURS, gap, roundTo100, verdict, yearlyPay } from '../src/lib/math';
import { gapWords, money } from '../src/lib/format';

// Fixed-input checks from BLUEPRINT.md ("Math checks with fixed inputs").
describe('blueprint math checks', () => {
  it('$25 an hour x 40 hours x 52 = $52,000', () => expect(yearlyPay(25, 40)).toBe(52000));
  it('at 32 hours it is $41,600', () => expect(yearlyPay(25, 32)).toBe(41600));
  it('budget $50,337 minus pay $38,292.80 is a gap of $12,044.20', () => {
    const g = gap(38292.8, 50337);
    expect(g).toBe(-12044.2);
    expect(verdict(g)).toBe('short');
  });
  it('40 hours a week is the 2,080 hours BLS uses', () => expect(40 * 52).toBe(BLS_FULL_TIME_HOURS));
});

// Golden yearly numbers from the SEED deck (BLS, May 2025), mean hourly x 2,080.
describe('golden yearly pay at 2,080 hours', () => {
  const rows: [string, number, number][] = [
    ['Las Vegas, food preparation and serving', 18.41, 38292.8],
    ['Las Vegas, computer and mathematical', 47.47, 98737.6],
    ['San Francisco, food preparation and serving', 22.91, 47652.8],
    ['San Francisco, office and administrative support', 32.96, 68556.8],
    ['San Francisco, computer and mathematical', 80.51, 167460.8],
  ];
  it.each(rows)('%s', (_, hourly, yearly) => expect(yearlyPay(hourly, 40)).toBe(yearly));
});

describe('display rounding', () => {
  it('rounds to the nearest $100', () => {
    expect(roundTo100(38292.8)).toBe(38300);
    expect(roundTo100(12044.2)).toBe(12000);
    expect(money(-12044.2)).toBe('$12,000');
  });
  it('says the gap in words', () => {
    expect(gapWords(-12044.2)).toBe('$12,000 short a year');
    expect(gapWords(4510)).toBe('$4,500 to spare a year');
    expect(gapWords(30)).toBe('about even');
  });
  it('refuses negative hours', () => expect(() => yearlyPay(20, -1)).toThrow());
});
