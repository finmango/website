// Jobs: O*NET 31.0 (tasks, titles, related jobs, education) joined with
// Anthropic Economic Index task-level AI use. One JSON file per 6-digit SOC code,
// plus one search index of job titles and common nicknames.
import fs from 'node:fs';
import path from 'node:path';
import { LayoutError, delimitedRows, type Row } from './lib/table';

export type AiTag = 'assist' | 'auto' | null;
/** [task text, core task?, AI observed?, assist/auto tag] */
export type TaskEntry = [string, boolean, boolean, AiTag];

export interface JobFile {
  soc: string;
  title: string;
  about: string;
  education: string | null;
  zone: number | null;
  tasks: TaskEntry[];
  /** O*NET related jobs: [soc, title, BLS pay code or null, typical education or null]. */
  related: RelatedJob[];
  /** BLS pay code: [code] when it is the job's own, [code, BLS title] when pay comes from a wider BLS line, null when BLS has none. */
  pay?: [string] | [string, string] | null;
}

export type RelatedJob = [string, string, string | null, string | null];

/** [title people search for, soc, rank: 0 O*NET title, 1 common title, 2 other] */
export type JobIndexEntry = [string, string, 0 | 1 | 2];

export const EDUCATION: Record<string, string> = {
  '1': 'No high school diploma',
  '2': 'High school diploma or GED',
  '3': 'Certificate after high school',
  '4': 'Some college',
  '5': "Associate's degree",
  '6': "Bachelor's degree",
  '7': 'Certificate after a bachelor’s',
  '8': "Master's degree",
  '9': 'Certificate after a master’s',
  '10': 'Professional degree (law, medicine)',
  '11': 'Doctoral degree',
  '12': 'Post-doctoral training',
};

const tsv = (dir: string, name: string, required: string[]): Row[] => {
  const file = path.join(dir, name);
  if (!fs.existsSync(file)) throw new LayoutError(`missing ${file}: run npm run data:fetch`);
  const rows = delimitedRows(file, '\t');
  const have = Object.keys(rows[0] ?? {});
  const miss = required.filter((r) => !have.includes(r));
  if (miss.length) throw new LayoutError(`${name}: missing columns ${miss.join(', ')} (has ${have.join(', ')})`);
  return rows;
};

export const socOf = (onetSoc: string) => onetSoc.slice(0, 7);

/**
 * Where a SOC code has a general O*NET occupation (.00) plus specialties
 * (.01, .02, ...), use the general one so people see one job, not five.
 */
export function pickOnetCodes(codes: string[]): Map<string, string[]> {
  const bySoc = new Map<string, string[]>();
  for (const c of codes) (bySoc.get(socOf(c)) ?? bySoc.set(socOf(c), []).get(socOf(c))!).push(c);
  for (const [soc, list] of bySoc) {
    const general = list.find((c) => c.endsWith('.00'));
    bySoc.set(soc, general ? [general] : list.sort());
  }
  return bySoc;
}

export interface AiUse { observed: Set<string>; tag: Map<string, AiTag>; period: { start: string; end: string }; droppedNotWork: number }

/**
 * A task counts as AI use at work only when at least this share of its
 * conversations were for work. Without it, home cooks asking for recipes
 * make "Season and cook food" look like AI is changing restaurant cooks' jobs.
 */
export const MIN_WORK_PCT = 10;

/** Assist vs automate: which bucket holds more of the task's conversations. */
export function tagFrom(aug: number[], auto: number[]): AiTag {
  if (!aug.length || !auto.length) return null;
  const a = aug.reduce((s, v) => s + v, 0) / aug.length;
  const b = auto.reduce((s, v) => s + v, 0) / auto.length;
  if (Math.abs(a - b) < 10) return null; // too close to call: no tag
  return a > b ? 'assist' : 'auto';
}

