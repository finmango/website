# Data pipeline

Raw public files in `raw/` (not committed) become small JSON files in
`../public/data/`, which ship with the app.

```
places/<letter>.json   cities, towns, counties -> county FIPS + metro code
metros.json            metro code -> name
wages/<metro>.json     BLS OEWS pay per occupation for one metro
wages/st-<fips>.json   the same for one state (counties outside a metro)
budgets/<fips>.json    EPI yearly budget per county, 10 family types, one state per file
occupations.json       SOC code, title, group
jobs/<soc>.json        one job: O*NET tasks with AI use, typical education, related jobs
job-index.json         job titles and common names people search for -> SOC code
meta.json              data years and counts from the last build
```

A person's phone loads one place shard, one wage file, one budget file and one
job file. (The blueprint lists `tasks/`, `ai-use/` and `related/` folders; they
are combined into `jobs/<soc>.json` so a result needs one request, not three.)

## Refresh once a year

1. `npm run data:fetch` (or `npm run data:fetch -- 2026` for the next OEWS year).
   Census files download on their own. BLS and EPI refuse automated
   downloads, so the script prints the manual steps:
   - BLS: download `oesm25ma.zip` and `oesm25st.zip` from the links it prints,
     save them into `raw/`, and rerun `data:fetch` to unzip them.
   - EPI: download the full dataset from https://www.epi.org/resources/budget/
     and save it into `raw/` with the year in its name, e.g. `fbc_data_2025.xlsx`.
2. `npm run data:build`. It stops if a file's columns do not match, and
   prints `CHECK` lines when the joins disagree (a metro with no wages, a
   county with no budget).
3. `npm run test:golden`, then `npm run build`.

## How the joins work

- **County is the key.** Place -> county FIPS -> metro (OMB July 2023
  delineations) -> BLS metro wages. County FIPS -> EPI budget.
- **Counties outside a metro use statewide pay.** BLS also publishes
  "nonmetropolitan area" pay, but the county list for those areas is on
  bls.gov and has not been added yet. It would be a good upgrade.
- **Connecticut** replaced its 8 counties with 9 planning regions in 2022.
  The Census crosswalk maps towns to regions. 150 small CT villages whose old
  county spans several regions are left out; every CT town is still there.
- **Jobs.** O*NET 8-digit codes roll up to 6-digit SOC codes. Where a SOC
  code has a general O*NET job (`.00`) plus specialties, the general one is
  used, so a person sees one job, not five (registered nurses: 27 tasks, not 137).

## AI use by task: the rules

From the Anthropic Economic Index, newest release (June 26, 2026: April and
May 2026 data), global, O*NET task level. Task IDs join to O*NET 31.0 directly
(3,301 of 3,304 match).

- **Observed AI use at work.** A task counts when the release publishes it
  (published rows met the index's privacy thresholds) **and** at least 10% of
  its conversations were for work (`use_case_work_pct`, `MIN_WORK_PCT` in
  `jobs.ts`). Without the work rule, people asking for recipes at home made
  "Season and cook food" look like AI was changing restaurant cooks' jobs.
  The rule leaves out 161 tasks.
- **AI helps vs AI does it.** Augmentation vs automation share, from Claude.ai
  chats only. API traffic is businesses' own pipelines and runs about 91%
  automation for every task, so mixing it in would tag almost everything
  "AI does it." No tag when the two are within 10 points.
- **Levels** compare a job with all jobs: under 5% of tasks is less than most,
  20% or more is more than most (`AI_LEVELS` in `src/config.ts`, set near the
  thirds of the 774 jobs with tasks).

## What was checked, and what still needs a look

| Source | License (checked Dec 15, 2026) | Layout |
|---|---|---|
| Census place/county codes, OMB delineations | Public domain | Checked against the real files |
| O*NET 31.0 (August 2026) | CC BY 4.0, with a required credit line (in `src/lib/sources.ts`) | Checked against the real files |
| Anthropic Economic Index (Hugging Face) | Data CC-BY, code MIT (dataset README), as the blueprint says | Checked against the real files |
| BLS OEWS | Public domain | Parser matches the documented OEWS column names. **Not yet run on the real file** (bls.gov blocked downloads from the build machine). |
| EPI Family Budget Calculator | Blueprint says nonprofits may use it with credit. **Not re-checked**: epi.org blocked the build machine. | Parser finds columns by name and stops if they are missing. **Not yet run on the real file.** |
