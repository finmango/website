// The real picture: a pay bar from the 10th to the 90th percentile with the
// median marked, the yearly budget for this household in this county, and one
// big number, the gap, with words and color. The hours slider updates it live.
import { useEffect, useState } from 'react';
import { loadJson, type Place } from '../lib/data';
import { gapWords, hourly, money } from '../lib/format';
import { roundTo100 } from '../lib/math';
import {
  familyType, HOURS, householdWords, hoursToCover, picture, pickPay, scale,
  type Amount, type BudgetFile, type Household, type PaySource, type WageFile,
} from '../lib/picture';
import { InfoButton, type Meta } from './SourceSheet';

interface Loaded { pay: PaySource | null; budget: BudgetFile | null; meta: Meta }

const soft = <T,>(p: Promise<T>) => p.catch(() => null);

function useLoaded(code: string | null, place: Place): Loaded | null {
  const [data, setData] = useState<Loaded | null>(null);
  useEffect(() => {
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
      let pay = code ? pickPay(code, { metro, state }) : null;
      // National pay only when the place has none and the national file was built.
      if (code && (!pay || pay.level === 'family') && meta?.wages?.national) {
        const national = await soft(loadJson<WageFile>('wages/us.json'));
        pay = pickPay(code, { metro, state, national });
      }
      if (live) setData({ pay, budget, meta: meta ?? {} });
    })();
    return () => { live = false; };
  }, [code, place.county, place.metro]);
  return data;
}

const amt = (a: Amount | null) => (a ? `${money(a.value)}${a.atLeast ? '+' : ''}` : '—');

function GapRow({ label, pay, g }: { label: string; pay: Amount | null; g: number | null }) {
  if (!pay || g === null) return null;
  return (
    <div className="gap-row">
      <dt>{label}<span className="muted">{amt(pay)} a year</span></dt>
      <dd className={g < 0 ? 'is-short' : 'is-covers'}>{pay.atLeast && g >= 0 ? 'at least ' : ''}{gapWords(g)}</dd>
    </div>
  );
}

function PayBar({ p10, median, p90, lower, budget, offer }: { p10: Amount | null; median: Amount; p90: Amount | null; lower: Amount | null; budget: number; offer: Amount | null }) {
  const x = scale([p10?.value, median.value, p90?.value, budget, offer?.value]);
  const from = x(p10?.value ?? lower?.value ?? median.value);
  const to = x(p90?.value ?? median.value);
  return (
    <figure className="paybar">
      <div className="paybar-track" aria-hidden="true">
        <span className="paybar-range" style={{ left: `${from}%`, width: `${Math.max(to - from, 1)}%` }} />
        <span className="paybar-median" style={{ left: `${x(median.value)}%` }} />
        <span className={`paybar-budget${x(budget) > 70 ? ' flip' : ''}`} style={{ left: `${x(budget)}%` }}><span>Budget</span></span>
        {offer && <span className="paybar-offer" style={{ left: `${x(offer.value)}%` }} />}
      </div>
      <figcaption className="paybar-legend">
        <span><i className="sw sw-range" aria-hidden="true" />Most workers <b>{amt(p10)}–{amt(p90)}</b></span>
        <span><i className="sw sw-median" aria-hidden="true" />Median <b>{amt(median)}</b></span>
        <span><i className="sw sw-budget" aria-hidden="true" />Basic budget <b>{money(budget)}</b></span>
        {offer && <span><i className="sw sw-offer" aria-hidden="true" />Your offer <b>{amt(offer)}</b></span>}
      </figcaption>
    </figure>
  );
}

