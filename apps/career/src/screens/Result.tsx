// Result: the job in a place. The real picture (pay next to living costs),
// then the AI snapshot. Inputs live in the URL so the link can be shared.
import { useEffect, useState } from 'react';
import { Icon } from '../components/Icon';
import { NavBar } from '../components/NavBar';
import { PlaceSearch } from '../components/PlaceSearch';
import { NextStep } from '../components/NextStep';
import { TeacherPrompt } from '../components/TeacherPrompt';
import { RealPicture } from '../components/RealPicture';
import { ShareBar } from '../components/ShareBar';
import { money } from '../lib/format';
import { roundTo100 } from '../lib/math';
import { householdWords } from '../lib/picture';
import type { ShareCard } from '../lib/shareImage';
import { InfoButton } from '../components/SourceSheet';
import { jobBySoc, loadJson, placeFromKey, placeKey, placeText, type Job, type Place } from '../lib/data';
import { nextStep, paths } from '../lib/nextStep';
import { readHousehold, writeHousehold, type Household } from '../lib/picture';
import { usePlaceData, view } from '../lib/placeData';
import { go } from '../lib/route';
import { isSaved, resultParams, toggleSaved } from '../lib/saved';
import { AI_LIMIT, snapshot, TAG_WORDS, type JobFile, type TaskEntry } from '../lib/snapshot';

const SHOW = 5;

