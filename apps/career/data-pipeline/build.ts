// Build public/data from the raw files in data-pipeline/raw.
//   npm run data:build              all sources; fails if any is missing
//   npm run data:build -- --partial write what is there (places always)
import fs from 'node:fs';
import path from 'node:path';
import { buildPlaces, shardOf, type PlaceEntry } from './places';
import AdmZip from 'adm-zip';
import { findOewsFile, payCodeFor, readOews, topCodeFrom, type Occupation } from './wages';
import { findEpiFile, readEpi } from './budgets';
import { buildJobs, readAei } from './jobs';
import { LayoutError } from './lib/table';

const here = path.dirname(new URL(import.meta.url).pathname);
const RAW = path.join(here, 'raw');
const OUT = path.join(here, '..', 'public', 'data');
const partial = process.argv.includes('--partial');

const write = (rel: string, data: unknown) => {
  const file = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data));
};
const fresh = (dir: string) => fs.rmSync(path.join(OUT, dir), { recursive: true, force: true });

const problems: string[] = [];
const missing: string[] = [];
const meta: Record<string, unknown> = { built: new Date().toISOString().slice(0, 10) };

// Places (Census + OMB): always available.
const places = await buildPlaces(RAW);
fresh('places');
const shards = new Map<string, PlaceEntry[]>();
for (const e of places.entries) (shards.get(shardOf(e[0])) ?? shards.set(shardOf(e[0]), []).get(shardOf(e[0]))!).push(e);
for (const [k, list] of shards) write(`places/${k}.json`, list);
write('metros.json', places.metros);
meta.places = { entries: places.entries.length, counties: places.counties.size, metros: Object.keys(places.metros).length, dropped: places.dropped.length, census: 2020, omb: 2023 };
console.log(`places: ${places.entries.length} entries, ${places.counties.size} counties, ${Object.keys(places.metros).length} metros (${places.dropped.length} CT villages dropped)`);

// Wages (BLS OEWS).
const occupations = new Map<string, Occupation>();
try {
  const msaFile = findOewsFile(RAW, 'MSA');
  const metro = await readOews(msaFile, 'metro', occupations);
  const notes = new AdmZip(msaFile).getEntry('xl/sharedStrings.xml')?.getData().toString('utf8') ?? '';
  const topCode = topCodeFrom(notes);
  const state = await readOews(findOewsFile(RAW, 'state'), 'state', occupations);
  if (metro.year !== state.year) problems.push(`OEWS metro file is ${metro.year} but state file is ${state.year}`);
  // National file (optional): pay for jobs BLS does not publish in a state.
  const natFile = findOewsFile(RAW, 'national', true);
  const national = natFile ? await readOews(natFile, 'national', occupations) : null;
  if (national && national.year !== metro.year) problems.push(`OEWS national file is ${national.year} but metro file is ${metro.year}`);
  fresh('wages');
  for (const f of [...metro.files.values(), ...state.files.values(), ...(national?.files.values() ?? [])]) write(`wages/${f.area}.json`, f);
  write('occupations.json', [...occupations.values()].sort((a, b) => a.soc.localeCompare(b.soc)).map((o) => [o.soc, o.title, o.group]));
  // Join check: every metro a county points at must have a wage file, and the
  // other way round. A mismatch means BLS and OMB disagree on metro codes.
  for (const code of Object.keys(places.metros)) if (!metro.files.has(code)) problems.push(`metro ${code} ${places.metros[code]}: no BLS wage file`);
  for (const code of metro.files.keys()) if (!places.metros[code]) problems.push(`BLS metro ${code} ${metro.files.get(code)!.title}: not in the OMB 2023 metro list`);
  meta.wages = { year: metro.year, metros: metro.files.size, states: state.files.size, occupations: occupations.size, national: !!national, topCode,
    groups: Object.fromEntries([...occupations.values()].filter((o) => o.group === 'major').map((o) => [o.soc, o.title.replace(/ Occupations$/, '')])) };
  console.log(`wages: May ${metro.year}, ${metro.files.size} metros, ${state.files.size} states${national ? ', national' : ' (no national file: rare jobs use their job family)'}, ${occupations.size} occupations`);
} catch (e) {
  if (!(e instanceof LayoutError)) throw e;
  missing.push(`wages: ${e.message}`);
}

