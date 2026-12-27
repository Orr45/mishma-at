import Link from 'next/link';
import { notFound } from 'next/navigation';
import { deleteSoldier, setFilled, setPending, setWantsRelease, updateSoldier } from '@/app/actions';
import ActionForm from '@/components/ActionForm';
import DeleteButton from '@/components/DeleteButton';
import { ConstraintForm, ConstraintList, DocumentList, Empty, Expander, Field } from '@/components/sections';
import TalkPicker from '@/components/TalkPicker';
import { card, heading, input, list, row, title } from '@/components/ui';
import CheckRow from '@/components/CheckRow';
import UploadForm from '@/components/UploadForm';
import { getAssignments, getCallups, getConstraints, getDocuments, getForms, getSoldier } from '@/lib/data';
import { range } from '@/lib/dates';
import { talkOf } from '@/lib/talk';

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
        <h1 className={`${title} min-w-0 flex-1 break-words`}>{soldier.full_name}</h1>
        <DeleteButton action={deleteSoldier} id={id} label="מחיקת החייל" />
      </div>
      {soldier.notes && <p className={`${card} whitespace-pre-line break-words`}>{soldier.notes}</p>}
      <section className="space-y-2">
        <TalkPicker soldierId={id} talk={talkOf(soldier)} />
        <ul className={list}><CheckRow action={setWantsRelease.bind(null, id)} label="בקשה להשתחרר מהמילואים" checked={soldier.wants_release} yes="כן" no="לא" /></ul>
      </section>
      {soldier.pending && (
        <div className={`${card} space-y-3`}>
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
        <h2 className={heading}>גיוסים</h2>
        {!mine.length && <Empty>לא משובץ לאף גיוס.</Empty>}
        {callups.flatMap((c) => mine.filter((a) => a.callup_id === c.id).map((a) => (
          <Link key={c.id} href={`/callups/${c.id}`} className={`${row} bg-card rounded-2xl hover:bg-card-hover transition-colors`}>
            <span className="min-w-0 flex-1 break-words font-medium">{c.title}</span>
            <span className="shrink-0 text-sm text-muted-foreground">{range(a.from_date, a.to_date)}</span>
          </Link>
        )))}
      </section>}

      <section className="space-y-2">
        <h2 className={heading}>אילוצים</h2>
        {myConstraints.length > 0 && <ConstraintList items={myConstraints} />}
        <Expander title="אילוץ חדש"><ConstraintForm soldierId={id} /></Expander>
      </section>

      {!soldier.pending && <section className="space-y-2">
        <h2 className={heading}>טפסים</h2>
        {!forms.length && <Empty>עוד לא הוגדרו טפסים. מוסיפים אותם ב<Link href="/forms" className="text-link">עמוד הטפסים</Link>.</Empty>}
        <ul className={forms.length ? list : undefined}>
          {forms.map((f) => <CheckRow key={f.id} action={setFilled.bind(null, f.id, id)} label={f.title} checked={f.filled.includes(id)} yes="מילא" no="לא מילא" />)}
        </ul>
      </section>}

      <section className="space-y-2">
        <h2 className={heading}>מסמכים</h2>
        {myDocuments.length > 0 && <DocumentList items={myDocuments} />}
        <Expander title="העלאת מסמך"><UploadForm soldierId={id} /></Expander>
      </section>
    </>
  );
}
