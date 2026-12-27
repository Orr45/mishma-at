import Link from 'next/link';
import { CallupForm, Empty, Expander } from '@/components/sections';
import { card } from '@/components/ui';
import { getCallups, type Callup } from '@/lib/data';
import { range, today } from '@/lib/dates';

function List({ title, items }: { title: string; items: Callup[] }) {
  if (!items.length) return null;
  return (
    <section className="space-y-2">
      <h2 className="font-semibold text-muted-foreground">{title}</h2>
      {items.map((c) => (
        <Link key={c.id} href={`/callups/${c.id}`} className={`${card} flex items-center gap-4 hover:bg-card-hover transition-colors`}>
          <span className="min-w-0 flex-1 break-words">
            <span className="block text-lg font-semibold">{c.title}</span>
            <span className="block text-muted-foreground">{range(c.start_date, c.end_date)}</span>
          </span>
          <span className="text-center shrink-0">
            <span className="block text-2xl font-bold">{c.soldiers}</span>
            <span className="block text-sm text-muted-foreground">מגיעים</span>
          </span>
        </Link>
      ))}
    </section>
  );
}

export default async function CallupsPage() {
  const callups = await getCallups();
  const now = today();
  return (
    <>
      <h1 className="text-2xl font-bold">גיוסים</h1>
      <Expander title="גיוס חדש" open={!callups.length}><CallupForm /></Expander>
      {!callups.length && <Empty>עוד אין גיוסים. אחרי שתיצור גיוס תוכל לסמן מי מגיע ומתי.</Empty>}
      <List title="עכשיו" items={callups.filter((c) => c.start_date <= now && c.end_date >= now)} />
      <List title="קרובים" items={callups.filter((c) => c.start_date > now).reverse()} />
      <List title="הסתיימו" items={callups.filter((c) => c.end_date < now)} />
    </>
  );
}
