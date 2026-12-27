# Millionaire Mindset deck

`millionaire-mindset-deck.html` is a web version of Bob's class slides
("FinVest Packet Short Version", 1/29/2023). It has all 28 slides,
is marked `noindex`, and is not linked from any page yet, because the changes listed below are
waiting for Bob's approval.

## Files

- `millionaire-mindset-deck.html`: the slides and their words
- `css/millionaire-deck.css`: layout, on a 1920 by 1080 canvas (1080 by 1780 in tall windows)
- `js/millionaire-deck.js`: the numbers, the stacks each slide draws, controls, and the flat drawing
- `js/millionaire-deck-data.js`: the longer runs of numbers (Dow, $1 since 1926, S&P 500 by year, sectors)
- `js/millionaire-deck-3d.js`: the 3D stage
- `images/millionaire-deck/`: stills of the four modeled scenes, for browsers without 3D
- `millionaire-mindset-slides.pdf`: the printable copy, 50 pages, linked from the slide menu
- `tools/millionaire-deck-export.js`: rebuilds the stills and the PDF. Run it after changing words or numbers
- `js/vendor/three-deck.min.js`: only the parts of three.js 0.188 the deck uses

After editing one of these, bump its `?v=` where it is loaded (the HTML, `import()` in
`millionaire-deck.js`, and the first line of `millionaire-deck-3d.js`).

To rebuild the vendor file: `npm i three@0.188 esbuild`, put the names imported as `T.*` in an
`entry.js` that re-exports them from `three` (and `RoomEnvironment` from
`three/addons/environments/RoomEnvironment.js`), then
`npx esbuild entry.js --bundle --minify --format=esm --outfile=three-deck.min.js`.

## Using it

- Arrow keys, space or a clicker move forward, including the steps inside a slide.
  Hold Shift to jump a whole slide. `M`, or a click on the slide number, lists every slide by
  topic. `F` is full screen. `#5` in the address opens slide 5.
- Drag the coins with a mouse to turn them.
- `?flat` shows the version without 3D, which also loads by itself when a browser has no 3D or
  is too slow for it.

## Changes from the original, for Bob to approve

Slide numbers on the left are the original deck's.

### Mistakes corrected

| Original slide | Was | Now |
| --- | --- | --- |
| 7 and 45 | Age 37: $32,867.68 | $32,876.68 (two digits were swapped) |
| 7 and 45 | Ages 35 to 44 total: $244,715.42 | $266,741.53 (what the ten rows add up to) |
| 7 and 45 | "10% annual return" | "10% a year, compounded daily", which is what the table uses. Compounded once a year, $2,000 at 15 becomes $234,782, not $296,623 |
| 15 | Ben at age 35: $76,802 | $76,402 (typo; the years around it are right) |
| 15 | Ben at age 37: $95,383 | $95,838 (two digits were swapped) |
| 4 | "principle value" | "principal value" |
| 11 | One bear market shown as 22.3% | −22.3% (the minus sign was missing) |

### Facts brought up to date

| Original slide | Was | Now |
| --- | --- | --- |
| 9 | Savings pay 0.01%, 7,200 years to double | 0.4%, 180 years (FDIC national average, December 2026) |
| 10 and 39 | The Dow to 2018 | The Dow to the end of 2025. New note: the Dow began in 1896, so earlier years are a reconstruction |
| 20 and 21 | Two sets of size limits that disagreed | One set: $250M, $2B, $10B and $200B |
| 21 | Dunkin', Zumiez and other examples | Red Robin (micro), Krispy Kreme (small), Columbia Sportswear (mid), Chipotle (large), Apple (mega). Dunkin' is no longer a public company, and Red Robin and Zumiez are now micro-caps |
| 33 | A picture of Finviz's heat map | $100 split by sector, approximate November 2026 weights, with a link to the live map |
| 34 and 47 | A 16-fund table and a 5-fund table with old returns | One table: FNILX, FXAIX, SWPPX, VFIAX, PREIX, with today's fees and minimums |
| 42 and 43 | S&P 500 by year, 1970 to 2019: 40 up, 10 down | 1970 to 2025: 45 up, 11 down |

### Added

- The $1,000 at 10% example on the compound interest slide, to show interest on interest.
- What the unlabeled column totals on slide 7 mean ("$2,000 every year").
- Chasing sectors: $10,000 that always follows last year's winner ($17,285) against $10,000 held in
  the S&P 500 ($28,155), 2010 to March 2018, worked out from the slide's own table.
- One sentence each explaining market cap, and how dollar cost averaging fits the emotions curve.

### Combined or left out

- Combined: 2 and 4; 5 and 6; 10 and 39; 12 to 17; 20 and 21; 24, 26, 27 and 28; 34 and 47; 37 and 38; 42 and 43.
  Slide 18 became two slides.
- Left out: blank pages 3, 23 and 25; repeats 39 and 45; hidden slides 40 and 44; the brokerage
  office addresses on 47 and 48; the star ratings and ten-year returns on 47; the reprinted articles on 49 to 53.

### Still to check

- Bull and bear markets stop at December 31, 2018, the $1 since 1926 chart stops at 2017, and the
  sector table stops at March 2018, as in the original. No matching newer source was found.
- The steps on U.S. News, MarketWatch and Morningstar have not been checked against today's sites.
- 2025 S&P 500 return: 17.9%. Sources differ by a few tenths.
- Only technology, financials, health care, consumer discretionary and communication weights were
  found for November 2026. The other six are rounded from an older breakdown.
- The original calls alpha a measure of risk. Alpha is usually described as return above a benchmark.
  The wording is Bob's and has not been changed.
- The fund sheet says manager tenure is on Morningstar's Quote tab; the instructions say People tab.
  The deck follows the instructions.
- The fund sheet scores sustainability from 1% to 50%; the instructions say 1 to 100.
  The deck follows the instructions.

## Where the longer numbers come from

- Dow before 2016 and $1 since 1926: traced from the charts in the original deck, so in-between years are
  approximate and the Dow readout says "about". 1929 (381) and 1932 (41) are the known high and low.
- S&P 500 by year: total returns. 1970 to 2019 were compared with the bars on original slide 42; four years
  (1970, 1971, 1972, 1978) could not be measured from the picture.
- FXAIX, SWPPX and S&P 500 ten-year returns: Fidelity, as of November 30, 2026.
