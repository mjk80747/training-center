export type SiteStat =
  | {
    id: 'courses' | 'classes';
    kind: 'count';
    label: string;
    value: number;
    suffix?: string;
    icon: 'courses' | 'classes';
  }
  | {
    id: 'learning-balance';
    kind: 'comparison';
    label: string;
    values: readonly [
      { label: string; value: number },
      { label: string; value: number },
    ];
    icon: 'learning-balance';
  }
  | {
    id: 'duration';
    kind: 'range';
    label: string;
    min: number;
    max: number;
    unit: string;
    icon: 'duration';
  };

export const siteStats: readonly SiteStat[] = [
  {
    id: 'courses',
    kind: 'count',
    label: 'Courses',
    value: 6,
    icon: 'courses',
  },
  {
    id: 'learning-balance',
    kind: 'comparison',
    label: 'Learning balance',
    values: [
      { label: 'Theory', value: 30 },
      { label: 'Practical', value: 70 },
    ],
    icon: 'learning-balance',
  },
  {
    id: 'classes',
    kind: 'count',
    label: 'Classes',
    value: 2,
    suffix: '-Hour',
    icon: 'classes',
  },
  {
    id: 'duration',
    kind: 'range',
    label: 'Duration',
    min: 3,
    max: 5,
    unit: 'Months',
    icon: 'duration',
  },
];
