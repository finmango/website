# Millionaire Mindset deck

`millionaire-mindset-deck.html` is a web version of Bob's class slides
("FinVest Packet Short Version", 1/29/2023), 28 slides. It plays inside `education.html`
("Flip through the class"), which also has the full screen, share, new tab and PDF buttons.
Scott approved bringing the numbers up to date in December 2026.

## Files

- `millionaire-mindset-deck.html`: the slides and their words
- `css/millionaire-deck.css`: layout, on a 1920 by 1080 canvas (1080 by 1780 in tall windows)
- `js/millionaire-deck.js`: the numbers, the stacks each slide draws, controls, and the flat drawing
- `js/millionaire-deck-data.js`: the longer runs of numbers (Dow, $1 since 1926, S&P 500 by year, sectors)
- `js/millionaire-deck-3d.js`: the 3D stage
- `images/millionaire-deck/`: stills of the four modeled scenes, for browsers without 3D
- `millionaire-mindset-slides.pdf`: the printable copy, 51 pages, linked from the slide menu and `education.html`
- `images/millionaire-deck/poster*.webp`, `images/share/millionaire-mindset-deck.jpg`: the first slide, shown on
  `education.html` before the slides start and when the link is shared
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
- Inside `education.html` the slides load only after "Start the slides". The page does the full screen
  for them (the slides send it a `deckfull` event), because iPhones have no full screen for pages:
  there the slides cover the window instead.

## Changes from the original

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
| 10 and 39 | The Dow to 2018 | The Dow to December 24, 2026 (50,539). New note: the Dow began in 1896, so earlier years are a reconstruction |
| 20 and 21 | Two sets of size limits that disagreed | One set: $250M, $2B, $10B and $200B |
| 21 | Dunkin', Zumiez and other examples | Red Robin (micro), Krispy Kreme (small), Columbia Sportswear (mid), Chipotle (large), Apple (mega). Dunkin' is no longer a public company, and Red Robin and Zumiez are now micro-caps |
| 33 | A picture of Finviz's heat map | $100 split by sector, approximate November 2026 weights, with a link to the live map |
| 34 and 47 | A 16-fund table and a 5-fund table with old returns | One table: FNILX, FXAIX, SWPPX, VFIAX, PREIX, with today's fees and minimums |
| 42 and 43 | S&P 500 by year, 1970 to 2019: 40 up, 10 down | 1970 to 2025: 45 up, 11 down |
| 9 | Stocks earn 9%, 8 years to double | 10%, about 7 years (large stocks averaged 10.1% a year, 1926 to 2025). The fund steps compare to 10% too |
| 11 | Bull and bear markets, 1929 to 2018 | A timeline of every bull and bear market from April 1942 to September 30, 2026, with recessions shaded. First Trust now counts from daily closes since 1942, so lengths and returns differ from the older chart |
| 31 | Sector returns, 2009 to March 2018 | 2017 to September 30, 2026 |
| 37 and 38 | Return and risk, older period | 1926 to 2025 (Fisher Investments) |
| 41 | $1 invested in 1926, to 2017 | To the end of 2025: $32,425, $14,751, $117 and $25. The small-stock and bond series differ from the older chart's |
| 29 | MarketWatch comparison steps | Morningstar steps. MarketWatch's fund comparison could not be confirmed to still work for mutual funds |
| 24 and 28 | Columns M to O: category ranking, Lipper ratings and standard deviation, from U.S. News | Alpha, beta and Lipper scores, from MarketWatch (Bob's corrections, December 2026) |
| 46 | No IRA limits | $7,500 for 2026 and 2027, $8,600 from age 50. Update each year |

### Added

- The $1,000 at 10% example on the compound interest slide, to show interest on interest.
- What the unlabeled column totals on slide 7 mean ("$2,000 every year").
- Chasing sectors: $10,000 that always follows last year's winner against $10,000 held in the S&P 500.
  2012 to 2017: $16,556 against $24,155. 2018 to September 2026: $72,704 against $32,941. The original
  said chasing usually fails. In these 15 years it won 8 times, so the slides now say "about a coin flip"
  and "may not perform well in the future".
- One sentence each explaining market cap, and how dollar cost averaging fits the emotions curve.

### Combined or left out

- Combined: 2 and 4; 5 and 6; 10 and 39; 12 to 17; 20 and 21; 24, 26, 27 and 28; 34 and 47; 37 and 38; 42 and 43.
  Slide 18 became two slides.
- Left out: blank pages 3, 23 and 25; repeats 39 and 45; hidden slides 40 and 44; the brokerage
  office addresses on 47 and 48; the star ratings and ten-year returns on 47; the reprinted articles on 49 to 53.

### Still to check

- The steps on U.S. News and Morningstar follow the tabs those sites show, but nobody has clicked through them all.
- MarketWatch blocks automated reading, so columns M to O have not been checked against its fund pages. The
  slide follows Bob's notes. Lipper's own order puts expense fifth, and a note on the 2023 sheet names the three to use:
  total return, consistent return and expenses.
- "Alpha 0 = 10%" (Bob wrote 9%; changed to match the rest of the deck) and "beta 1 = the standard deviation of the S&P 500" are Bob's shorthand. MarketWatch's alpha is
  against a benchmark, not a fixed 10%, and beta is how much a fund moves with the market.
- The student fund sheet on the Education page is `mutual-fund-sheet.xlsx`. Its columns match the fund slide, so change
  both together. It replaced a Google Drive file from April 2023 (category ranking, Lipper, standard deviation).
- The two-ways-to-reduce-risk figures came from a search copy of Fisher's page; the page itself could not be opened.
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

- Dow before 2016: traced from the chart in the original deck, so in-between years are
  approximate and the readout says "about". 1929 (381) and 1932 (41) are the known high and low.
- S&P 500 by year: total returns. 1970 to 2019 were compared with the bars on original slide 42; four years
  (1970, 1971, 1972, 1978) could not be measured from the picture.
- FXAIX, SWPPX and S&P 500 ten-year returns: Fidelity, as of November 30, 2026.
- Bull and bear markets: First Trust, "History of U.S. Bear & Bull Markets". The curves are read from the shapes in
  its PDF; the lengths and returns are the printed ones. Recession dates: National Bureau of Economic Research.
- Sectors: novelinvestor.com/sector-performance, as of September 30, 2026.
- $1 since 1926: Exhibit 2.1 of "Exponential Wealth" (CFA Institute Research Foundation, 2026). End values are
  the printed ones; the years between are traced.
