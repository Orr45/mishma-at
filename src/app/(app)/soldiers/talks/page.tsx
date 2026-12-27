import { setTalked } from '@/app/actions';
import CheckRow from '@/components/CheckRow';
import { getSoldiers, type Soldier } from '@/lib/data';

function List({ title, items }: { title: string; items: Soldier[] }) {
  if (!items.length) return null;
  return (
    <section className="space-y-2">
      <h2 className="text-lg font-semibold">{title} <span className="text-muted-foreground font-normal">{items.length}</span></h2>
      <ul className="space-y-2">
        {items.map((s) => (
          <CheckRow key={s.id} action={setTalked.bind(null, s.id)} label={s.full_name + (s.pending ? ' (סיפוח)' : '')}
            checked={s.talked} yes="דיברתי" no="עוד לא" />
        ))}
      </ul>
    </section>
  );
}

export default async function TalksPage() {
  const soldiers = await getSoldiers();
  const left = soldiers.filter((s) => !s.talked);
  return (
    <>
      <h1 className="text-2xl font-bold">עם מי דיברתי</h1>
      {soldiers.length > 0 && !left.length && <p className="text-accent-green">דיברת עם כולם.</p>}
      <List title="עוד לא דיברתי" items={left} />
      <List title="דיברתי" items={soldiers.filter((s) => s.talked)} />
    </>
  );
}
