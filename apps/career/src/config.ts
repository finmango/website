// One place for settings that people may want to change without touching screens.

/** Working name. Change here and in index.html <title>. */
export const APP_NAME = 'NextStep';
export const MADE_BY = 'Made by FinMango';

/** Accent gradient: "Lagoon", teal to blue. Stops live in styles/tokens.css. */

/** Stories advance on their own after this many ms (never with reduced motion). */
export const STORY_CARD_MS = 6000;

/**
 * AI snapshot levels: the share of a job's tasks with observed AI use.
 * Near the thirds of the 774 jobs with O*NET tasks (AEI June 2026 release, work use only):
 * a third are under 4%, a third are 19% or more. Re-check on refresh.
 */
export const AI_LEVELS = { lowBelow: 0.05, highFrom: 0.2 } as const;