/**
 * Read AEI release CSVs (global, O*NET task level). Streams: the files are large.
 * A task counts as observed when the release publishes it at all: a published
 * row met the index's privacy thresholds, and shares are rounded, so a real
 * task can show 0.0. The assist/automate tag comes only from Claude.ai chats
 * (people at work); API traffic is mostly businesses' own pipelines and is
 * about 90% automation for every task, which would drown the signal.
 */
export async function readAei(files: string[]): Promise<AiUse> {
  const { createInterface } = await import('node:readline');
  const published = new Set<string>();
  const work = new Map<string, number[]>();
  const aug = new Map<string, number[]>();
  const auto = new Map<string, number[]>();
  let start = '9999', end = '0000';
  for (const file of files) {
    const tagSource = /claude_ai/.test(path.basename(file));
    const rl = createInterface({ input: fs.createReadStream(file) });
    let header: string[] | null = null;
    for await (const line of rl) {
      if (!header) {
        header = line.split(',');
        for (const k of ['date_start', 'date_end', 'geo_level', 'category_name', 'hierarchy_level', 'metric_id', 'value', 'node_external_id']) {
          if (!header.includes(k)) throw new LayoutError(`${file}: missing column ${k}`);
        }
        continue;
      }
      // Quick filter before the full CSV parse.
      if (!line.includes(',global,onet,0,')) continue;
      const v = parseCsvLine(line);
      const r = Object.fromEntries(header.map((h, i) => [h, v[i]]));
      if (r.geo_level !== 'global' || r.category_name !== 'onet' || r.hierarchy_level !== '0') continue;
      const id = r.node_external_id;
      if (r.date_start < start) start = r.date_start;
      if (r.date_end > end) end = r.date_end;
      if (r.metric_id === 'pct') published.add(id);
      else if (r.metric_id === 'use_case_work_pct') (work.get(id) ?? work.set(id, []).get(id)!).push(Number(r.value));
      else if (!tagSource) continue;
      else if (r.metric_id === 'collaboration_bucket_augmentation_pct') (aug.get(id) ?? aug.set(id, []).get(id)!).push(Number(r.value));
      else if (r.metric_id === 'collaboration_bucket_automation_pct') (auto.get(id) ?? auto.set(id, []).get(id)!).push(Number(r.value));
    }
  }
  if (!published.size) throw new LayoutError(`no task-level rows in ${files.join(', ')}`);
  // Work use: the highest of the source/month averages. A task with no
  // published work share cannot be confirmed as work use, so it is left out.
  const observed = new Set<string>();
  for (const id of published) {
    const w = work.get(id) ?? [];
    if (w.length && Math.max(...w) >= MIN_WORK_PCT) observed.add(id);
  }
  const tag = new Map<string, AiTag>();
  for (const id of observed) tag.set(id, tagFrom(aug.get(id) ?? [], auto.get(id) ?? []));
  return { observed, tag, period: { start, end }, droppedNotWork: published.size - observed.size };
}

export function parseCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = '', q = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (q) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') q = false;
      else cur += ch;
    } else if (ch === '"') q = true;
    else if (ch === ',') { out.push(cur); cur = ''; }
    else cur += ch;
  }
  out.push(cur);
  return out;
}

