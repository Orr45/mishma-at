import Link from 'next/link';
import { notFound } from 'next/navigation';
import { deleteSoldier, setFilled, setPending, setTalked, updateSoldier } from '@/app/actions';
import ActionForm from '@/components/ActionForm';
import DeleteButton from '@/components/DeleteButton';
import { ConstraintForm, ConstraintList, DocumentList, Empty, Expander, Field } from '@/components/sections';
import { card, input } from '@/components/ui';
import CheckRow from '@/components/CheckRow';
import UploadForm from '@/components/UploadForm';
import { getAssignments, getCallups, getConstraints, getDocuments, getForms, getSoldier } from '@/lib/data';
import { range } from '@/lib/dates';

export default async function SoldierPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const soldier = await getSoldier(id);
  if (!soldier) notFound();
  const [callups, assignments, constraints, documents, forms] = await Promise.all([getCallups(), getAssignments(), getConstraints(), getDocuments(), getForms()]);
  const mine = assignments.filter((a) => a.soldier_id === id);
  const myConstraints = constraints.filter((c) => c.soldier_id === id);
  const myDocuments = documents.filter((d) => d.soldier_id === id);

  return (
    <>
      <div className="flex items-start gap-2">
        <h1 className="text-2xl font-bold min-w-0 flex-1 break-words">{soldier.full_name}</h1>
        <DeleteButton action={deleteSoldier} id={id} label="מחיקת החייל" />
      </div>
      {soldier.notes && <p className="whitespace-pre-line break-words">{soldier.notes}</p>}
      <ul><CheckRow action={setTalked.bind(null, id)} label="שיחה" checked={soldier.talked} yes="דיברתי" no="עוד לא דיברתי" /></ul>
      {soldier.pending && (
        <div className={`${card} space-y-3 border-accent-orange!`}>
          <p>סיפוח שעוד לא אושר. עד האישור החייל לא מופיע בגיוסים ובטפסים.</p>
          <ActionForm action={setPending} submit="הסיפוח אושר, להעביר לחיילים">
            <input type="hidden" name="id" value={id} />
          </ActionForm>
        </div>
      )}
      <Expander title="עריכת שם והערות">
        <ActionForm action={updateSoldier} submit="שמירה">
          <input type="hidden" name="id" value={id} />
          <Field label="שם"><input name="full_name" required defaultValue={soldier.full_name} className={input} /></Field>
          <Field label="הערות"><textarea name="notes" rows={4} defaultValue={soldier.notes} className={input} /></Field>
        </ActionForm>
      </Expander>

      {!soldier.pending && <section className="space-y-2">
        <h2 className="text-lg font-semibold">גיוסים</h2>
        {!mine.length && <Empty>לא משובץ לאף גיוס.</Empty>}
        {callups.flatMap((c) => mine.filter((a) => a.callup_id === c.id).map((a) => (
          <Link key={c.id} href={`/callups/${c.id}`} className={`${card} block break-words hover:bg-card-hover transition-colors`}>
            <span className="block font-medium">{c.title}</span>
            <span className="block text-sm text-muted-foreground">{range(a.from_date, a.to_date)}</span>
          </Link>
        )))}
      </section>}

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">אילוצים</h2>
        <ConstraintList items={myConstraints} />
        <Expander title="אילוץ חדש"><ConstraintForm soldierId={id} /></Expander>
      </section>

      {!soldier.pending && <section className="space-y-2">
        <h2 className="text-lg font-semibold">טפסים</h2>
        {!forms.length && <Empty>עוד לא הוגדרו טפסים. מוסיפים אותם ב<Link href="/forms" className="underline text-foreground">עמוד הטפסים</Link>.</Empty>}
        <ul className="space-y-2">
          {forms.map((f) => <CheckRow key={f.id} action={setFilled.bind(null, f.id, id)} label={f.title} checked={f.filled.includes(id)} yes="מילא" no="לא מילא" />)}
        </ul>
      </section>}

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">מסמכים</h2>
        <DocumentList items={myDocuments} />
        <Expander title="העלאת מסמך"><UploadForm soldierId={id} /></Expander>
      </section>
    </>
  );
}
