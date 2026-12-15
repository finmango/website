// Home: one promise, story rings, one big search card, one button.
import { useState } from 'react';
import { BottomSheet } from '../components/BottomSheet';
import { Icon } from '../components/Icon';
import { PlaceSearch } from '../components/PlaceSearch';
import { StoryRings } from '../components/StoryRings';
import { APP_NAME } from '../config';
import { placeText, type Place } from '../lib/data';

export function Home({ seen }: { seen: Set<string> }) {
  const [job, setJob] = useState('');
  const [place, setPlace] = useState<Place | null>(null);
  const [soon, setSoon] = useState(false);
  const ready = job.trim().length > 1 && place;

  return (
    <main className="screen home" id="main" tabIndex={-1}>
      <header className="top">
        <h1 className="brand">{APP_NAME}</h1>
      </header>

      <StoryRings seen={seen} />

      <section className="card search-card" aria-labelledby="promise">
        <h2 id="promise" className="promise">How is AI changing your work, and will it cover your life here?</h2>

        <div className="field">
          <label htmlFor="job">Your job, or one you want</label>
          <div className="input-wrap">
            <Icon name="work" size={20} />
            <input id="job" placeholder="Cook, nurse, cashier…" autoComplete="off" value={job} onChange={(e) => setJob(e.target.value)} />
          </div>
        </div>

        <PlaceSearch value={place} onChange={setPlace} />
      </section>

      <div className="thumb-zone">
        <button className="btn-accent" disabled={!ready} onClick={() => setSoon(true)}>
          Show me the real picture
        </button>
        <p className="fine">Free. No account. Nothing leaves your phone.</p>
      </div>

      {soon && place && (
        <BottomSheet title="Coming in the next build" onClose={() => setSoon(false)}>
          <p>
            Pay for <strong>{job.trim()}</strong> next to living costs in <strong>{placeText(place)}</strong> arrives in Step 2.
          </p>
          <p className="muted">
            {place.metro
              ? `This place uses metro-area pay (area ${place.metro}) and county living costs (county ${place.county}).`
              : `This county is outside a metro area, so it will use statewide pay and county living costs (county ${place.county}).`}
          </p>
        </BottomSheet>
      )}
    </main>
  );
}
