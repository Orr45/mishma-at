import { MessageCircle } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { assignAll, deleteCallup } from '@/app/actions';
import ActionForm from '@/components/ActionForm';
import AssignmentRow from '@/components/AssignmentRow';
import DeleteButton from '@/components/DeleteButton';
import { CallupForm, Empty, Expander } from '@/components/sections';
import { heading, list } from '@/components/ui';
import { getAssignments, getCallup, getConstraints, getActiveSoldiers } from '@/lib/data';
import { blocks, days, fmt, range, weekday, when } from '@/lib/dates';

export default async function CallupPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const callup = await getCallup(id);
  if (!callup) notFound();
  const [soldiers, allAssignments, allConstraints] = await Promise.all([getActiveSoldiers(), getAssignments(), getConstraints()]);

  const { start_date: start, end_date: end } = callup;
  const assigned = new Map(allAssignments.filter((a) => a.callup_id === id).map((a) => [a.soldier_id, a]));
  const constraints = allConstraints.filter((c) => days(start, end).some((d) => blocks(c, d)));

  const perDay = days(start, end).map((day) => ({
    day,
    count: [...assigned.values()].filter((a) =>
      a.from_date <= day && day <= a.to_date &&
      !constraints.some((c) => c.soldier_id === a.soldier_id && blocks(c, day))).length,
  }));

  const coming = soldiers.filter((s) => assigned.has(s.id));
  const report = [
    `*${callup.title}*`, range(start, end), '', `מגיעים (${coming.length}):`,
    ...coming.map((s, i) => {
      const a = assigned.get(s.id)!;
      const partial = a.from_date !== start || a.to_date !== end;
      return `${i + 1}. ${s.full_name}${partial ? ` (${range(a.from_date, a.to_date)})` : ''}`;
    }),
  ].join('\n');

  return (
    <>
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1 break-words">
          <h1 className="text-[2rem] leading-tight font-bold tracking-tight">{callup.title}</h1>
          <p className="text-muted-foreground">{range(start, end)}</p>
        </div>
        <DeleteButton action={deleteCallup} id={id} label="מחיקת הגיוס" />
      </div>
      {callup.notes && <p className="whitespace-pre-line break-words">{callup.notes}</p>}

      <section className="space-y-2">
        <h2 className={heading}>כמה יש בכל יום <span className="block text-sm font-normal tracking-normal text-muted-foreground">בלי מי שיש לו אילוץ באותו יום</span></h2>
        <ol className="flex gap-2 overflow-x-auto pb-2">
          {perDay.map(({ day, count }) => (
            <li key={day} className="shrink-0 w-16 rounded-2xl bg-card py-2.5 text-center">
              <span className="block text-xs text-muted-foreground">{weekday(day)}׳ {fmt(day).split('.').slice(0, 2).join('.')}</span>
              <span className={`block text-xl font-bold ${count ? '' : 'text-red'}`}>{count}</span>
            </li>
          ))}
        </ol>
      </section>

      <Expander title="עריכת הגיוס"><CallupForm key={`${start}${end}`} callup={callup} /></Expander>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className={heading}>מי מגיע: {assigned.size} מתוך {soldiers.length}</h2>
          {coming.length > 0 && (
            <a href={`https://wa.me/?text=${encodeURIComponent(report)}`} target="_blank" rel="noreferrer"
              className="flex items-center gap-2 min-h-11 px-3 rounded-full text-sm font-medium text-link hover:bg-card">
              <MessageCircle className="w-5 h-5" />שליחה בוואטסאפ
            </a>
          )}
        </div>
        {!soldiers.length && <Empty>קודם צריך להוסיף שמות ב<Link href="/soldiers" className="text-link">עמוד החיילים</Link>.</Empty>}
        {soldiers.length > assigned.size && !assigned.size && (
          <ActionForm action={assignAll} submit="לסמן את כולם"><input type="hidden" name="id" value={id} /></ActionForm>
        )}
        <ul className={list}>
          {soldiers.map((s) => {
            const a = assigned.get(s.id);
            return (
              <AssignmentRow key={s.id} callupId={id} soldierId={s.id} name={s.full_name} start={start} end={end}
                from={a?.from_date ?? null} to={a?.to_date ?? null}
                conflicts={constraints
                  .filter((c) => c.soldier_id === s.id && (!a || days(a.from_date, a.to_date).some((d) => blocks(c, d))))
                  .map((c) => when(c) + (c.reason ? `, ${c.reason}` : ''))} />
            );
          })}
        </ul>
      </section>
    </>
  );
}