// Budgets (EPI).
try {
  const budgets = await readEpi(findEpiFile(RAW));
  // Connecticut: EPI still uses the 8 old counties. Each planning region
  // borrows the budget of the old county most of its towns came from.
  for (const [region, olds] of places.ctRegionOldCounties) {
    const ct = budgets.get('09');
    if (!ct || ct.counties[region]) continue;
    const [oldFips] = [...olds].sort((a, b) => b[1] - a[1])[0];
    const src = ct.counties[oldFips];
    if (!src) continue;
    ct.counties[region] = { name: places.counties.get(region)!.name, total: src.total, approx: `${src.name} (EPI uses Connecticut's old counties)` };
  }
  fresh('budgets');
  let n = 0;
  for (const [st, f] of budgets) { write(`budgets/${st}.json`, f); n += Object.keys(f.counties).length; }
  const have = new Set([...budgets.values()].flatMap((f) => Object.keys(f.counties)));
  const lacking = [...places.counties.keys()].filter((fips) => !have.has(fips));
  if (lacking.length) problems.push(`${lacking.length} counties have no EPI budget, e.g. ${lacking.slice(0, 8).join(', ')}`);
  const { year, dollars } = [...budgets.values()][0];
  meta.budgets = { year, dollars, counties: n };
  console.log(`budgets: EPI ${year} edition (${dollars} dollars), ${n} counties`);
} catch (e) {
  if (!(e instanceof LayoutError)) throw e;
  missing.push(`budgets: ${e.message}`);
}

// Jobs (O*NET 31.0 + Anthropic Economic Index).
try {
  const aeiDir = path.join(RAW, 'aei');
  const aeiFiles = fs.existsSync(aeiDir) ? fs.readdirSync(aeiDir).filter((f) => /^aei_(claude_ai|1p_api)_.*\.csv$/.test(f)).map((f) => path.join(aeiDir, f)) : [];
  if (!aeiFiles.length) throw new LayoutError(`missing Anthropic Economic Index task files in ${aeiDir}: run npm run data:fetch`);
  const ai = await readAei(aeiFiles);
  const readme = fs.readFileSync(path.join(RAW, 'onet', 'Read Me.txt'), 'utf8');
  const onetVersion = readme.match(/O\*NET (\d+\.\d+) Database/)?.[1];
  const onetRelease = readme.match(/^(\w+ \d{4}) Release/m)?.[1];
  if (!onetVersion || !onetRelease) throw new LayoutError('cannot read the O*NET version and release month from raw/onet/Read Me.txt');
  const { files, index } = buildJobs(path.join(RAW, 'onet'), ai);
  // Pay code: which BLS line holds each job's pay (see PAY_GROUPS).
  const known = new Set([...occupations.values()].filter((o) => o.group === 'detailed').map((o) => o.soc));
  const noPay: string[] = [];
  for (const f of known.size ? files : []) {
    const code = payCodeFor(f.soc, known);
    f.pay = code ? (code === f.soc ? [code] : [code, occupations.get(code)!.title]) : null;
    if (!code) noPay.push(f.soc);
  }
  // Related jobs carry their own pay code, so paths need no extra requests.
  const payBy = new Map(files.map((f) => [f.soc, f.pay?.[0] ?? null]));
  for (const f of files) for (const r of f.related) r[2] = payBy.get(r[0]) ?? null;
  const unexpected = noPay.filter((s) => !s.startsWith('55-'));
  if (unexpected.length) console.log(`jobs without BLS pay (expected: legislators, fishers and hunters, military): ${unexpected.join(', ')}`);
  fresh('jobs');
  for (const f of files) write(`jobs/${f.soc}.json`, f);
  write('job-index.json', index);
  const withAi = files.filter((f) => f.tasks.some((t) => t[2])).length;
  meta.jobs = { onet: onetVersion, onetRelease, aei: ai.period, jobs: files.length, withPay: known.size ? files.length - noPay.length : null, titles: index.length, jobsWithAiUse: withAi, tasksObserved: ai.observed.size, tasksDroppedNotWork: ai.droppedNotWork };
  console.log(`jobs: O*NET ${onetVersion}, ${files.length} jobs, ${index.length} titles; AI use ${ai.period.start} to ${ai.period.end} on ${ai.observed.size} tasks (${ai.droppedNotWork} left out: mostly personal use)`);
} catch (e) {
  if (!(e instanceof LayoutError)) throw e;
  missing.push(`jobs: ${e.message}`);
}

write('meta.json', meta);
for (const p of problems) console.warn(`CHECK  ${p}`);
for (const m of missing) console.warn(`MISSING  ${m}`);
if (missing.length && !partial) process.exit(1);
