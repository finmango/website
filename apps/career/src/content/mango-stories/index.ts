// Mango Stories: two-minute lessons as full-screen cards. One idea per card,
// under 25 words, grade 8 reading level. The last card has one action.
// Eight Mango Stories. All are drafts written for the app (marked sample: true
// until FinMango reviews them). Keep each card under 25 words.

import type { IconName } from '../../components/Icon';

export interface StoryCard {
  icon: IconName;
  title: string;
  body: string;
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
      { icon: 'money', title: 'Line up everyone in a job', body: 'Picture every cook in your city, lined up from lowest pay to highest.' },
      { icon: 'median', title: 'The median is the middle', body: 'The person in the middle of the line earns the median. Half earn more, half earn less.' },
      { icon: 'down', title: 'The lower end', body: 'One in four earn less than the 25th percentile. We call that the lower end.' },
      { icon: 'compass', title: 'Not starting pay', body: 'These numbers include people with 20 years in the job. New workers often start lower.' },
      { icon: 'home', title: 'Pay has to cover life', body: 'A job is only part of the picture. The real test: does it cover rent, food and more where you live?' },
      { icon: 'steps', title: 'See your real picture', body: 'Pick a job and a place. We show the pay next to the cost of living there.' },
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
      { icon: 'receipt', title: 'A modest, real budget', body: 'The budget we show comes from the Economic Policy Institute. It is what it takes to live modestly but securely.' },
      { icon: 'home', title: 'Rent comes first', body: 'Housing is often the biggest line. It is why the same job can feel very different in two cities.' },
      { icon: 'cart', title: 'The everyday basics', body: 'Food, getting around, health care and other needs like clothes and a phone are all in it.' },
      { icon: 'family', title: 'Kids change the math', body: 'Child care can cost as much as rent. That is why the budget changes when you add kids.' },
      { icon: 'landmark', title: 'Taxes count too', body: 'The budget includes taxes, so it compares fairly with pay before taxes.' },
      { icon: 'ban', title: 'What is not in it', body: 'No savings, no paying down debt, no eating out or trips. Covering it means getting by, not getting ahead.' },
      { icon: 'pin', title: 'See your county', body: 'Pick a place and your household. We show the basic budget right next to the pay.' },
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
      { icon: 'scale', title: 'One big number', body: 'The gap is yearly pay minus the yearly basic budget. It is the fastest way to see if a job covers life.' },
      { icon: 'short', title: 'Short', body: 'A gap below zero means typical pay falls short of the basic budget for your household.' },
      { icon: 'check', title: 'Covers it', body: 'Above zero means there is room to spare. More room means more chance to save.' },
      { icon: 'down', title: 'Check the lower end', body: 'We also show the gap at the lower end. Newer workers often earn closer to that.' },
      { icon: 'clock', title: 'Hours move it', body: 'Slide the hours to see the gap change. Fewer hours a week can turn "covers it" into "short."' },
      { icon: 'compass', title: 'A starting point', body: 'The gap is a guide, not a verdict. Your own costs and pay may be different.' },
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
      { icon: 'calc', title: 'Hourly to yearly', body: 'Yearly pay is hourly pay times hours a week times 52 weeks.' },
      { icon: 'money', title: 'A full-time example', body: '$25 an hour at 40 hours a week is $52,000 a year.' },
      { icon: 'scissors', title: 'Fewer hours, less pay', body: 'The same $25 at 32 hours is $41,600. That is $10,400 less, from the same job.' },
      { icon: 'calendar', title: 'Hours can change', body: 'Some jobs cut hours in slow seasons. Ask how steady the hours are before you count on them.' },
      { icon: 'sliders', title: 'Try the slider', body: 'On your result, slide the hours and watch the gap move.' },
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
      { icon: 'mail', title: 'Got an offer?', body: 'An hourly number is hard to judge on its own. Turn it into a yearly number first.' },
      { icon: 'chart', title: 'Compare to local pay', body: 'See where the offer sits next to the median and the lower end for that job where you live.' },
      { icon: 'home', title: 'Compare to your budget', body: 'Then check it against the basic budget for your household. That is the real test.' },
      { icon: 'question', title: 'Ask about the rest', body: 'Steady hours, health insurance and paid training can be worth as much as a higher wage.' },
      { icon: 'chat', title: 'Asking is normal', body: 'Many employers expect questions about pay. Knowing local pay helps you ask with confidence.' },
      { icon: 'pen', title: 'Add your offer', body: 'On About you, type the hourly offer. Your result shows the gap with that offer.' },
    ],
    action: { label: 'Check an offer', to: 'home' },
  },
  {
    id: 'ai-at-work',
    ring: 'AI at work',
    icon: 'sparkle',
    title: 'When AI joins your job',
    sample: true,
    cards: [
      { icon: 'list', title: 'Jobs are bundles of tasks', body: 'Every job is a list of tasks. AI tends to change some tasks, not whole jobs at once.' },
      { icon: 'sparkle', title: 'AI helps', body: 'Sometimes people use AI to help with a task, like a first draft they then check and fix.' },
      { icon: 'chip', title: 'AI does it', body: 'Other times people hand the whole task to AI. Those tasks may need fewer hands over time.' },
      { icon: 'person', title: 'The human parts', body: 'Tasks with people, judgment and hands-on work often see little AI use so far.' },
      { icon: 'wrench', title: 'Build one skill', body: 'Learn to use AI well on one task in your job, and grow the parts AI is not doing.' },
      { icon: 'search', title: 'See your job', body: 'Your result lists which tasks already use AI, from real use data.' },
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
      { icon: 'steps', title: 'Your skills travel', body: 'Most jobs share skills with other jobs. A next step often builds on what you already do.' },
      { icon: 'link', title: 'Related jobs', body: 'We show related jobs from O*NET that pay more where you live.' },
      { icon: 'cap', title: 'Check the training', body: 'Each one shows the education people usually have. Some need a short certificate, some a degree.' },
      { icon: 'up', title: 'Small steps add up', body: 'A move to a related job can raise pay without starting over.' },
      { icon: 'chat', title: 'Talk to people in it', body: 'Ask someone who does the job what a normal day is like and how they got there.' },
      { icon: 'compass', title: 'Find your paths', body: 'If your pay falls short, your result shows related jobs that pay more here.' },
    ],
    action: { label: 'Find your paths', to: 'home' },
  },
  {
    id: 'ask-employer',
    ring: 'Ask',
    icon: 'chat',
    title: 'Questions that pay off',
    sample: true,
    cards: [
      { icon: 'chat', title: 'Interviews go both ways', body: 'You are checking the job too. A few questions can tell you a lot.' },
      { icon: 'clock', title: 'Ask about hours', body: '“How many hours a week can I count on? Do they change by season?”' },
      { icon: 'cap', title: 'Ask about training', body: '“Is there paid training? What can it lead to here?”' },
      { icon: 'up', title: 'Ask about raises', body: '“When is pay reviewed, and what earns a raise?”' },
      { icon: 'chip', title: 'Ask about tools', body: '“What tools or AI does the team use, and will I be trained on them?”' },
      { icon: 'checklist', title: 'Write the answers down', body: 'Compare answers across offers. The best job is not always the highest hourly number.' },
    ],
    action: { label: 'Check a job', to: 'home' },
  },
];

export const storyById = (id: string) => STORIES.find((s) => s.id === id);
