import { ConstraintForm, ConstraintList, Empty, Expander } from '@/components/sections';
import { heading, title } from '@/components/ui';
import { getConstraints, getSoldiers, type Constraint } from '@/lib/data';
import { month, today } from '@/lib/dates';

export default async function ConstraintsPage() {
  const [constraints, soldiers] = await Promise.all([getConstraints(), getSoldiers()]);
  const now = today();
  const past = constraints.filter((c) => c.end_date < now);
  const current = constraints.filter((c) => c.end_date >= now);
  // Weekly ones first, then by the month they start in (already sorted by date).
  const groups = new Map<string, Constraint[]>();
  for (const c of [...current.filter((c) => c.weekday !== null), ...current.filter((c) => c.weekday === null)]) {
    const key = c.weekday !== null ? 'חוזרים כל שבוע' : c.start_date < now ? 'עכשיו' : month(c.start_date);
    groups.set(key, [...(groups.get(key) ?? []), c]);
  }
  return (
    <>
      <h1 className={title}>אילוצים</h1>
      <Expander title="אילוץ חדש"><ConstraintForm soldiers={soldiers} /></Expander>
      {!current.length && <Empty>אין אילוצים קרובים.</Empty>}
      {[...groups].map(([name, items]) => (
        <section key={name} className="space-y-3">
          <h2 className={heading}>{name}</h2>
          <ConstraintList items={items} showName />
        </section>
      ))}
      {past.length > 0 && <Expander title={`אילוצים שעברו (${past.length})`}><ConstraintList items={past} showName /></Expander>}
    </>
  );
}
