// The real picture: a pay bar from the 10th to the 90th percentile with the
// median marked, the yearly budget for this household in this county, and one
// big number, the gap, with words and color. The hours slider updates it live.
import type { Place } from '../lib/data';
import { gapWords, hourly, money } from '../lib/format';
import { roundTo100 } from '../lib/math';
import { HOURS, householdWords, hoursToCover, scale, type Amount, type Household } from '../lib/picture';
import type { PlaceData, View } from '../lib/placeData';
import { InfoButton } from './SourceSheet';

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

export function RealPicture({ data, v, code, groupTitle, place, household, onHours, onEdit }: {
  data: PlaceData | null; v: View | null; code: string | null; groupTitle?: string; place: Place; household: Household;
  onHours: (hours: number) => void; onEdit: () => void;
}) {
  const head = (
    <div className="group-head">
      <h2 id="pic-title" className="group-title">The real picture</h2>
      <InfoButton ids={['oews', 'epi', 'omb-metros']} label="the real picture" />
    </div>
  );
  const who = (
    <button className="row" onClick={onEdit}>
      <span className="row-main">
        <span className="row-sub">Household</span>
        <span>{householdWords(household)} · {household.hours} hrs a week{household.offer !== null && ` · ${hourly(household.offer)}/hr offer`}</span>
      </span>
      <span className="link-btn" style={{ minHeight: 0 }}>Edit</span>
    </button>
  );
  if (!data || !v) return <section className="skeleton" style={{ height: 420 }} aria-busy="true" aria-label="Loading the real picture" />;

  const { county, budget, top, pic, pay } = v;

  if (!pic) {
    return (
      <section className="group" aria-labelledby="pic-title">
        {head}
        <div className="cell picture">
          {who}
          <div className="pad">
            <p>{!budget ? `EPI has no budget for ${place.countyName}, so there is no gap to show.` : !code ? 'BLS does not publish pay for this job, so there is no gap to show.' : `BLS does not publish pay for this job in ${place.label} or statewide, so there is no gap to show.`}</p>
            {budget ? <p className="muted">A basic budget for {householdWords(household)} in {county!.name} is <b className="text">{money(budget)}</b> a year.</p> : null}
          </div>
        </div>
        {!code && <p className="foot">BLS state and metro pay data leaves out military jobs and a few others.</p>}
      </section>
    );
  }

  const g = pic.headlineGap;
  const even = roundTo100(g) === 0;
  const tone = even ? '' : g < 0 ? 'is-short' : 'is-covers';
  const verdict = even ? 'About even' : g < 0 ? 'Short' : 'Covers it';
  const median = pay!.wage.h?.[3];
  const cover = pic.by === 'hour' && typeof median === 'number' && pic.gapMedian < 0 ? hoursToCover(median, pic.budget) : null;
  const { from, level, family } = pay!;
  const where = from.kind === 'metro' ? from.title : from.kind === 'state' ? `${from.title} statewide` : 'United States';
  const familyName = family ? data.meta.wages?.groups?.[family] ?? 'this job family' : '';

  return (
    <section className="group" aria-labelledby="pic-title">
      {head}
      <div className="cell picture">
        {who}
        <div className="pad">
          <div className="gap-big" aria-live="polite">
            <span className={`verdict ${tone}`}>{verdict}</span>
            <span className={`num ${tone}`}>{even ? '±$0' : `${money(g)}${pic.headlineAtLeast && g > 0 ? '+' : ''}`}</span>
            <span className="unit">
              {even ? 'about even' : g < 0 ? 'short a year' : 'to spare a year'}{' '}
              {pic.headline === 'offer' ? `with your offer of ${hourly(household.offer!)} an hour` : level === 'family' ? `at the median pay for all ${familyName} jobs here` : 'at the median pay for this job here'}
            </span>
          </div>
          <PayBar {...pic} />
        </div>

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
      </div>

      <ul className="foot-list">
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
