// Mango Stories: two-minute lessons as full-screen cards. One idea per card,
// under 25 words, grade 8 reading level. The last card has one action.
// Eight Mango Stories. All are drafts written for the app (marked sample: true
// until FinMango reviews them). Keep each card under 25 words.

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
  {
    id: 'basic-budget',
    ring: 'Budget',
    emoji: '🏠',
    title: 'What a basic budget covers',
    sample: true,
    cards: [
      { emoji: '🧾', title: 'A modest, real budget', body: 'The budget we show comes from the Economic Policy Institute. It is what it takes to live modestly but securely.' },
      { emoji: '🏠', title: 'Rent comes first', body: 'Housing is often the biggest line. It is why the same job can feel very different in two cities.' },
      { emoji: '🛒', title: 'The everyday basics', body: 'Food, getting around, health care and other needs like clothes and a phone are all in it.' },
      { emoji: '🧸', title: 'Kids change the math', body: 'Child care can cost as much as rent. That is why the budget changes when you add kids.' },
      { emoji: '🏛️', title: 'Taxes count too', body: 'The budget includes taxes, so it compares fairly with pay before taxes.' },
      { emoji: '🚫', title: 'What is not in it', body: 'No savings, no paying down debt, no eating out or trips. Covering it means getting by, not getting ahead.' },
      { emoji: '📍', title: 'See your county', body: 'Pick a place and your household. We show the basic budget right next to the pay.' },
    ],
    action: { label: 'Check your county', to: 'home' },
  },
  {
    id: 'read-the-gap',
    ring: 'The gap',
    emoji: '⚖️',
    title: 'How to read your gap',
    sample: true,
    cards: [
      { emoji: '⚖️', title: 'One big number', body: 'The gap is yearly pay minus the yearly basic budget. It is the fastest way to see if a job covers life.' },
      { emoji: '🔻', title: 'Short', body: 'A gap below zero means typical pay falls short of the basic budget for your household.' },
      { emoji: '✅', title: 'Covers it', body: 'Above zero means there is room to spare. More room means more chance to save.' },
      { emoji: '📉', title: 'Check the lower end', body: 'We also show the gap at the lower end. Newer workers often earn closer to that.' },
      { emoji: '⏱️', title: 'Hours move it', body: 'Slide the hours to see the gap change. Fewer hours a week can turn "covers it" into "short."' },
      { emoji: '🧭', title: 'A starting point', body: 'The gap is a guide, not a verdict. Your own costs and pay may be different.' },
    ],
    action: { label: 'See your gap', to: 'home' },
  },
  {
    id: 'hours-matter',
    ring: 'Hours',
    emoji: '⏱️',
    title: 'Why hours matter as much as pay',
    sample: true,
    cards: [
      { emoji: '🧮', title: 'Hourly to yearly', body: 'Yearly pay is hourly pay times hours a week times 52 weeks.' },
      { emoji: '💵', title: 'A full-time example', body: '$25 an hour at 40 hours a week is $52,000 a year.' },
      { emoji: '✂️', title: 'Fewer hours, less pay', body: 'The same $25 at 32 hours is $41,600. That is $10,400 less, from the same job.' },
      { emoji: '📆', title: 'Hours can change', body: 'Some jobs cut hours in slow seasons. Ask how steady the hours are before you count on them.' },
      { emoji: '🎚️', title: 'Try the slider', body: 'On your result, slide the hours and watch the gap move.' },
    ],
    action: { label: 'Try the hours slider', to: 'home' },
  },
  {
    id: 'check-an-offer',
    ring: 'Job offer',
    emoji: '📩',
    title: 'Checking a job offer',
    sample: true,
    cards: [
      { emoji: '📩', title: 'Got an offer?', body: 'An hourly number is hard to judge on its own. Turn it into a yearly number first.' },
      { emoji: '📊', title: 'Compare to local pay', body: 'See where the offer sits next to the median and the lower end for that job where you live.' },
      { emoji: '🏠', title: 'Compare to your budget', body: 'Then check it against the basic budget for your household. That is the real test.' },
      { emoji: '❓', title: 'Ask about the rest', body: 'Steady hours, health insurance and paid training can be worth as much as a higher wage.' },
      { emoji: '🤝', title: 'Asking is normal', body: 'Many employers expect questions about pay. Knowing local pay helps you ask with confidence.' },
      { emoji: '✍️', title: 'Add your offer', body: 'On About you, type the hourly offer. Your result shows the gap with that offer.' },
    ],
    action: { label: 'Check an offer', to: 'home' },
  },
  {
    id: 'ai-at-work',
    ring: 'AI at work',
    emoji: '🤖',
    title: 'When AI joins your job',
    sample: true,
    cards: [
      { emoji: '🧩', title: 'Jobs are bundles of tasks', body: 'Every job is a list of tasks. AI tends to change some tasks, not whole jobs at once.' },
      { emoji: '🤝', title: 'AI helps', body: 'Sometimes people use AI to help with a task, like a first draft they then check and fix.' },
      { emoji: '⚙️', title: 'AI does it', body: 'Other times people hand the whole task to AI. Those tasks may need fewer hands over time.' },
      { emoji: '🧠', title: 'The human parts', body: 'Tasks with people, judgment and hands-on work often see little AI use so far.' },
      { emoji: '🛠️', title: 'Build one skill', body: 'Learn to use AI well on one task in your job, and grow the parts AI is not doing.' },
      { emoji: '🔍', title: 'See your job', body: 'Your result lists which tasks already use AI, from real use data.' },
    ],
    action: { label: 'See your job’s tasks', to: 'home' },
  },
  {
    id: 'moving-up',
    ring: 'Moving up',
    emoji: '🪜',
    title: 'Moving up from where you are',
    sample: true,
    cards: [
      { emoji: '🪜', title: 'Your skills travel', body: 'Most jobs share skills with other jobs. A next step often builds on what you already do.' },
      { emoji: '🔗', title: 'Related jobs', body: 'We show related jobs from O*NET that pay more where you live.' },
      { emoji: '🎓', title: 'Check the training', body: 'Each one shows the education people usually have. Some need a short certificate, some a degree.' },
      { emoji: '📈', title: 'Small steps add up', body: 'A move to a related job can raise pay without starting over.' },
      { emoji: '🗣️', title: 'Talk to people in it', body: 'Ask someone who does the job what a normal day is like and how they got there.' },
      { emoji: '🧭', title: 'Find your paths', body: 'If your pay falls short, your result shows related jobs that pay more here.' },
    ],
    action: { label: 'Find your paths', to: 'home' },
  },
  {
    id: 'ask-employer',
    ring: 'Ask',
    emoji: '🗣️',
    title: 'Questions that pay off',
    sample: true,
    cards: [
      { emoji: '🗣️', title: 'Interviews go both ways', body: 'You are checking the job too. A few questions can tell you a lot.' },
      { emoji: '⏱️', title: 'Ask about hours', body: '“How many hours a week can I count on? Do they change by season?”' },
      { emoji: '🎓', title: 'Ask about training', body: '“Is there paid training? What can it lead to here?”' },
      { emoji: '📈', title: 'Ask about raises', body: '“When is pay reviewed, and what earns a raise?”' },
      { emoji: '🤖', title: 'Ask about tools', body: '“What tools or AI does the team use, and will I be trained on them?”' },
      { emoji: '✅', title: 'Write the answers down', body: 'Compare answers across offers. The best job is not always the highest hourly number.' },
    ],
    action: { label: 'Check a job', to: 'home' },
  },
];

export const storyById = (id: string) => STORIES.find((s) => s.id === id);