export function buildJobs(onetDir: string, ai: AiUse) {
  const occ = tsv(onetDir, 'Occupation Data.txt', ['o_net_soc_code', 'title', 'description']);
  const tasks = tsv(onetDir, 'Task Statements.txt', ['o_net_soc_code', 'task_id', 'task', 'task_type']);
  const related = tsv(onetDir, 'Related Occupations.txt', ['o_net_soc_code', 'related_o_net_soc_code', 'relatedness_tier', 'index']);
  const zones = tsv(onetDir, 'Job Zones.txt', ['o_net_soc_code', 'job_zone']);
  const edu = tsv(onetDir, 'Education.txt', ['o_net_soc_code', 'scale_id', 'category', 'data_value']);
  const reported = tsv(onetDir, 'Sample of Reported Titles.txt', ['o_net_soc_code', 'reported_job_title', 'shown_in_my_next_move']);

  const occByCode = new Map(occ.map((o) => [o.o_net_soc_code, o]));
  const chosen = pickOnetCodes(occ.map((o) => o.o_net_soc_code));
  const codeToSoc = new Map<string, string>();
  for (const [soc, codes] of chosen) for (const c of codes) codeToSoc.set(c, soc);

  const tasksBy = new Map<string, Row[]>();
  for (const t of tasks) (tasksBy.get(t.o_net_soc_code) ?? tasksBy.set(t.o_net_soc_code, []).get(t.o_net_soc_code)!).push(t);
  const zoneBy = new Map(zones.map((z) => [z.o_net_soc_code, Number(z.job_zone)]));
  // Typical education: the level the most workers say the job requires.
  const eduBy = new Map<string, { cat: string; v: number }>();
  for (const e of edu) {
    if (e.scale_id !== 'RL') continue;
    const v = Number(e.data_value);
    const cur = eduBy.get(e.o_net_soc_code);
    if (!cur || v > cur.v) eduBy.set(e.o_net_soc_code, { cat: e.category, v });
  }
  const relBy = new Map<string, Row[]>();
  for (const r of related) {
    if (!/^Primary/.test(r.relatedness_tier)) continue;
    (relBy.get(r.o_net_soc_code) ?? relBy.set(r.o_net_soc_code, []).get(r.o_net_soc_code)!).push(r);
  }

  const files: JobFile[] = [];
  for (const [soc, codes] of chosen) {
    const main = occByCode.get(codes[0])!;
    const seen = new Set<string>();
    const list: TaskEntry[] = [];
    for (const code of codes) {
      for (const t of tasksBy.get(code) ?? []) {
        const key = t.task.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        const obs = ai.observed.has(t.task_id);
        list.push([t.task, t.task_type !== 'Supplemental', obs, obs ? ai.tag.get(t.task_id) ?? null : null]);
      }
    }
    // Core tasks first, then AI-observed first within each group: stable and readable.
    list.sort((a, b) => Number(b[1]) - Number(a[1]));
    const rel: RelatedJob[] = [];
    const relSeen = new Set([soc]);
    for (const code of codes) {
      for (const r of (relBy.get(code) ?? []).sort((a, b) => Number(a.index) - Number(b.index))) {
        const rs = socOf(r.related_o_net_soc_code);
        if (relSeen.has(rs) || !chosen.has(rs)) continue;
        relSeen.add(rs);
        const re = eduBy.get(chosen.get(rs)![0]);
        rel.push([rs, occByCode.get(chosen.get(rs)![0])!.title, null, re ? EDUCATION[re.cat] ?? null : null]);
      }
    }
    const e = eduBy.get(codes[0]);
    files.push({
      soc,
      title: codes.length === 1 ? main.title : occByCode.get(codes[0])!.title,
      about: main.description,
      education: e ? EDUCATION[e.cat] ?? null : null,
      zone: zoneBy.get(codes[0]) ?? null,
      tasks: list,
      related: rel.slice(0, 20),
    });
  }

  // Search index: O*NET titles, then titles workers reported (the common ones
  // that My Next Move shows first). Every O*NET code points at its SOC file.
  const index: JobIndexEntry[] = [];
  const idxSeen = new Set<string>();
  const add = (title: string, code: string, rank: 0 | 1 | 2) => {
    const soc = socOf(code);
    if (!chosen.has(soc)) return;
    const k = `${title.toLowerCase()}|${soc}`;
    if (idxSeen.has(k)) return;
    idxSeen.add(k);
    index.push([title, soc, rank]);
  };
  for (const o of occ) add(o.title, o.o_net_soc_code, 0);
  for (const r of reported) add(r.reported_job_title, r.o_net_soc_code, r.shown_in_my_next_move === 'Y' ? 1 : 2);
  index.sort((a, b) => a[2] - b[2] || a[0].localeCompare(b[0]));
  return { files, index };
}
