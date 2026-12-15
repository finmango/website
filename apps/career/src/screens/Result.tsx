// Result: the job in a place. Step 3 shows the AI snapshot; the real picture
// (pay next to living costs) joins once wage and budget data are built.
import { useEffect, useState } from 'react';
import { Icon } from '../components/Icon';
import { InfoButton } from '../components/SourceSheet';
import { jobBySoc, loadJson, placeFromKey, placeText, type Job, type Place } from '../lib/data';
import { go } from '../lib/route';
import { isSaved, toggleSaved } from '../lib/saved';
import { AI_LIMIT, snapshot, TAG_WORDS, type JobFile, type TaskEntry } from '../lib/snapshot';

const SHOW = 5;

function TaskList({ tasks, label }: { tasks: TaskEntry[]; label: string }) {
  const [all, setAll] = useState(false);
  if (!tasks.length) return null;
  const shown = all ? tasks : tasks.slice(0, SHOW);
  return (
    <section className="task-group" aria-label={label}>
      <h3>{label} <span className="count">{tasks.length}</span></h3>
      <ul className="tasks">
        {shown.map(([text, , ai, tag], n) => (
          <li key={n}>
            <span>{text}</span>
            {ai && tag && <span className={`tag tag-${tag}`}>{TAG_WORDS[tag]}</span>}
          </li>
        ))}
      </ul>
      {tasks.length > SHOW && (
        <button className="link-btn" onClick={() => setAll((a) => !a)} aria-expanded={all}>
          {all ? 'Show fewer' : `Show all ${tasks.length}`}
        </button>
      )}
    </section>
  );
}

export function Result({ params }: { params: URLSearchParams }) {
  const soc = params.get('job') ?? '';
  const placeParam = params.get('place') ?? '';
  const [job, setJob] = useState<Job | null>(null);
  const [file, setFile] = useState<JobFile | null>(null);
  const [place, setPlace] = useState<Place | null>(null);
  const [failed, setFailed] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let live = true;
    setFailed(false);
    Promise.all([jobBySoc(soc, params.get('title') ?? undefined), loadJson<JobFile>(`jobs/${soc}.json`), placeParam ? placeFromKey(placeParam) : null])
      .then(([j, f, p]) => {
        if (!live) return;
        if (!j) return setFailed(true);
        setJob(j); setFile(f); setPlace(p);
        setSaved(isSaved({ soc, job: j.title, place: placeParam || undefined }));
      })
      .catch(() => live && setFailed(true));
    return () => { live = false; };
  }, [soc, placeParam]); // eslint-disable-line react-hooks/exhaustive-deps

  const back = (
    <header className="top">
      <button className="icon-btn" onClick={() => (history.length > 1 ? history.back() : go('home'))} aria-label="Back"><Icon name="back" /></button>
      <span className="top-title">Your real picture</span>
      <span style={{ width: 44 }} />
    </header>
  );

  if (failed) {
    return (
      <main className="screen" id="main" tabIndex={-1}>
        {back}
        <section className="card empty"><h1 className="h2">We could not find that job</h1><p className="muted">Try another title.</p>
          <button className="btn-accent" onClick={() => go('home')}>Search again</button></section>
      </main>
    );
  }
  if (!job || !file) {
    return (
      <main className="screen" id="main" tabIndex={-1} aria-busy="true">
        {back}
        <div className="card skeleton" style={{ height: 120 }} />
        <div className="card skeleton" style={{ height: 280 }} />
      </main>
    );
  }

  const s = snapshot(file);
  return (
    <main className="screen result" id="main" tabIndex={-1}>
      {back}
      <section className="job-head">
        <h1>{job.title}</h1>
        {job.title.toLowerCase() !== job.occupation.toLowerCase() && <p className="muted">{job.occupation}</p>}
        <div className="chips">
          {place && <span className="chip"><Icon name="pin" size={16} />{placeText(place)}</span>}
          {file.education && <span className="chip">🎓 Usually: {file.education}</span>}
        </div>
      </section>

      {place && (
        <section className="card soon">
          <h2 className="h2">Pay next to living costs</h2>
          <p className="muted">Local pay and the cost of living in {place.label} are being added next.</p>
        </section>
      )}

      <section className="card snapshot" aria-labelledby="snap-title">
        <div className="card-head">
          <h2 id="snap-title" className="h2">AI snapshot</h2>
          <InfoButton ids={['aei', 'onet']} label="the AI snapshot" />
        </div>
        {s.y > 0 && (
          <p className="big-stat">
            <span className="num">{s.x} of {s.y}</span>
            <span className="unit">tasks already use AI</span>
          </p>
        )}
        <p className="summary">{s.summary}</p>
        <p className="limit">{AI_LIMIT}</p>
        <TaskList tasks={s.used} label="AI is already used for these" />
        <TaskList tasks={s.little} label="Little AI use so far" />
      </section>

      <div className="thumb-zone">
        <button className="btn-ghost" aria-pressed={saved} onClick={() => setSaved(toggleSaved({ soc, job: job.title, place: placeParam || undefined, placeText: place ? placeText(place) : undefined }))}>
          <Icon name="saved" size={20} /> {saved ? 'Saved on this phone' : 'Save this result'}
        </button>
      </div>
    </main>
  );
}
