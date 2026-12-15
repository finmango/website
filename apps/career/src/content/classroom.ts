// Teacher prompts for classroom mode. One question per screen, under 25 words.

export const PROMPTS = {
  home: 'Ask the class: What job does someone here want? Where would they like to live?',
  about: 'Ask: Who lives in this home? Is 40 hours a week realistic for this job?',
  picture: 'Ask: Is the gap bigger at the median or the lower end? Slide the hours: when does pay cover the budget?',
  snapshot: 'Ask: Which of these tasks would you hand to AI? Which need a person, and why?',
  next: 'Ask: What is one step someone could take this year toward a job that covers the budget?',
  stories: 'Play a story full screen. Tap to move on, and stop on each card to discuss it.',
} as const;

export type PromptId = keyof typeof PROMPTS;

/** Ready-made examples so a teacher can start in one tap. */
export const EXAMPLES: { label: string; hash: string }[] = [
  { label: 'Line cook in Las Vegas', hash: 'result?job=35-2014&title=Line+Cook&place=Las+Vegas~NV~32003' },
  { label: 'Nursing assistant in Akron', hash: 'result?job=31-1131&title=Certified+Nursing+Assistant+%28CNA%29&place=Akron~OH~39153' },
  { label: 'Software developer in San Francisco', hash: 'result?job=15-1252&title=Software+Developers&place=San+Francisco~CA~06075' },
  { label: 'Elementary teacher, family of four, in Clark County', hash: 'result?job=25-2021&title=Elementary+School+Teachers&place=Las+Vegas~NV~32003&who=2p2c' },
];
