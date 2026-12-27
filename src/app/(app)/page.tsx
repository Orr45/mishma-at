import { ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import { CallupForm, ConstraintList, Empty, Expander } from '@/components/sections';
import { heading, list, row, title } from '@/components/ui';
import { getCallups, getConstraints, getSoldiers, type Callup } from '@/lib/data';
import { range, today } from '@/lib/dates';

function Tile({ href, value, label, tone = '' }: { href: string; value: number; label: string; tone?: string }) {
  return (
    <Link href={href} className="bg-card rounded-2xl p-4 hover:bg-card-hover transition-colors">
      <span className={`block text-3xl font-semibold tracking-tight ${value ? tone : ''}`}>{value}</span>
      <span className="block text-sm text-muted-foreground">{label}</span>
    </Link>
  );
}

function Callups({ name, items }: { name: string; items: Callup[] }) {
  if (!items.length) return null;
  return (
    <div className="space-y-2">
      <h3 className="text-sm text-muted-foreground px-4">{name}</h3>
      <ul className={list}>
        {items.map((c) => (
          <li key={c.id}>
            <Link href={`/callups/${c.id}`} className={`${row} hover:bg-card-hover transition-colors`}>
              <span className="min-w-0 flex-1 break-words">
                <span className="block font-medium">{c.title}</span>
                <span className="block text-sm text-muted-foreground">{range(c.start_date, c.end_date)}</span>
              </span>
              <span className="shrink-0 text-sm text-muted-foreground">{c.soldiers} מגיעים</span>
              <ChevronLeft className="w-4 h-4 shrink-0 text-control" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default async function HomePage() {
  const [callups, soldiers, constraints] = await Promise.all([getCallups(), getSoldiers(), getConstraints()]);
  const now = today();
  const next = constraints.filter((c) => c.end_date >= now && c.weekday === null).slice(0, 5);
  return (
    <>
      <h1 className={title}>סקירה</h1>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Tile href="/soldiers/talks" value={soldiers.filter((s) => !s.talked).length} label="עוד לא דיברתי" tone="text-red" />
        <Tile href="/soldiers?filter=waiting" value={soldiers.filter((s) => s.waiting).length} label="מחכים לתשובה ⏳" tone="text-orange" />
        <Tile href="/soldiers?filter=release" value={soldiers.filter((s) => s.wants_release).length} label="בקשות שחרור" tone="text-orange" />
        <Tile href="/soldiers" value={soldiers.filter((s) => !s.pending).length} label="חיילים ברשימה" />
      </div>

      <section className="space-y-3">
        <h2 className={heading}>גיוסים</h2>
        {!callups.length && <Empty>עוד אין גיוסים. אחרי שתיצור גיוס תראה כמה חיילים יש בכל יום.</Empty>}
        <Callups name="עכשיו" items={callups.filter((c) => c.start_date <= now && c.end_date >= now)} />
        <Callups name="קרובים" items={callups.filter((c) => c.start_date > now).reverse()} />
        <Callups name="הסתיימו" items={callups.filter((c) => c.end_date < now)} />
        <Expander title="גיוס חדש"><CallupForm /></Expander>
      </section>

      {next.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className={heading}>האילוצים הקרובים</h2>
            <Link href="/constraints" className="min-h-11 flex items-center text-sm text-link">לכל האילוצים</Link>
          </div>
          <ConstraintList items={next} showName />
        </section>
      )}
    </>
  );
}
