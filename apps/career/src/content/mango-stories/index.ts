// Mango Stories: two-minute lessons as full-screen cards. One idea per card,
// under 25 words, grade 8 reading level. The last card has one action.
// Eight Mango Stories. All are drafts written for the app (marked sample: true
// until FinMango reviews them). Keep each card under 25 words.

import type { IconName } from '../../components/Icon';

export interface StoryCard {
  title: string;
  body: string;
  /** A figure to show large above the title, when the card is about a number. */
  big?: string;
}

export interface Story {
  id: string;
  ring: string; // short label under the ring
  icon: IconName; // line drawing on the ring and in the list
  title: string;
  sample?: boolean;
  cards: StoryCard[];
  action: { label: string; to: string };
}

export const STORIES: Story[] = [
  {
    id: 'median-pay',
    ring: 'Median pay',
    icon: 'money',
    title: 'What "median pay" really means',
    sample: true,
    cards: [
      { title: 'Line up everyone in a job', body: 'Picture every cook in your city, lined up from lowest pay to highest.' },
      { title: 'The median is the middle', body: 'The person in the middle of the line earns the median. Half earn more, half earn less.' },
      { big: '1 in 4', title: 'The lower end', body: 'A quarter of workers earn less than the 25th percentile. The app calls that the lower end.' },
      { title: 'Not starting pay', body: 'These numbers include people with 20 years in the job. New workers often start lower.' },
      { title: 'Then compare it with costs', body: 'Rent, food and child care cost more in some places. The same pay can cover life in one city and fall short in another.' },
      { title: 'Try your own job', body: 'Pick a job and a place to see its pay next to living costs there.' },
    ],
    action: { label: 'Try it with your job', to: 'home' },
  },
  {
    id: 'basic-budget',
    ring: 'Budget',
    icon: 'home',
    title: 'What a basic budget covers',
    sample: true,
    cards: [
      { title: 'Where the budget comes from', body: 'The Economic Policy Institute works out what a household needs to live modestly in each county.' },
      { title: 'Rent comes first', body: 'Housing is often the biggest cost. It is why the same job can feel so different in two cities.' },
      { title: 'The everyday basics', body: 'Food, getting around, health care and other needs like clothes and a phone are all in it.' },
      { title: 'Kids add costs', body: 'Child care can cost as much as rent, so the budget goes up with each child.' },
      { title: 'Taxes count too', body: 'The budget includes taxes, so it compares fairly with pay before taxes.' },
      { title: 'What is not in it', body: 'There is nothing for savings, debt payments, eating out or trips. A job that covers it lets you get by.' },
      { title: 'See your county', body: 'Pick a place and your household. We show the basic budget right next to the pay.' },
    ],
    action: { label: 'Check your county', to: 'home' },
  },
  {
    id: 'read-the-gap',
    ring: 'The gap',
    icon: 'scale',
    title: 'How to read your gap',
    sample: true,
    cards: [
      { title: 'Pay minus budget', body: 'The gap is yearly pay minus the basic budget for your household in your county.' },
      { title: 'Short', body: 'A gap below zero means typical pay falls short of the basic budget for your household.' },
      { title: 'Covers it', body: 'Above zero means there is room to spare. More room means more chance to save.' },
      { title: 'Check the lower end', body: 'We also show the gap at the lower end. Newer workers often earn closer to that.' },
      { title: 'Hours move it', body: 'Slide the hours to see the gap change. Fewer hours a week can turn "covers it" into "short."' },
      { title: 'Your costs may differ', body: 'The budget is typical for your county. Your own rent and bills may be higher or lower.' },
    ],
    action: { label: 'See your gap', to: 'home' },
  },
  {
    id: 'hours-matter',
    ring: 'Hours',
    icon: 'clock',
    title: 'Why hours matter as much as pay',
    sample: true,
    cards: [
      { big: '× 52', title: 'Hourly to yearly', body: 'Yearly pay is hourly pay times hours a week times 52 weeks.' },
      { big: '$52,000', title: 'A full-time example', body: '$25 an hour at 40 hours a week comes to $52,000 a year.' },
      { big: '$41,600', title: 'Fewer hours, less pay', body: 'The same $25 an hour at 32 hours a week. That is $10,400 less a year from the same job.' },
      { title: 'Hours can change', body: 'Some jobs cut hours in slow seasons. Ask how steady the hours are before you count on them.' },
      { title: 'Try the slider', body: 'On your result, slide the hours and watch the gap move.' },
    ],
    action: { label: 'Try the hours slider', to: 'home' },
  },
  {
    id: 'check-an-offer',
    ring: 'Job offer',
    icon: 'mail',
    title: 'Checking a job offer',
    sample: true,
    cards: [
      { title: 'Got an offer?', body: 'An hourly number is hard to judge on its own. Turn it into a yearly number first.' },
      { title: 'Compare to local pay', body: 'See where the offer sits next to the median and the lower end for that job where you live.' },
      { title: 'Compare to your budget', body: 'Then check it against the basic budget for your household in that county.' },
      { title: 'Ask about the rest', body: 'Steady hours, health insurance and paid training can be worth as much as a higher wage.' },
      { title: 'Ask about pay', body: 'Many employers expect questions about pay. The local median gives you a number to point to.' },
      { title: 'Add your offer', body: 'On About you, type the hourly offer. Your result shows the gap with that offer.' },
    ],
    action: { label: 'Check an offer', to: 'home' },
  },
  {
    id: 'ai-at-work',
    ring: 'AI at work',
    icon: 'list',
    title: 'When AI joins your job',
    sample: true,
    cards: [
      { title: 'Jobs are lists of tasks', body: 'Every job is made of many tasks. AI usually changes a few of them at a time.' },
      { title: 'AI helps', body: 'Sometimes people use AI to help with a task, like a first draft they then check and fix.' },
      { title: 'AI does it', body: 'Other times people hand the whole task to AI. Those tasks may need fewer hands over time.' },
      { title: 'Where AI is used less', body: 'Tasks with people, judgment and hands-on work see little AI use so far.' },
      { title: 'Build one skill', body: 'Learn to use AI well for one task in your job. Get better at the tasks AI is not doing.' },
      { title: 'See your job', body: 'Your result lists which tasks already use AI, from real use data.' },
    ],
    action: { label: 'See your job’s tasks', to: 'home' },
  },
  {
    id: 'moving-up',
    ring: 'Moving up',
    icon: 'steps',
    title: 'Moving up from where you are',
    sample: true,
    cards: [
      { title: 'Jobs share skills', body: 'A line cook and a chef use many of the same skills. A related job builds on what you know.' },
      { title: 'Related jobs', body: 'We show related jobs from O*NET that pay more where you live.' },
      { title: 'Check the training', body: 'Each one shows the education people usually have. Some need a short certificate, some a degree.' },
      { title: 'Some steps are short', body: 'Some related jobs need only more experience or a short certificate.' },
      { title: 'Talk to people in it', body: 'Ask someone who does the job what a normal day is like and how they got there.' },
      { title: 'Find your paths', body: 'If your pay falls short, your result shows related jobs that pay more here.' },
    ],
    action: { label: 'Find your paths', to: 'home' },
  },
  {
    id: 'ask-employer',
    ring: 'Ask',
    icon: 'chat',
    title: 'Questions to ask an employer',
    sample: true,
    cards: [
      { title: 'You are checking them too', body: 'An interview is also your chance to learn about the job. A few questions tell you a lot.' },
      { title: 'Ask about hours', body: '“How many hours a week can I count on? Do they change by season?”' },
      { title: 'Ask about training', body: '“Is there paid training? What can it lead to here?”' },
      { title: 'Ask about raises', body: '“When is pay reviewed, and what earns a raise?”' },
      { title: 'Ask about tools', body: '“What tools or AI does the team use, and will I be trained on them?”' },
      { title: 'Write the answers down', body: 'Compare the answers across offers. Steady hours and training can matter as much as the wage.' },
    ],
    action: { label: 'Check a job', to: 'home' },
  },
];

export const storyById = (id: string) => STORIES.find((s) => s.id === id);
