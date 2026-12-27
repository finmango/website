# Data pipeline

Raw public files in `raw/` (not committed) become small JSON files in
`../public/data/`, which ship with the app.

```
places/<2 letters>.json cities, towns, counties -> county FIPS + metro code
                       (split by the first two letters so no file passes 150 KB)
metros.json            metro code -> name
wages/<metro>.json     BLS OEWS pay per occupation for one metro
wages/st-<fips>.json   the same for one state (counties outside a metro)
wages/us.json          national pay, only if the optional national file is in raw/
budgets/<fips>.json    EPI yearly budget per county, 10 family types, one state per file
occupations.json       SOC code, title, group
jobs/<soc>.json        one job: O*NET tasks with AI use, typical education, related jobs,
                       and `pay`: the BLS code that holds its pay
job-index.json         job titles and common names people search for -> SOC code
meta.json              data years, the BLS top code, job-family names, counts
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
     `oesm25nat.zip` (national) is optional: with it, a job BLS hides in a
     state uses national pay instead of its job family.
   - EPI: download the full dataset from https://www.epi.org/resources/budget/
     and save it into `raw/` as `fbc_data_<edition>.xlsx`, e.g. `fbc_data_2026.xlsx`.
   (In Dec 2026 the BLS and EPI files were saved to a shared Google Drive
   folder by hand and copied from there.)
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
  EPI still uses the 8 old counties, so each region borrows the budget of the
  old county most of its towns came from. The app says so under the result.
- **EPI layout (2026 edition, in 2025 dollars).** Sheet "County", headers on
  row 2. "Total" appears twice: monthly, then yearly. The parser keeps the
  yearly one and stops unless it is 12 times the monthly one. The dollars year
  is read from the Summary sheet.
- **Pay for each job.** Most O*NET jobs have their own BLS code. Some O*NET
  splits are one BLS line (13-1022 and 13-1023 are 13-1020; mental health
  counselors are 21-1018): see `PAY_GROUPS` in `wages.ts`. 846 of 867 jobs have
  pay; the rest are military, legislators, and fishers and hunters.
- **Pay order in the app:** the metro, then the state, then national (if built),
  then the job's family in that place (35-2013 uses 35-0000, marked "a rough
  guide"). `npm run test:golden` checks that every job with pay gets a gap in
  every county.
- **Top code.** BLS shows `#` for pay at or above $115.00 an hour ($239,200 a
  year). The build reads this from the workbook's notes; the app shows "$239,200+".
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
| BLS OEWS (May 2025) | Public domain | Checked against the real files. Golden wage tests pass: 393 metros match the OMB list exactly. |
| EPI Family Budget Calculator (2026 edition) | Blueprint says nonprofits may use it with credit. **Not re-checked**: epi.org blocked the build machine. | Checked against the real file. Golden budget tests pin 6 values copied from it. |
