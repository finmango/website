# Build blueprint

Transcribed from "FinMango career app plan for NextLadder" (Scott Glasgow, Dec 14, 2026), Build blueprint tab. This is the spec.

A free, phone-first web app that shows anyone how AI is changing a job, whether that job covers life in their city, and one next step.

## Rules that never bend

- Every number on screen shows its source and its data year.
- Say what the data does not prove. Wages cover all experience levels, not starting pay. AI exposure means tasks are changing, not that jobs are lost.
- No accounts, no bank logins, no personal data stored. Inputs live in the URL and the browser only.
- Every visit ends with exactly one next step.
- Plain words at a grade 8 reading level. No jargon.
- Phone first (375px wide). Works with a keyboard and a screen reader (WCAG 2.2 AA).
- Fast on a slow connection: static pages and small JSON files.

## Stack and structure

- Vite, React and TypeScript. Static build, hosted on Cloudflare under FinMango's own account. Do not use Vercel.
- No backend in version 1. Data ships as static JSON built by scripts.
- Tests: Vitest for the math, Playwright for the main flow on a phone-sized screen.
- Design: its own look, not FinMango's. Follow the Design section below.
- A static build wraps cleanly for the App Store later with Capacitor.

```
/data-pipeline     scripts: raw public files -> JSON
/public/data       wages/  budgets/  tasks/  ai-use/  related/  places.json
/src/screens       Home  AboutYou  Picture  Snapshot  NextStep  DataNotes
/src/lib           math.ts  format.ts  sources.ts  nextStep.ts
/src/content       mango-stories/  copy.ts
/tests             math.test.ts  golden.test.ts  flow.spec.ts
```

## Data

All of it is public. Claude Code checks each license and file layout before writing the pipeline.

| Data | What we take | Source | Terms and limits |
|---|---|---|---|
| Wages | Mean, median and 10th to 90th percentile pay for each occupation, by state and metro | BLS Occupational Employment and Wage Statistics, May 2025 | Public. All experience levels, not starting pay |
| Living costs | Yearly basic budget by county and metro, for 10 family types | EPI Family Budget Calculator full dataset | Nonprofits may download and use it. Cite EPI |
| Job tasks | Task list, related jobs and typical education for each occupation | O*NET database | Free with attribution. Confirm the license text |
| AI use by task | Which O*NET tasks show real AI use, and whether AI assists or automates | Anthropic Economic Index | Data is CC-BY. It measures Claude use, not all AI |
| Places | County to metro lookup | Census and OMB delineation files | Public |
| Lessons | The eight Mango Stories | FinMango | Ours |

Two joins to get right:

- **Jobs.** O*NET uses 8-digit codes. BLS wages use 6-digit SOC codes. Roll O*NET up to SOC.
- **Places.** BLS metros and EPI areas do not match. Use the county as the key: county to BLS metro for wages, county to EPI budget for costs.

**Living costs note.** The student deck used the MIT Living Wage Calculator. Its terms allow up to 10 locations taken from the site and ask people not to scrape it. A national app needs a license from the Living Wage Institute, so EPI is the default here.

## Screens

1. **Home.** One promise, two inputs: a job (search by title, including common nicknames for it) and a place (city or county). One button: "Show me the real picture."
2. **About you.** Optional and skippable. Household (one or two adults, zero to four kids), hours a week (default 40), and an hourly offer if you have one.
3. **The real picture.** A pay bar from the 10th to the 90th percentile with the median marked. The yearly budget for your household in your county. One big number: the gap, shown with words and color. An hours slider that updates the gap live.
4. **AI snapshot.** The job's tasks in two groups: "AI is already used for these" and "Little AI use so far." Where the data has it, a tag for whether AI assists or does the task. A two-sentence summary in plain words.
5. **Your next step.** One card, picked by the rules below, plus the Mango Story that fits.
6. **Share.** Copy a link that holds the inputs. Save the result as a story-sized image.
7. **Data notes.** Every source, its year and its limits, in plain words.

Classroom mode comes after these: the same screens with bigger type and teacher prompts, opened from one link, collecting nothing.

## Design

This is its own product. It should feel like a social app people already love, not a nonprofit site or a government form. Do not use FinMango's fonts, orange or bold-border style.

**Start from CourtTally.** Reuse its navigation, card style, type scale and spacing so the two apps feel like family.

**App shell**
- Full-height phone layout with a bottom tab bar: Home, Search, Stories, Saved.
- Home opens with a row of story rings, then one big search card.
- Saved keeps past results in the browser only. No account.
- On a laptop, show the phone layout centered. Do not stretch it.

