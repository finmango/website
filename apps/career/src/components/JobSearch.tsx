import { searchJobs, type Job } from '../lib/data';
import { Combobox } from './Combobox';

export function JobSearch({ value, onChange }: { value: Job | null; onChange: (j: Job | null) => void }) {
  return (
    <Combobox<Job>
      label="Your job, or one you want"
      placeholder="Cook, nurse, cashier…"
      icon="work"
      inputId="job"
      value={value}
      text={(j) => j.title}
      search={searchJobs}
      keyOf={(j) => `${j.title}-${j.soc}`}
      render={(j) => (<><strong>{j.title}</strong>{j.title.toLowerCase() !== j.occupation.toLowerCase() && <span>{j.occupation}</span>}</>)}
      onChange={onChange}
    />
  );
}
