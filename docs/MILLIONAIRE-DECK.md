# Millionaire Mindset deck

`millionaire-mindset-deck.html` is a web version of Bob's class slides
("FinVest Packet Short Version", 1/29/2023). It is a **pilot**: 7 slides, marked
`noindex`, and not linked from any page yet.

## Files

- `millionaire-mindset-deck.html`: the slides and their words
- `css/millionaire-deck.css`: layout, on a 1920 by 1080 canvas (1080 by 1780 in tall windows)
- `js/millionaire-deck.js`: the numbers, the stacks each slide draws, controls, and the flat drawing
- `js/millionaire-deck-3d.js`: the 3D stage
- `js/vendor/three-deck.min.js`: only the parts of three.js 0.188 the deck uses

After editing one of these, bump its `?v=` where it is loaded (the HTML, `import()` in
`millionaire-deck.js`, and the first line of `millionaire-deck-3d.js`).

To rebuild the vendor file: `npm i three@0.188 esbuild`, put the names imported as `T.*` in an
`entry.js` that re-exports them from `three` (and `RoomEnvironment` from
`three/addons/environments/RoomEnvironment.js`), then
`npx esbuild entry.js --bundle --minify --format=esm --outfile=three-deck.min.js`.

## Using it

- Arrow keys, space or a clicker move forward, including the steps inside a slide.
  Hold Shift to jump a whole slide. `F` is full screen. `#5` in the address opens slide 5.
- Drag the coins with a mouse to turn them.
- `?flat` shows the version without 3D, which also loads by itself when a browser has no 3D or
  is too slow for it.

## Changes from the original, for Bob to approve

Corrected in the pilot:

| Original slide | Was | Now |
| --- | --- | --- |
| 7 and 45 | Age 37: $32,867.68 | $32,876.68 (two digits were swapped) |
| 7 and 45 | Ages 35 to 44 total: $244,715.42 | $266,741.53 (what the ten rows add up to) |
| 7 and 45 | "10% annual return" | "10% a year, compounded daily", which is what the table uses. Compounded once a year, $2,000 at 15 becomes $234,782, not $296,623 |
| 15 | Ben at age 35: $76,802 | $76,402 (typo; the years around it are right) |
| 15 | Ben at age 37: $95,383 | $95,838 (two digits were swapped) |
| 4 | "principle value" | "principal value" |

Added: the $1,000 at 10% example on the compound interest slide, to show interest on interest.
The "$2,000 every year" wording explains what the unlabeled column totals on slide 7 mean.

Combined: slides 2 and 4; 5 and 6; 12 to 17; and 24, 26, 27 and 28. The blank page, slide 3, is dropped.

To check before the full deck:

- The fund sheet says manager tenure is on Morningstar's Quote tab; the instructions say People tab.
  The pilot follows the instructions.
- The fund sheet scores sustainability from 1% to 50%; the instructions say 1 to 100.
  The pilot follows the instructions.
- The Morningstar and U.S. News steps have not been checked against today's sites.
