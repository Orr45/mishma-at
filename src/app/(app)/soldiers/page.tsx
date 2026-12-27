import { ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import { addSoldiers } from '@/app/actions';
import ActionForm from '@/components/ActionForm';
import { Expander, Field } from '@/components/sections';
import SoldierList from '@/components/SoldierList';
import { input, title } from '@/components/ui';
import { getSoldiers } from '@/lib/data';
import { isFilter } from '@/lib/talk';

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

export default async function SoldiersPage({ searchParams }: { searchParams: Promise<{ filter?: string }> }) {
  const [{ filter }, soldiers] = await Promise.all([searchParams, getSoldiers()]);
  const initial = isFilter(filter) ? filter : 'all';
  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <h1 className={title}>חיילים</h1>
        <Link href="/soldiers/talks" className="min-h-11 flex items-center gap-1 text-link">רשימת שיחות<ChevronLeft className="w-4 h-4" /></Link>
      </div>
      <SoldierList
        key={initial}
        initial={initial}
        columns={[
          { title: 'חיילים', soldiers: soldiers.filter((s) => !s.pending), add: <AddNames pending={false} /> },
          { title: 'חיילים-סיפוח', soldiers: soldiers.filter((s) => s.pending), add: <AddNames pending /> },
        ]}
      />
    </>
  );
}
