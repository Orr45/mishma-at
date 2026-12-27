// All dates are plain 'YYYY-MM-DD' strings, which also compare correctly as text.
export const isDate = (s: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(s) &&
  !Number.isNaN(Date.parse(s)) &&
  new Date(s).toISOString().startsWith(s);

export const today = () =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jerusalem' }).format(new Date());

export function fmt(date: string) {
  const [y, m, d] = date.split('-');
  return `${Number(d)}.${Number(m)}.${y.slice(2)}`;
}

export const range = (a: string, b: string) => (a === b ? fmt(a) : `${fmt(a)} עד ${fmt(b)}`);

export function days(start: string, end: string): string[] {
  const out: string[] = [];
  for (let t = Date.parse(start); t <= Date.parse(end); t += 86_400_000) {
    out.push(new Date(t).toISOString().slice(0, 10));
  }
  return out;
}

export const weekday = (date: string) => 'אבגדהוש'[new Date(date).getUTCDay()];

export const overlaps = (a1: string, a2: string, b1: string, b2: string) => a1 <= b2 && b1 <= a2;
