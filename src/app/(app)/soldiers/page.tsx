import { ChevronLeft, Phone } from 'lucide-react';
import Link from 'next/link';
import { addSoldiers } from '@/app/actions';
import ActionForm from '@/components/ActionForm';
import { Expander, Field } from '@/components/sections';
import SoldierList from '@/components/SoldierList';
import { card, input } from '@/components/ui';
import { getSoldiers } from '@/lib/data';

function AddNames({ pending }: { pending: boolean }) {
  return (
    <Expander title="הוספת שמות">
      <ActionForm action={addSoldiers} submit="הוספה" reset>
        <input type="hidden" name="pending" value={pending ? '1' : ''} />
        <Field label="שם אחד בכל שורה. אפשר להדביק רשימה שלמה">
          <textarea name="names" rows={6} required className={input} />
        </Field>
      </ActionForm>
    </Expander>
  );
}

export default async function SoldiersPage() {
  const soldiers = await getSoldiers();
  return (
    <>
      <h1 className="sr-only">חיילים</h1>
      {soldiers.length > 0 && (
        <Link href="/soldiers/talks" className={`${card} flex items-center gap-3 hover:bg-card-hover transition-colors`}>
          <Phone className="w-5 h-5 shrink-0 text-accent-green" />
          <span className="min-w-0 flex-1 font-medium">עם מי דיברתי</span>
          <span className="shrink-0 text-sm text-muted-foreground">נשארו {soldiers.filter((s) => !s.talked).length}</span>
          <ChevronLeft className="w-5 h-5 shrink-0 text-muted-foreground" />
        </Link>
      )}
      <SoldierList
        columns={[
          { title: 'חיילים', soldiers: soldiers.filter((s) => !s.pending), add: <AddNames pending={false} /> },
          { title: 'חיילים-סיפוח', soldiers: soldiers.filter((s) => s.pending), add: <AddNames pending /> },
        ]}
      />
    </>
  );
}
