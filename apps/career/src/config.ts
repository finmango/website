// One place for settings that people may want to change without touching screens.

/** Working name. Change here and in index.html <title>. */
export const APP_NAME = 'NextStep';
export const MADE_BY = 'Made by FinMango';

/** Three accent gradient options for review. Pick one, then delete the others. */
export const ACCENTS = {
  lagoon: 'Lagoon (teal to blue)',
  meadow: 'Meadow (green to teal)',
  dusk: 'Dusk (violet to cyan)',
} as const;
export type Accent = keyof typeof ACCENTS;
export const DEFAULT_ACCENT: Accent = 'lagoon';

/** Stories advance on their own after this many ms (never with reduced motion). */
export const STORY_CARD_MS = 6000;
