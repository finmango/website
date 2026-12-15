// Mango Stories: two-minute lessons as full-screen cards. One idea per card,
// under 25 words, grade 8 reading level. The last card has one action.
// FinMango's eight Mango Stories go here; "median-pay" is a sample.

export interface StoryCard {
  emoji: string;
  title: string;
  body: string;
  /** Card background; defaults cycle through STORY_BACKGROUNDS. */
  bg?: string;
}

/** Bold full-bleed backgrounds, like a story post. White text passes 4.5:1 on each. */
export const STORY_BACKGROUNDS = ['#1e3a8a', '#7c2d12', '#065f46', '#581c87', '#9f1239', '#134e4a'];

export interface Story {
  id: string;
  ring: string; // short label under the ring
  emoji: string;
  title: string;
  sample?: boolean;
  cards: StoryCard[];
  action: { label: string; to: string };
}

export const STORIES: Story[] = [
  {
    id: 'median-pay',
    ring: 'Median pay',
    emoji: '💵',
    title: 'What "median pay" really means',
    sample: true,
    cards: [
      { emoji: '💵', title: 'Line up everyone in a job', body: 'Picture every cook in your city, lined up from lowest pay to highest.' },
      { emoji: '👉', title: 'The median is the middle', body: 'The person in the middle of the line earns the median. Half earn more, half earn less.' },
      { emoji: '📉', title: 'The lower end', body: 'One in four earn less than the 25th percentile. We call that the lower end.' },
      { emoji: '🧭', title: 'Not starting pay', body: 'These numbers include people with 20 years in the job. New workers often start lower.' },
      { emoji: '🏠', title: 'Pay has to cover life', body: 'A job is only part of the picture. The real test: does it cover rent, food and more where you live?' },
      { emoji: '🪜', title: 'See your real picture', body: 'Pick a job and a place. We show the pay next to the cost of living there.' },
    ],
    action: { label: 'Try it with your job', to: 'home' },
  },
];

export const storyById = (id: string) => STORIES.find((s) => s.id === id);