function TaskList({ tasks, label }: { tasks: TaskEntry[]; label: string }) {
  const [all, setAll] = useState(false);
  if (!tasks.length) return null;
  const shown = all ? tasks : tasks.slice(0, SHOW);
  return (
    <section className="task-group" aria-label={label}>
      <h3>{label} <span className="count">{tasks.length}</span></h3>
      <ul className="list tasks">
        {shown.map(([text, , ai, tag], n) => (
          <li key={n} className="row">
            <span>{text}</span>
            {ai && tag && <span className="tag-text">{TAG_WORDS[tag]}</span>}
          </li>
        ))}
        {tasks.length > SHOW && (
          <li><button className="row more-row" onClick={() => setAll((a) => !a)} aria-expanded={all}>
            {all ? 'Show fewer' : `Show all ${tasks.length}`}
          </button></li>
        )}
      </ul>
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
  const [household, setHousehold] = useState<Household>(() => readHousehold(params));
  const householdQuery = writeHousehold(new URLSearchParams(), household).toString() || undefined;
  const setHours = (hours: number) => {
    const next = { ...household, hours };
    setHousehold(next);
    // Keep the link current without a new history entry for every slider step.
    history.replaceState(history.state, '', `#/result?${writeHousehold(params, next)}`);
  };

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
  const placeData = usePlaceData(place);

  const back = <NavBar title="Your result" />;

  if (failed) {
    return (
      <main className="screen" id="main" tabIndex={-1}>
        {back}
        <section className="cell empty"><h1 className="group-title">We could not find that job</h1><p className="muted">Try another title.</p>
          <button className="btn-primary" onClick={() => go('home')}>Search again</button></section>
      </main>
    );
  }
  if (!job || !file) {
    return (
      <main className="screen" id="main" tabIndex={-1} aria-busy="true">
        {back}
        <div className="skeleton" style={{ height: 120 }} />
        <div className="skeleton" style={{ height: 320 }} />
      </main>
    );
  }

  const s = snapshot(file);
  const code = file.pay === undefined ? soc : file.pay?.[0] ?? null;
  const v = place && placeData ? view(placeData, code, place, household) : null;
  const options = v?.pic && placeData ? paths(file.related, placeData.files, household, v.top, v.pic.median.value, v.budget) : [];
  // Wait for the place's data before picking, so the card does not change under the reader.
  const step = place && !placeData ? null : nextStep(v?.pic?.headlineGap ?? null, s.level, file, options);
  const pic = v?.pic ?? null;
  const card: ShareCard = {
    job: job.title,
    place: place ? placeText(place) : null,
    verdict: pic ? (roundTo100(pic.headlineGap) === 0 ? 'About even' : pic.headlineGap < 0 ? 'Short' : 'Covers it') : null,
    gap: pic ? pic.headlineGap : null,
    gapLine: pic ? `${pic.headlineGap < 0 ? 'short' : 'to spare'} a year ${pic.headline === 'offer' ? 'with this job offer' : 'at the median pay here'}` : null,
    lines: pic && v?.budget ? [`Median pay: ${money(pic.median.value)}${pic.median.atLeast ? '+' : ''} a year`, `Basic budget, ${householdWords(household)}: ${money(v.budget)} a year`] : [],
    ai: s.y > 0 ? `${s.x} of ${s.y} tasks already use AI` : null,
    next: !step ? null : step.kind === 'paths' ? `${step.options[0].title} pays ${money(step.options[0].gain)} more a year here` : step.kind === 'skill' ? `Build one skill: ${step.task}` : 'Ask an employer about hours and training',
    sources: 'Pay: BLS OEWS, May 2025. Budget: EPI Family Budget Calculator, 2026. Tasks: O*NET 31.0. AI use: Anthropic Economic Index.',
  };
  const openJob = (otherSoc: string, title: string) =>
    go(`result?${writeHousehold(resultParams({ soc: otherSoc, job: title, place: placeParam || undefined }), household)}`);
  return (
    <main className="screen result" id="main" tabIndex={-1}>
      {back}
      <section className="job-head">
        <h1>{job.title}</h1>
        {job.title.toLowerCase() !== job.occupation.toLowerCase() && <p className="muted">{job.occupation}</p>}
        {(place || file.education) && (
          <div className="meta">
            {place && <span className="meta-line"><Icon name="pin" size={16} />{placeText(place)}</span>}
            {file.education && <span className="meta-line"><Icon name="cap" size={16} />Usually: {file.education}</span>}
          </div>
        )}
      </section>

      <div className="cols">
      <div className="col">
      {place ? (
        <RealPicture
          data={placeData}
          v={v}
          code={code}
          groupTitle={file.pay?.[1]}
          place={place}
          household={household}
          onHours={setHours}
          onEdit={() => go(`about?${writeHousehold(params, household)}`)}
        />
      ) : (
        <section className="group" aria-labelledby="pick-title">
          <h2 id="pick-title" className="group-title">See pay next to living costs</h2>
          <div className="cell">
            <PlaceSearch value={null} onChange={(p) => p && go(`about?${resultParams({ soc, job: job.title, place: placeKey(p) })}`)} />
          </div>
          <p className="foot">Pick a place to see local pay and a basic budget.</p>
        </section>
      )}

      {place && <TeacherPrompt id="picture" />}

      </div>
      <div className="col">
      <section className="group snapshot" aria-labelledby="snap-title">
        <div className="group-head">
          <h2 id="snap-title" className="group-title">AI snapshot</h2>
          <InfoButton ids={['aei', 'onet']} label="the AI snapshot" />
        </div>
        <div className="cell">
          {s.y > 0 && (
            <p className="big-stat">
              <span className="num">{s.x} of {s.y}</span>
              <span className="unit">tasks already use AI</span>
            </p>
          )}
          <p>{s.summary}</p>
        </div>
        <p className="foot">{AI_LIMIT}</p>
        <TaskList tasks={s.used} label="AI is already used for these" />
        <TaskList tasks={s.little} label="Little AI use so far" />
      </section>

      <TeacherPrompt id="snapshot" />

      {step ? <NextStep step={step} open={openJob} /> : <div className="skeleton" style={{ height: 200 }} aria-busy="true" />}

      <TeacherPrompt id="next" />

      <ShareBar card={card} fileName={`nextstep-${soc}.png`}>
        <button className="row save-row" aria-pressed={saved} onClick={() => setSaved(toggleSaved({ soc, job: job.title, place: placeParam || undefined, placeText: place ? placeText(place) : undefined, household: householdQuery }))}>
          <span className="row-main">{saved ? 'Saved on this phone' : 'Save this result'}</span>
          <span className="row-icon"><Icon name={saved ? 'check' : 'saved'} size={22} /></span>
        </button>
      </ShareBar>
      </div>
      </div>
    </main>
  );
}
