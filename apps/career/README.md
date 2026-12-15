# Career app (working name: NextStep)

A free, phone-first app that shows how AI is changing a job, whether that job
covers life where you live, and one next step. The spec is [BLUEPRINT.md](BLUEPRINT.md).

- **Live at:** `finmango.org/career` (once merged to `main`).
- **Source:** this folder. **Build output:** `/career` at the repo root.
  The site's Cloudflare Pages project has no build step, so the built files are
  committed. Always rebuild before committing a change here.

## Commands

```bash
npm install
npm run dev            # local dev server at http://localhost:5173/career/
npm test               # math + pipeline parser tests (Vitest)
npm run test:flow      # main flow on a phone-sized screen (Playwright)
npm run data:fetch     # download raw public files into data-pipeline/raw
npm run data:build     # raw files -> public/data JSON
npm run test:golden    # built data reproduces the BLUEPRINT golden numbers
npm run build          # typecheck, then build into /career
```

Review the three accent gradients with `?accent=lagoon`, `?accent=meadow` or
`?accent=dusk` on the URL. The default is set in `src/config.ts`.

## Build status

| Step | State |
|---|---|
| 0. Shell, tokens, tabs, sample story | Built. Flow test passes on an iPhone-sized screen. |
| 1. Data pipeline: wages, budgets, places | Places built from Census/OMB. Wages and budgets are written and tested on sample files, but wait on two manual downloads (BLS, EPI): see [data-pipeline/README.md](data-pipeline/README.md). Golden wage tests run once those are in. |
| 2. Calculator | Waiting on the BLS and EPI data. The result screen holds a "being added next" card where it goes. |
| 3. AI snapshot | Built from O*NET 31.0 and the Anthropic Economic Index. Job search with common names, "X of Y tasks", the two task groups with "AI helps / AI does it" tags, a two-sentence summary, the plain-words limit, and sources in a bottom sheet. Saved results stay in the browser. |
