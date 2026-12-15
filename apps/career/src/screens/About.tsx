// About you: optional and skippable. Household, hours a week, and an hourly
// offer if you have one. Everything stays in the URL, nothing is stored.
import { useState } from 'react';
import { TeacherPrompt } from '../components/TeacherPrompt';
import { Icon } from '../components/Icon';
import { NavBar } from '../components/NavBar';
import { HOURS, parseOffer, readHousehold, writeHousehold, type Household } from '../lib/picture';
import { go } from '../lib/route';

function Choice<T extends number>({ legend, options, value, onChange, words }: { legend: string; options: T[]; value: T; onChange: (v: T) => void; words?: (v: T) => string }) {
  return (
    <fieldset className="seg-group">
      <legend>{legend}</legend>
      <div className="seg">
        {options.map((o) => (
          <label key={o} className="seg-item">
            <input type="radio" name={legend} value={o} checked={o === value} onChange={() => onChange(o)} />
            <span>{words ? words(o) : o}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function About({ params }: { params: URLSearchParams }) {
  const [h, setH] = useState<Household>(() => readHousehold(params));
  const [offerText, setOfferText] = useState(h.offer !== null ? h.offer.toFixed(2) : '');
  const offer = parseOffer(offerText);
  const bad = Number.isNaN(offer);
  const set = (patch: Partial<Household>) => setH((x) => ({ ...x, ...patch }));
  const show = (use: Household) => go(`result?${writeHousehold(params, use)}`);

  return (
    <main className="screen about" id="main" tabIndex={-1}>
      <NavBar title="About you" right={<button className="nav-text" onClick={() => show(readHousehold(params))}>Skip</button>} />

      <section className="group" aria-labelledby="about-title">
        <h1 id="about-title" className="group-title">Who are you covering?</h1>
        <div className="cell form-cell">
          <Choice legend="Adults" options={[1, 2] as (1 | 2)[]} value={h.adults} onChange={(adults) => set({ adults })} />
          <Choice legend="Kids" options={[0, 1, 2, 3, 4] as Household['kids'][]} value={h.kids} onChange={(kids) => set({ kids })} />
        </div>
        <p className="foot">Optional. It sizes the budget to your home.</p>
      </section>

      <section className="group" aria-labelledby="work-title">
        <h2 id="work-title" className="group-title">Your work</h2>
        <div className="cell form-cell">
          <div className="stepper-row">
            <span id="hours-label">Hours a week</span>
            <span className="stepper-row" style={{ gap: 12 }}>
              <output aria-labelledby="hours-label" aria-live="polite" className="muted" style={{ fontVariantNumeric: 'tabular-nums' }}>{h.hours}</output>
              <span className="stepper">
                <button className="icon-btn" aria-label="Fewer hours" disabled={h.hours <= HOURS.min} onClick={() => set({ hours: Math.max(HOURS.min, h.hours - 1) })}><Icon name="minus" size={18} stroke={2.2} /></button>
                <button className="icon-btn" aria-label="More hours" disabled={h.hours >= HOURS.max} onClick={() => set({ hours: Math.min(HOURS.max, h.hours + 1) })}><Icon name="plus" size={18} stroke={2.2} /></button>
              </span>
            </span>
          </div>
          <div className="sep-line" />
          <label className="field" htmlFor="offer">
            <span>Have an offer? Hourly pay</span>
            <span className="input-wrap money-input">
              <span aria-hidden="true">$</span>
              <input id="offer" inputMode="decimal" autoComplete="off" placeholder="e.g. 18.50" value={offerText}
                aria-invalid={bad} aria-describedby="offer-help" onChange={(e) => setOfferText(e.target.value)} />
              <span aria-hidden="true">/hr</span>
            </span>
            <span id="offer-help" className={bad ? 'field-error' : 'field-help'}>{bad ? 'Use a number like 18.50.' : 'Leave blank to use local pay.'}</span>
          </label>
        </div>
      </section>

      <TeacherPrompt id="about" />

      <div className="thumb-zone">
        <button className="btn-primary" disabled={bad} onClick={() => show({ ...h, offer: bad ? null : offer })}>See my real picture</button>
        <p className="fine">Stays on this phone. Nothing is sent.</p>
      </div>
    </main>
  );
}
