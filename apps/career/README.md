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
npm test               # math, calculator, snapshot and pipeline parser tests (Vitest)
npm run test:flow      # main flow on a phone-sized screen (Playwright)
npm run test:a11y      # accessibility audit, every screen, light and dark (axe-core)
npm run data:fetch     # download raw public files into data-pipeline/raw
npm run data:build     # raw files -> public/data JSON
npm run test:golden    # built data reproduces the BLUEPRINT golden numbers
npm run build          # typecheck, then build into /career
```

The look follows the CourtTally redesign: the iPhone's own type, grouped lists on a gray page, light and dark following the phone, line icons and no emoji. One colour, blue, marks the main action and what you picked; red means short and green means covers. Tokens live in `src/styles/tokens.css`.
The logo mark (rising steps into an arrow) is `src/components/Logo.tsx` and
`public/icon.svg`. The home header shows "powered by" with FinMango's own
wordmark (`public/brand/`, copied from the main site).

## Build status

| Step | State |
|---|---|
| 0. Shell, tokens, tabs, sample story | Built. Flow test passes on an iPhone-sized screen. |
| 1. Data pipeline: wages, budgets, places | Built from BLS OEWS May 2025, EPI 2026 edition, Census 2020 and OMB 2023. Golden wage and budget tests pass, and each place loads only its own files. See [data-pipeline/README.md](data-pipeline/README.md). |
| 2. Calculator | Built. Home, About you (household, hours, an hourly offer; skippable), and The real picture: pay bar from the 10th to 90th percentile, the county budget, the gap at the median and the lower end, a live hours slider, and sources. Inputs live in the link. A test checks that every job with BLS pay gives a gap in every county. |
| 3. AI snapshot | Built from O*NET 31.0 and the Anthropic Economic Index. Job search with common names, "X of Y tasks", the two task groups with "AI helps / AI does it" tags, a two-sentence summary, the plain-words limit, and sources in a bottom sheet. Saved results stay in the browser. |
| 4. Next step and Mango Stories | Built. Every result ends with one next step: related jobs that pay more here (when pay falls short), one skill to build (pay covers it and AI use is high), or questions to ask an employer. Each links the story that fits. Eight Mango Stories, all drafts for FinMango to review. |
| 5. Share, data notes, accessibility | Built. Share link (the link holds every input) and Save image (a 1080 x 1920 story image drawn on the phone). Data notes lists every source with its year and limits, the math in plain words, and privacy. `npm run test:a11y` runs axe-core (WCAG 2.2 A/AA) on every screen in light and dark mode: clean. |
| 6. Classroom mode | Built. One link, `finmango.org/career/#/class`, turns it on for that browser tab: bigger type on a laptop or projector, a teacher prompt on each screen, stories that move only when the teacher taps, four ready-made examples, and a banner to turn it off. Nothing is collected. Prompts live in `src/content/classroom.ts`. |
