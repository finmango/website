// Sources open in a bottom sheet from a small info button.
import { useEffect, useState } from 'react';
import { loadJson } from '../lib/data';
import { SOURCES, type SourceId } from '../lib/sources';
import { BottomSheet } from './BottomSheet';
import { Icon } from './Icon';

export interface Meta {
  wages?: { year: number; national?: boolean; topCode: { hourly: number; yearly: number }; groups?: Record<string, string> };
  budgets?: { year: number; dollars: number };
  jobs?: { onet: string; onetRelease: string; aei: { start: string; end: string } };
}

const month = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const lastMonth = (endExclusive: string) => { const d = new Date(`${endExclusive}T12:00:00Z`); d.setUTCMonth(d.getUTCMonth() - 1); return month(d.toISOString().slice(0, 10)); };

export function useMeta() {
  const [meta, setMeta] = useState<Meta | null>(null);
  useEffect(() => { loadJson<Meta>('meta.json').then(setMeta).catch(() => setMeta({})); }, []);
  return meta;
}

export function dataYear(id: SourceId, meta: Meta | null): string {
  if (id === 'oews' && meta?.wages) return `May ${meta.wages.year} estimates`;
  if (id === 'epi' && meta?.budgets) return `${meta.budgets.year} edition, in ${meta.budgets.dollars} dollars`;
  if (id === 'onet' && meta?.jobs) return `O*NET ${meta.jobs.onet}, ${meta.jobs.onetRelease} release`;
  if (id === 'aei' && meta?.jobs) return `${month(meta.jobs.aei.start)} to ${lastMonth(meta.jobs.aei.end)}`;
  return '';
}

export function InfoButton({ ids, label }: { ids: SourceId[]; label: string }) {
  const [open, setOpen] = useState(false);
  const meta = useMeta();
  return (
    <>
      <button className="info-btn" onClick={() => setOpen(true)} aria-label={`Sources for ${label}`}>
        <Icon name="info" size={20} />
      </button>
      {open && (
        <BottomSheet title="Where this comes from" onClose={() => setOpen(false)}>
          {ids.map((id) => {
            const s = SOURCES[id];
            return (
              <section key={id} className="source">
                <h3>{s.name}</h3>
                <p className="muted">{s.publisher}{dataYear(id, meta) && ` · ${dataYear(id, meta)}`}</p>
                <p><strong>What it does not show:</strong> {s.limits}</p>
                <p className="fine-left">{s.terms} <a href={s.url} target="_blank" rel="noopener noreferrer">Open source</a></p>
              </section>
            );
          })}
        </BottomSheet>
      )}
    </>
  );
}
