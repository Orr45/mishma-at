import { Plus } from 'lucide-react';
import Link from 'next/link';
import { addConstraint, deleteConstraint, deleteDocument, saveCallup } from '@/app/actions';
import type { Callup, Constraint, Doc } from '@/lib/data';
import { fmt, WEEKDAYS, when } from '@/lib/dates';
import ActionForm from './ActionForm';
import DeleteButton from './DeleteButton';
import { input, list, row } from './ui';

export function Expander({ title, open, children }: { title: string; open?: boolean; children: React.ReactNode }) {
  return (
    <details open={open} className="bg-card rounded-2xl group">
      <summary className="flex items-center gap-2 min-h-14 px-4 rounded-2xl font-medium text-link cursor-pointer list-none [&::-webkit-details-marker]:hidden">
        <Plus className="w-5 h-5 transition-transform group-open:rotate-45" />{title}
      </summary>
      <div className="px-4 pb-4">{children}</div>
    </details>
  );
}

export const Empty = ({ children }: { children: React.ReactNode }) => <p className="text-muted-foreground px-4">{children}</p>;

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block min-w-0 flex-1 text-sm space-y-1.5"><span className="block text-muted-foreground">{label}</span>{children}</label>;
}

export function DateRange({ start, end, endRequired = true }: { start?: string; end?: string; endRequired?: boolean }) {
  return (
    <div className="flex gap-3">
      <Field label="מתאריך"><input type="date" name="start_date" required defaultValue={start} className={input} /></Field>
      <Field label={endRequired ? 'עד תאריך' : 'עד תאריך (לא חובה)'}><input type="date" name="end_date" required={endRequired} defaultValue={end} className={input} /></Field>
    </div>
  );
}

export function CallupForm({ callup }: { callup?: Callup }) {
  return (
    <ActionForm action={saveCallup} submit={callup ? 'שמירה' : 'יצירת גיוס'}>
      {callup && <input type="hidden" name="id" value={callup.id} />}
      <Field label="שם"><input name="title" required defaultValue={callup?.title} placeholder="למשל: תעסוקה, אימון" className={input} /></Field>
      <DateRange start={callup?.start_date} end={callup?.end_date} />
      <Field label="הערות"><textarea name="notes" rows={3} defaultValue={callup?.notes} className={input} /></Field>
    </ActionForm>
  );
}

export function ConstraintForm({ soldierId, soldiers }: { soldierId?: string; soldiers?: { id: string; full_name: string }[] }) {
  return (
    <ActionForm action={addConstraint} submit="הוספת אילוץ" reset>
      {soldiers ? (
        <Field label="חייל">
          <select name="soldier_id" required defaultValue="" className={input}>
            <option value="" disabled>בחירה מהרשימה</option>
            {soldiers.map((s) => <option key={s.id} value={s.id}>{s.full_name}</option>)}
          </select>
        </Field>
      ) : <input type="hidden" name="soldier_id" value={soldierId} />}
      <DateRange endRequired={false} />
      <Field label="חוזר כל שבוע?">
        <select name="weekday" defaultValue="" className={input}>
          <option value="">לא, כל הימים בין התאריכים</option>
          {WEEKDAYS.map((d, i) => <option key={d} value={i}>כל יום {d}</option>)}
        </select>
      </Field>
      <Field label="סיבה"><input name="reason" placeholder="למשל: מבחן, חתונה, טיסה" className={input} /></Field>
    </ActionForm>
  );
}

export function ConstraintList({ items, showName }: { items: Constraint[]; showName?: boolean }) {
  return (
    <ul className={list}>
      {items.map((c) => (
        <li key={c.id} className={`${row} pe-2`}>
          <div className="min-w-0 flex-1 break-words">
            {showName && <Link href={`/soldiers/${c.soldier_id}`} className="font-medium hover:text-link">{c.full_name}</Link>}
            <p className={showName ? 'text-sm text-muted-foreground' : 'font-medium'}>{when(c)}</p>
            {c.reason && <p className="text-sm text-muted-foreground">{c.reason}</p>}
          </div>
          <DeleteButton action={deleteConstraint} id={c.id} label={`מחיקת אילוץ של ${c.full_name}`} />
        </li>
      ))}
    </ul>
  );
}

export function DocumentList({ items, showName }: { items: Doc[]; showName?: boolean }) {
  return (
    <ul className={list}>
      {items.map((d) => (
        <li key={d.id} className={`${row} pe-2`}>
          <a href={`/api/documents/${d.id}`} target="_blank" rel="noreferrer" className="min-w-0 flex-1 break-words hover:text-link">
            <span className="block font-medium">{d.name}</span>
            <span className="block text-sm text-muted-foreground">
              {showName && `${d.full_name ?? 'מסמך כללי'} · `}{fmt(d.created)}
            </span>
          </a>
          <DeleteButton action={deleteDocument} id={d.id} label={`מחיקת ${d.name}`} />
        </li>
      ))}
    </ul>
  );
}