**Look**
- Clean white or black background with lots of open space. Light and dark mode.
- One accent gradient, used only for story rings, the main button and the gap number.
- System font stack so it feels native. Big bold numbers, short labels.
- Rounded cards with 16 to 24px corners and soft shadows. No hard borders.
- Simple line icons and emoji. No stock photos.

**Feel**
- Main actions sit in the bottom third, in thumb reach. Tap targets are at least 44px.
- Bottom sheets instead of pop-ups. Sources open in a bottom sheet from a small info button, so screens stay clean and every number still shows its source.
- Quick, springy transitions around 200ms. Skeleton loaders, never spinners.
- Copy reads like captions: one idea, under 25 words.

**Stories**
- Full-screen vertical cards (9:16) with progress bars across the top.
- Tap right for next, tap left for back, hold to pause, swipe down to close.
- Five to eight cards per story. One idea per card. The last card has one action, like "Try it with your job."
- Cards advance on their own after about six seconds. Turn that off when the device asks for reduced motion.
- Visible back and next buttons work for keyboards and screen readers.

**Your result is a story too**
- The real picture, the AI snapshot and the next step show as three swipeable full-screen cards.
- A share button saves the result as a 1080 x 1920 image, ready to post as a story.

**Stay original.** Borrow the patterns, not the brand. No Instagram logos, icons, colors or gradient. "Made by FinMango" appears once, small, on the data notes screen.

## The math

- **Yearly pay** = hourly pay x hours a week x 52. At 40 hours that is 2,080 hours, the same way BLS turns hourly pay into yearly pay.
- **Gap** = yearly pay minus the yearly budget for that household and county. Show it at the median and at the 25th percentile. Call the 25th percentile "the lower end," never "starting pay."
- **AI snapshot** = tasks with observed AI use out of all tasks for the job, shown as "X of Y tasks." Low, medium and high cutoffs live in one config file.
- **Paths** = O*NET related jobs with higher local median pay, sorted by pay gain, each with its typical education.
- **Next step rule.** Gap below zero: show paths that close it. Gap fine but AI use high: show one skill to build and the matching story. Otherwise: show questions to ask an employer about hours and training.
- Round to the nearest $100 on screen. Keep exact numbers in tests.

### Golden tests

These come from the sourced numbers in the SEED deck (BLS, May 2025). The pipeline must reproduce them.

| Metro | Occupation group | Mean hourly | Yearly at 2,080 hours |
|---|---|---|---|
| Las Vegas-Henderson-North Las Vegas | Food preparation and serving | $18.41 | $38,292.80 |
| Las Vegas-Henderson-North Las Vegas | Computer and mathematical | $47.47 | $98,737.60 |
| San Francisco-Oakland-Fremont | Food preparation and serving | $22.91 | $47,652.80 |
| San Francisco-Oakland-Fremont | Office and administrative support | $32.96 | $68,556.80 |
| San Francisco-Oakland-Fremont | Computer and mathematical | $80.51 | $167,460.80 |

Math checks with fixed inputs:
- $25 an hour x 40 hours x 52 = $52,000. At 32 hours it is $41,600.
- Budget $50,337 minus pay $38,292.80 = a gap of $12,044.20.

The deck's budget numbers came from the Living Wage Calculator. With EPI data the budgets and gaps will differ, so write new budget tests from the EPI file.

## Build order

One step at a time. Claude Code stops after each step and shows the result.

| Step | Build | Done when |
|---|---|---|
| 0 | Project setup, design tokens, app shell with bottom tabs, one sample story, deploy | A live URL on FinMango's Cloudflare account shows the home screen and one sample story on a phone |
| 1 | Data pipeline: wages, budgets, places | Golden tests pass and each place loads only the data it needs |
| 2 | Calculator: Home, About you, The real picture | Any job in any county returns a gap with sources shown |
| 3 | AI snapshot | Every job with task data shows its two task groups and the plain-words limit |
| 4 | Next step and Mango Stories | Every result ends with exactly one next step, and stories play full screen with tap, hold and swipe |
| 5 | Share link, data notes, accessibility pass | The flow test passes on a phone-sized screen and the accessibility audit is clean |
| 6 | Classroom mode | A teacher can run it on a projector from one link |

## After version 1

- **Paths with training.** Nearby programs from the College Scorecard and CareerOneStop APIs. Both need a free API key.
- **AI guide.** One Cloudflare Worker that calls Claude. It can only look things up in the app's own data. It shows sources and stores no chats. Before launch it must pass a written set of real scenarios, scored with a checklist like the Financial Coaching Bench.
- **App Store.** Wrap the static build with Capacitor for iPhone and Android.
