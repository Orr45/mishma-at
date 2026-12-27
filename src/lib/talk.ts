/** Where Or stands with each soldier. Shown as an icon next to the name everywhere. */
export const TALK = {
  none: 'עוד לא דיברתי',
  terms: 'מחכה להתניות',
  letter: 'מחכה למכתב',
  done: 'דיברתי, הכול ידוע',
} as const;

export type Talk = keyof typeof TALK;

export const talkOf = (s: { talked: boolean; waiting: '' | 'terms' | 'letter' }): Talk =>
  s.waiting || (s.talked ? 'done' : 'none');

type Item = { talked: boolean; waiting: string; wants_release: boolean };

/** Filters of the soldiers page; also used in links from the home page (`?filter=`). */
export const FILTERS = {
  all: { label: 'כולם', test: () => true },
  none: { label: 'לא דיברתי', test: (s: Item) => !s.talked },
  waiting: { label: 'מחכים לתשובה', test: (s: Item) => !!s.waiting },
  release: { label: 'בקשות שחרור', test: (s: Item) => s.wants_release },
};
export type Filter = keyof typeof FILTERS;
export const isFilter = (f: unknown): f is Filter => typeof f === 'string' && f in FILTERS;
