// Search: look up any job's AI snapshot without picking a place.
import { useState } from 'react';
import { JobSearch } from '../components/JobSearch';
import type { Job } from '../lib/data';
import { go } from '../lib/route';
import { resultHash } from '../lib/saved';

export function Search() {
  const [job, setJob] = useState<Job | null>(null);
  return (
    <main className="screen" id="main" tabIndex={-1}>
      <header className="title-row"><h1 className="large-title">Search</h1></header>
      <section className="group">
        <div className="cell">
          <JobSearch value={job} onChange={(j) => { setJob(j); if (j) go(resultHash({ soc: j.soc, job: j.title })); }} />
        </div>
        <p className="foot">Search by job title or a common name for it, like “CNA” or “line cook.”</p>
      </section>
    </main>
  );
}
