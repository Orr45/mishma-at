import { addSoldiers } from '@/app/actions';
import ActionForm from '@/components/ActionForm';
import { Expander, Field } from '@/components/sections';
import SoldierList from '@/components/SoldierList';
import { input } from '@/components/ui';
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
      <SoldierList
        columns={[
          { title: 'חיילים', soldiers: soldiers.filter((s) => !s.pending), add: <AddNames pending={false} /> },
          { title: 'חיילים-סיפוח', soldiers: soldiers.filter((s) => s.pending), add: <AddNames pending /> },
        ]}
      />
    </>
  );
}
