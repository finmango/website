// About you: optional and skippable. Household, hours a week, and an hourly
// offer if you have one. Everything stays in the URL, nothing is stored.
import { useState } from 'react';
import { TeacherPrompt } from '../components/TeacherPrompt';
import { Icon } from '../components/Icon';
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
      <header className="top">
        <button className="icon-btn" onClick={() => (history.length > 1 ? history.back() : go('home'))} aria-label="Back"><Icon name="back" /></button>
        <span className="top-title">About you</span>
        <button className="link-btn skip-btn" onClick={() => show(readHousehold(params))}>Skip</button>
      </header>

      <section className="card" aria-labelledby="about-title">
        <h1 id="about-title" className="h2">Who are you covering?</h1>
        <p className="muted">Optional. It sizes the budget to your home.</p>
        <Choice legend="Adults" options={[1, 2] as (1 | 2)[]} value={h.adults} onChange={(adults) => set({ adults })} />
        <Choice legend="Kids" options={[0, 1, 2, 3, 4] as Household['kids'][]} value={h.kids} onChange={(kids) => set({ kids })} />
      </section>

      <section className="card" aria-labelledby="work-title">
        <h2 id="work-title" className="h2">Your work</h2>
        <div className="stepper-row">
          <span id="hours-label">Hours a week</span>
          <div className="stepper">
            <button className="icon-btn" aria-label="Fewer hours" disabled={h.hours <= HOURS.min} onClick={() => set({ hours: Math.max(HOURS.min, h.hours - 1) })}><Icon name="minus" size={20} /></button>
            <output aria-labelledby="hours-label" aria-live="polite">{h.hours}</output>
            <button className="icon-btn" aria-label="More hours" disabled={h.hours >= HOURS.max} onClick={() => set({ hours: Math.min(HOURS.max, h.hours + 1) })}><Icon name="plus" size={20} /></button>
          </div>
        </div>
        <label className="field" htmlFor="offer">
          <span>Have an offer? Hourly pay</span>
          <span className="input-wrap money-input">
            <span aria-hidden="true">$</span>
            <input id="offer" inputMode="decimal" autoComplete="off" placeholder="e.g. 18.50" value={offerText}
              aria-invalid={bad} aria-describedby="offer-help" onChange={(e) => setOfferText(e.target.value)} />
            <span aria-hidden="true">/hr</span>
          </span>
          <span id="offer-help" className={bad ? 'field-error' : 'fine-left'}>{bad ? 'Use a number like 18.50.' : 'Leave blank to use local pay.'}</span>
        </label>
      </section>

      <TeacherPrompt id="about" />

      <div className="thumb-zone">
        <button className="btn-accent" disabled={bad} onClick={() => show({ ...h, offer: bad ? null : offer })}>See my real picture</button>
        <p className="fine">Stays on this phone. Nothing is sent.</p>
      </div>
    </main>
  );
}
