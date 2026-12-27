import { addSoldiers } from '@/app/actions';
import ActionForm from '@/components/ActionForm';
import { Empty, Expander, Field } from '@/components/sections';
import SoldierList from '@/components/SoldierList';
import { input } from '@/components/ui';
import { getSoldiers } from '@/lib/data';

export default async function SoldiersPage() {
  const soldiers = await getSoldiers();
  return (
    <>
      <h1 className="text-2xl font-bold">חיילים <span className="text-muted-foreground font-normal">{soldiers.length}</span></h1>
      <Expander title="הוספת שמות" open={!soldiers.length}>
        <ActionForm action={addSoldiers} submit="הוספה" reset>
          <Field label="שם אחד בכל שורה. אפשר להדביק רשימה שלמה">
            <textarea name="names" rows={8} required className={input} />
          </Field>
        </ActionForm>
      </Expander>
      {soldiers.length ? <SoldierList soldiers={soldiers} /> : <Empty>הרשימה ריקה.</Empty>}
    </>
  );
}