export function RealPicture({ code, groupTitle, place, household, onHours, onEdit }: {
  code: string | null; groupTitle?: string; place: Place; household: Household;
  onHours: (hours: number) => void; onEdit: () => void;
}) {
  const data = useLoaded(code, place);
  const head = (
    <div className="card-head">
      <h2 id="pic-title" className="h2">The real picture</h2>
      <InfoButton ids={['oews', 'epi', 'omb-metros']} label="the real picture" />
    </div>
  );
  const who = (
    <button className="chip chip-btn" onClick={onEdit} aria-label={`Household: ${householdWords(household)}, ${household.hours} hours a week. Edit`}>
      {householdWords(household)} · {household.hours} hrs{household.offer !== null && ` · ${hourly(household.offer)}/hr offer`}<span className="chip-edit">Edit</span>
    </button>
  );
  if (!data) return <section className="card skeleton" style={{ height: 360 }} aria-busy="true" aria-label="Loading the real picture" />;

  const county = data.budget?.counties[place.county];
  const budget = county?.total[familyType(household)];
  const top = data.meta.wages?.topCode ?? { hourly: 115, yearly: 239200 };
  const pic = data.pay && budget ? picture(data.pay.wage, budget, household, top) : null;
  const budgetLine = budget ? <p className="muted">A basic budget for {householdWords(household)} in {county!.name} is <b className="text">{money(budget)}</b> a year.</p> : null;

  if (!pic) {
    return (
      <section className="card picture" aria-labelledby="pic-title">
        {head}
        {who}
        <p>{!budget ? `EPI has no budget for ${place.countyName}, so there is no gap to show.` : !code ? 'BLS does not publish pay for this job, so there is no gap to show.' : `BLS does not publish pay for this job in ${place.label} or statewide, so there is no gap to show.`}</p>
        {budgetLine}
        {!code && <p className="fine-left">BLS state and metro pay data leaves out military jobs and a few others.</p>}
      </section>
    );
  }

  const g = pic.headlineGap;
  const even = roundTo100(g) === 0;
  const verdict = even ? 'About even' : g < 0 ? 'Short' : 'Covers it';
  const median = data.pay!.wage.h?.[3];
  const cover = pic.by === 'hour' && typeof median === 'number' && pic.gapMedian < 0 ? hoursToCover(median, pic.budget) : null;
  const { from, level, family } = data.pay!;
  const where = from.kind === 'metro' ? from.title : from.kind === 'state' ? `${from.title} statewide` : 'United States';
  const familyName = family ? data.meta.wages?.groups?.[family] ?? 'this job family' : '';

  return (
    <section className="card picture" aria-labelledby="pic-title">
      {head}
      {who}
      <div className="gap-big" aria-live="polite">
        <span className={`verdict ${even ? '' : g < 0 ? 'is-short' : 'is-covers'}`}>{verdict}</span>
        <span className="num">{even ? '±$0' : `${money(g)}${pic.headlineAtLeast && g > 0 ? '+' : ''}`}</span>
        <span className="unit">
          {even ? 'about even' : g < 0 ? 'short a year' : 'to spare a year'}{' '}
          {pic.headline === 'offer' ? `with your offer of ${hourly(household.offer!)} an hour` : level === 'family' ? `at the median pay for all ${familyName} jobs here` : 'at the median pay for this job here'}
        </span>
      </div>

      <PayBar {...pic} />

      <dl className="gaps">
        {pic.headline === 'offer' && <GapRow label="Your offer" pay={pic.offer} g={pic.gapOffer} />}
        <GapRow label="At the median" pay={pic.median} g={pic.gapMedian} />
        <GapRow label="At the lower end" pay={pic.lower} g={pic.gapLower} />
        <div className="gap-row">
          <dt>Basic budget<span className="muted">{householdWords(household)}, {county!.name}</span></dt>
          <dd className="stack"><b>{money(pic.budget)}</b><span className="muted">a year</span></dd>
        </div>
      </dl>

      {pic.by === 'hour' || household.offer !== null ? (
        <div className="hours">
          <label htmlFor="hours">Hours a week <output htmlFor="hours">{household.hours}</output></label>
          <input id="hours" type="range" min={HOURS.min} max={HOURS.max} step={1} value={household.hours}
            onChange={(e) => onHours(Number(e.target.value))} aria-valuetext={`${household.hours} hours a week`} />
        </div>
      ) : null}

      <ul className="notes">
        <li>Pay: {where}, May {from.year}. The lower end is the 25th percentile: a quarter of workers earn less.</li>
        {cover && <li>At the median, about {cover} hours a week would cover this budget.</li>}
        {pic.by === 'year' && <li>BLS reports this job’s pay by the year, so hours do not change it.</li>}
        {level === 'state' && place.metro && <li>BLS has no figure for this job in this metro, so this uses statewide pay.</li>}
        {level === 'national' && <li>BLS has no figure for this job in this state, so this uses national pay.</li>}
        {level === 'family' && <li>BLS has no figure for this job here, so this uses pay for the whole job family. Treat it as a rough guide.</li>}
        {groupTitle && <li>Pay is for the wider BLS group “{groupTitle}.”</li>}
        {county!.approx && <li>Budget uses {county!.approx}.</li>}
        {pic.headlineAtLeast && <li>BLS caps pay above {hourly(top.hourly)} an hour, so the real gap is larger.</li>}
      </ul>
    </section>
  );
}
