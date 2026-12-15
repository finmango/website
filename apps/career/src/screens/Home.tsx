// Home: the name, story rings, one question with two search fields, one button.
import { useState } from 'react';
import { TeacherPrompt } from '../components/TeacherPrompt';
import { JobSearch } from '../components/JobSearch';
import { Logo, PoweredBy } from '../components/Logo';
import { PlaceSearch } from '../components/PlaceSearch';
import { StoryRings } from '../components/StoryRings';
import { placeKey, type Job, type Place } from '../lib/data';
import { go } from '../lib/route';
import { resultParams } from '../lib/saved';

export function Home({ seen }: { seen: Set<string> }) {
  const [job, setJob] = useState<Job | null>(null);
  const [place, setPlace] = useState<Place | null>(null);
  const ready = job && place;

  return (
    <main className="screen home" id="main" tabIndex={-1}>
      <header className="title-row">
        <h1 className="large-title"><Logo size={36} /></h1>
        <PoweredBy />
      </header>

      <StoryRings seen={seen} />

      <section className="group" aria-labelledby="promise">
        <h2 id="promise" className="promise">How is AI changing your work, and will it cover your life here?</h2>
        <div className="cell">
          <JobSearch value={job} onChange={setJob} />
          <PlaceSearch value={place} onChange={setPlace} />
        </div>
      </section>

      <TeacherPrompt id="home" />

      <div className="thumb-zone">
        <button className="btn-primary" disabled={!ready} onClick={() => ready && go(`about?${resultParams({ soc: job.soc, job: job.title, place: placeKey(place) })}`)}>
          Show me the real picture
        </button>
        <p className="fine">Free, with no sign-up. What you type stays on your phone. <a href="#/notes">Data notes</a></p>
      </div>
    </main>
  );
}
