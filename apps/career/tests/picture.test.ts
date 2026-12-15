// The real picture: household params, pay fallbacks and the gap math.
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_HOUSEHOLD, familyOf, hoursToCover, parseOffer, picture, pickPay, readHousehold, scale, toYearly, writeHousehold,
  type Household, type OccWage, type WageFile,
} from '../src/lib/picture';

const TOP = { hourly: 115, yearly: 239200 };
const H = (patch: Partial<Household> = {}): Household => ({ ...DEFAULT_HOUSEHOLD, ...patch });
const file = (kind: WageFile['kind'], occ: Record<string, OccWage>): WageFile => ({ area: kind, title: kind, kind, year: 2025, occ });

describe('household in the URL', () => {
  it('defaults to 1 adult, no kids, 40 hours, no offer', () => {
    expect(readHousehold(new URLSearchParams(''))).toEqual({ adults: 1, kids: 0, hours: 40, offer: null });
  });
  it('round-trips and writes only what differs from the default', () => {
    const h = H({ adults: 2, kids: 3, hours: 32, offer: 18.5 });
    const q = writeHousehold(new URLSearchParams('job=35-2014&place=x'), h);
    expect(q.toString()).toBe('job=35-2014&place=x&who=2p3c&hours=32&offer=18.5');
    expect(readHousehold(q)).toEqual(h);
    expect(writeHousehold(new URLSearchParams('job=1'), H()).toString()).toBe('job=1');
  });
  it('ignores odd values', () => {
    expect(readHousehold(new URLSearchParams('who=3p9c&hours=200&offer=-4'))).toEqual(DEFAULT_HOUSEHOLD);
    expect(readHousehold(new URLSearchParams('hours=32.5&offer=abc'))).toEqual(DEFAULT_HOUSEHOLD);
  });
  it('reads an hourly offer typed in many ways', () => {
    expect(parseOffer('$18.50')).toBe(18.5);
    expect(parseOffer(' 18 ')).toBe(18);
    expect(parseOffer('')).toBeNull();
    expect(parseOffer('18.505')).toBeNaN();
    expect(parseOffer('eighteen')).toBeNaN();
  });
});

describe('pay: metro, then state, then national, then the job family', () => {
  const cook: OccWage = { h: [16.97, 13.4, 14, 17.32, 18.04, 21.36] };
  const hidden: OccWage = { h: [null, null, null, null, null, null] };
  const fam: OccWage = { h: [18, 14, 15, 17, 19, 23] };
  it('uses the metro when BLS publishes a median there', () => {
    expect(pickPay('35-2014', { metro: file('metro', { '35-2014': cook }), state: file('state', { '35-2014': fam }) })?.level).toBe('metro');
  });
  it('falls back to the state when the metro hides the job', () => {
    const p = pickPay('35-2014', { metro: file('metro', { '35-2014': hidden }), state: file('state', { '35-2014': cook }) });
    expect(p?.level).toBe('state');
    expect(p?.wage).toBe(cook);
  });
  it('uses national pay before the job family', () => {
    const f = { metro: null, state: file('state', { '35-0000': fam }), national: file('national', { '35-2014': cook }) };
    expect(pickPay('35-2014', f)?.level).toBe('national');
  });
  it('uses the job family in the place as a last resort', () => {
    const p = pickPay('35-2013', { metro: null, state: file('state', { '35-0000': fam }) });
    expect(p).toMatchObject({ level: 'family', family: '35-0000', wage: fam });
    expect(familyOf('29-1029')).toBe('29-0000');
  });
  it('returns null when nothing is published', () => {
    expect(pickPay('35-2014', { metro: null, state: file('state', {}) })).toBeNull();
  });
});

describe('the gap', () => {
  // Blueprint check: budget $50,337 minus pay $38,292.80 = a gap of $12,044.20.
  const wage: OccWage = { h: [18.41, 13, 15.5, 18.41, 21, 25] };
  it('matches the blueprint math at the median', () => {
    const p = picture(wage, 50337, H(), TOP)!;
    expect(p.median.value).toBe(38292.8);
    expect(p.gapMedian).toBe(-12044.2);
    expect(p.headline).toBe('median');
    expect(p.headlineGap).toBe(-12044.2);
  });
  it('shows the lower end (25th percentile) too', () => {
    const p = picture(wage, 50337, H(), TOP)!;
    expect(p.lower?.value).toBe(32240);
    expect(p.gapLower).toBe(-18097);
  });
  it('hours change hourly pay: $25 at 32 hours is $41,600', () => {
    const p = picture({ h: [25, 20, 22, 25, 28, 30] }, 40000, H({ hours: 32 }), TOP)!;
    expect(p.median.value).toBe(41600);
    expect(p.gapMedian).toBe(1600);
  });
  it('an hourly offer becomes the headline', () => {
    const p = picture(wage, 50337, H({ offer: 25 }), TOP)!;
    expect(p.offer?.value).toBe(52000);
    expect(p.headline).toBe('offer');
    expect(p.headlineGap).toBe(1663);
  });
  it('jobs paid by the year ignore hours', () => {
    const teacher: OccWage = { a: [65000, 45000, 52000, 63000, 76000, 90000] };
    const at40 = picture(teacher, 60000, H(), TOP)!;
    const at20 = picture(teacher, 60000, H({ hours: 20 }), TOP)!;
    expect(at40.by).toBe('year');
    expect(at40.median.value).toBe(63000);
    expect(at20.median.value).toBe(63000);
    expect(at40.gapMedian).toBe(3000);
  });
  it('pay above the BLS top code is a floor, not a number', () => {
    const doc: OccWage = { h: ['#', 80, 100, '#', '#', '#'] };
    expect(toYearly('#', 'hour', 40, TOP)).toEqual({ value: 239200, atLeast: true });
    const p = picture(doc, 60000, H(), TOP)!;
    expect(p.median).toEqual({ value: 239200, atLeast: true });
    expect(p.headlineAtLeast).toBe(true);
    expect(p.p90?.atLeast).toBe(true);
  });
  it('hidden cells stay hidden, and no median means no picture', () => {
    const p = picture({ h: [20, null, null, 20, null, null] }, 40000, H(), TOP)!;
    expect(p.p10).toBeNull();
    expect(p.gapLower).toBeNull();
    expect(picture({ h: [20, 15, 18, null, 22, 25] }, 40000, H(), TOP)).toBeNull();
  });
  it('hours to cover the budget', () => {
    expect(hoursToCover(18.41, 50337)).toBe(53);
    expect(hoursToCover(5, 90000)).toBeNull();
  });
  it('scale keeps every marker on the bar', () => {
    const x = scale([30000, 40000, 60000, 51409, null]);
    for (const v of [30000, 40000, 51409, 60000]) { expect(x(v)).toBeGreaterThan(0); expect(x(v)).toBeLessThan(100); }
    expect(x(30000)).toBeLessThan(x(40000));
  });
});
