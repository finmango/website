// Every number on screen points at one of these. Shared by the app (Data notes,
// info sheets) and by the data pipeline, which stamps the year into each file.

export type SourceId = 'oews' | 'epi' | 'census-places' | 'omb-metros' | 'onet' | 'aei';

export interface Source {
  id: SourceId;
  name: string;
  publisher: string;
  url: string;
  /** What the data does NOT prove, in plain words (shown on screen). */
  limits: string;
  terms: string;
}

export const SOURCES: Record<SourceId, Source> = {
  oews: {
    id: 'oews',
    name: 'Occupational Employment and Wage Statistics (OEWS)',
    publisher: 'U.S. Bureau of Labor Statistics',
    url: 'https://www.bls.gov/oes/',
    limits:
      'Pay covers workers at every experience level, so new workers often start below it. Some cells are hidden by BLS when too few people answered. Very high pay is capped at $115 an hour.',
    terms: 'Public domain. Cite BLS.',
  },
  epi: {
    id: 'epi',
    name: 'Family Budget Calculator',
    publisher: 'Economic Policy Institute',
    url: 'https://www.epi.org/resources/budget/',
    limits:
      'A modest but adequate budget: rent, food, child care, transport, health care, other needs and taxes. No savings, debt payments, or eating out.',
    terms: 'Nonprofits may download and use it. Cite EPI.',
  },
  'census-places': {
    id: 'census-places',
    name: '2020 Census place and county codes',
    publisher: 'U.S. Census Bureau',
    url: 'https://www.census.gov/library/reference/code-lists/ansi.html',
    limits: 'A town that spans two counties is listed once per county. Connecticut uses its 2022 planning regions.',
    terms: 'Public domain.',
  },
  'omb-metros': {
    id: 'omb-metros',
    name: 'Metro area delineations, July 2023',
    publisher: 'U.S. Office of Management and Budget, via Census',
    url: 'https://www.census.gov/geographies/reference-files/time-series/demo/metro-micro/delineation-files.html',
    limits: 'Counties outside a metro area use statewide pay.',
    terms: 'Public domain.',
  },
  onet: {
    id: 'onet',
    name: 'O*NET database',
    publisher: 'U.S. Department of Labor, O*NET Center',
    url: 'https://www.onetcenter.org/database.html',
    limits: 'Task lists describe the job in general, not any one workplace.',
    terms: 'CC BY 4.0 (O*NET 31.0). Credit line: "This page includes information from the O*NET 31.0 Database by the U.S. Department of Labor, Employment and Training Administration (USDOL/ETA). Used under the CC BY 4.0 license. O*NET is a trademark of USDOL/ETA."',
  },
  aei: {
    id: 'aei',
    name: 'Anthropic Economic Index',
    publisher: 'Anthropic',
    url: 'https://www.anthropic.com/economic-index',
    limits:
      'Measures how people use Claude, one AI tool among many. A task counts only when at least 1 in 10 of its chats were for work. AI use on a task means the task is changing. It does not mean the job is going away. "AI helps" or "AI does it" comes from people’s own chats.',
    terms: 'Data under CC-BY (code under MIT), per the dataset README. Cite Anthropic.',
  },
};
