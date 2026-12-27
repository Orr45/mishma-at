import { ConstraintForm, ConstraintList, Empty, Expander } from '@/components/sections';
import { getConstraints, getSoldiers } from '@/lib/data';
import { today } from '@/lib/dates';

export default async function ConstraintsPage() {
  const [constraints, soldiers] = await Promise.all([getConstraints(), getSoldiers()]);
  const now = today();
  const past = constraints.filter((c) => c.end_date < now);
  const current = constraints.filter((c) => c.end_date >= now);
  return (
    <>
      <h1 className="text-2xl font-bold">אילוצים</h1>
      <Expander title="אילוץ חדש"><ConstraintForm soldiers={soldiers} /></Expander>
      {current.length ? <ConstraintList items={current} showName /> : <Empty>אין אילוצים קרובים.</Empty>}
      {past.length > 0 && <Expander title={`אילוצים שעברו (${past.length})`}><ConstraintList items={past} showName /></Expander>}
    </>
  );
}
