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
meta.json              data years and counts from the last build
```

A person's phone loads one place shard, one wage file and one budget file.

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
- **Jobs** (Step 3): O*NET 8-digit codes roll up to 6-digit SOC codes.

## What was checked, and what still needs a look

| Source | License (checked Dec 15, 2026) | Layout |
|---|---|---|
| Census place/county codes, OMB delineations | Public domain | Checked against the real files |
| O*NET 31.0 | CC BY 4.0, with a required credit line (in `src/lib/sources.ts`) | Step 3 |
| Anthropic Economic Index (Hugging Face) | **MIT**, not CC-BY as the blueprint says. Keep the copyright notice. | Step 3 |
| BLS OEWS | Public domain | Parser matches the documented OEWS column names. **Not yet run on the real file** (bls.gov blocked downloads from the build machine). |
| EPI Family Budget Calculator | Blueprint says nonprofits may use it with credit. **Not re-checked**: epi.org blocked the build machine. | Parser finds columns by name and stops if they are missing. **Not yet run on the real file.** |
