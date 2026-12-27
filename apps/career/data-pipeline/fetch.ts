// Download the raw public files into data-pipeline/raw.
//   npm run data:fetch            (OEWS year defaults to 2025)
//   npm run data:fetch -- 2026    next year's refresh
// BLS and EPI refuse many automated downloads. When that happens this script
// prints the one manual step; drop the file into data-pipeline/raw and rerun.
import AdmZip from 'adm-zip';
import fs from 'node:fs';
import path from 'node:path';

const here = path.dirname(new URL(import.meta.url).pathname);
const RAW = path.join(here, 'raw');
fs.mkdirSync(RAW, { recursive: true });
const year = Number(process.argv[2] ?? 2025);
const yy = String(year).slice(2);

const CENSUS = [
  'https://www2.census.gov/programs-surveys/metro-micro/geographies/reference-files/2023/delineation-files/list1_2023.xlsx',
  'https://www2.census.gov/geo/docs/reference/codes2020/national_place_by_county2020.txt',
  'https://www2.census.gov/geo/docs/reference/codes2020/national_county2020.txt',
  'https://www2.census.gov/geo/docs/reference/ct_change/ct_cou_to_cousub_crosswalk.txt',
];
const OEWS = [
  { url: `https://www.bls.gov/oes/special-requests/oesm${yy}ma.zip`, want: /^.*MSA_M\d{4}_dl\.xlsx$/i },
  { url: `https://www.bls.gov/oes/special-requests/oesm${yy}st.zip`, want: /^.*state_M\d{4}_dl\.xlsx$/i },
  // Optional: national pay for jobs BLS does not publish in a state.
  { url: `https://www.bls.gov/oes/special-requests/oesm${yy}nat.zip`, want: /^.*national_M\d{4}_dl\.xlsx$/i },
];

const manual: string[] = [];

async function get(url: string): Promise<Buffer | null> {
  const res = await fetch(url, { headers: { 'User-Agent': 'FinMango career app data pipeline' } }).catch(() => null);
  if (!res?.ok) return null;
  return Buffer.from(await res.arrayBuffer());
}

for (const url of CENSUS) {
  const file = path.join(RAW, path.basename(url));
  if (fs.existsSync(file)) continue;
  const buf = await get(url);
  if (!buf) { manual.push(`Download ${url} into data-pipeline/raw/`); continue; }
  fs.writeFileSync(file, buf);
  console.log(`saved ${path.basename(url)}`);
}

for (const { url, want } of OEWS) {
  const have = fs.readdirSync(RAW).some((f) => want.test(f) && f.includes(String(year)));
  if (have) continue;
  const zipName = path.join(RAW, path.basename(url));
  const buf = fs.existsSync(zipName) ? fs.readFileSync(zipName) : await get(url);
  if (!buf) { manual.push(`Download ${url} in a browser, save it into data-pipeline/raw/, then rerun this script to unzip it`); continue; }
  const entry = new AdmZip(buf).getEntries().find((e) => want.test(e.entryName));
  if (!entry) { manual.push(`${path.basename(url)} has no file matching ${want}: check the BLS layout`); continue; }
  fs.writeFileSync(path.join(RAW, path.basename(entry.entryName)), entry.getData());
  console.log(`saved ${path.basename(entry.entryName)}`);
}

// O*NET database (tab-delimited text), version set here; check onetcenter.org for the latest.
const ONET = 'https://www.onetcenter.org/dl_files/database/db_31_0_text.zip';
const ONET_FILES = ['Occupation Data.txt', 'Task Statements.txt', 'Related Occupations.txt', 'Job Zones.txt', 'Education.txt', 'Sample of Reported Titles.txt', 'Read Me.txt'];
const onetDir = path.join(RAW, 'onet');
if (!ONET_FILES.every((f) => fs.existsSync(path.join(onetDir, f)))) {
  const buf = await get(ONET);
  if (!buf) manual.push(`Download ${ONET}, then unzip these files into data-pipeline/raw/onet/: ${ONET_FILES.join(', ')}`);
  else {
    fs.mkdirSync(onetDir, { recursive: true });
    for (const e of new AdmZip(buf).getEntries()) {
      const name = path.basename(e.entryName);
      if (ONET_FILES.includes(name)) fs.writeFileSync(path.join(onetDir, name), e.getData());
    }
    console.log('saved O*NET files');
  }
}

// Anthropic Economic Index: the newest release's monthly task data (CC-BY).
const AEI = 'https://huggingface.co/datasets/Anthropic/EconomicIndex/resolve/main/release_2026_06_26/data';
const aeiDir = path.join(RAW, 'aei');
fs.mkdirSync(aeiDir, { recursive: true });
for (const name of ['aei_claude_ai_2026-06-26.csv', 'aei_1p_api_2026-06-26.csv']) {
  if (fs.existsSync(path.join(aeiDir, name))) continue;
  const buf = await get(`${AEI}/${name}`);
  if (!buf) { manual.push(`Download ${AEI}/${name} into data-pipeline/raw/aei/`); continue; }
  fs.writeFileSync(path.join(aeiDir, name), buf);
  console.log(`saved ${name}`);
}

if (!fs.readdirSync(RAW).some((f) => /^fbc.*\.xlsx$/i.test(f))) {
  manual.push('Go to https://www.epi.org/resources/budget/, download the full dataset (.xlsx), and save it into data-pipeline/raw/ with the year in its name, e.g. fbc_data_2025.xlsx');
}

if (manual.length) {
  console.log('\nOne manual step left:');
  for (const m of manual) console.log(`  - ${m}`);
  process.exitCode = 1;
} else console.log('All raw files are here. Next: npm run data:build');
