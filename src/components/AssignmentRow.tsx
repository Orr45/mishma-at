'use client';

import { useOptimistic, useState, useTransition } from 'react';
import { setAssigned, setAssignmentDates } from '@/app/actions';

export default function AssignmentRow({ callupId, soldierId, name, start, end, from, to, conflicts }: {
  callupId: string; soldierId: string; name: string; start: string; end: string;
  from: string | null; to: string | null; conflicts: string[];
}) {
  const [pending, run] = useTransition();
  const [on, setOn] = useOptimistic(from !== null);
  const [error, setError] = useState('');
  const field = 'min-w-0 flex-1 rounded-lg bg-background border border-border px-2 py-2 text-base text-foreground focus:outline-none focus:ring-2 focus:ring-primary';

  function saveDates(form: HTMLFormElement) {
    const f = String(new FormData(form).get('from'));
    const t = String(new FormData(form).get('to'));
    if (f === from && t === to) return setError('');
    run(async () => setError((await setAssignmentDates(callupId, soldierId, f, t)).error ?? ''));
  }

  return (
    <li className="bg-card border border-border rounded-2xl px-4 py-2">
      <label className="flex items-center gap-3 min-h-11 cursor-pointer">
        <input type="checkbox" checked={on} disabled={pending} className="w-5 h-5 accent-primary"
          onChange={(e) => {
            const next = e.target.checked;
            setError('');
            run(async () => { setOn(next); await setAssigned(callupId, soldierId, next); });
          }} />
        <span className={`font-medium break-words min-w-0 ${on ? '' : 'text-muted-foreground'}`}>{name}</span>
      </label>
      {on && from && to && (
        <form key={`${from}${to}`} onBlur={(e) => saveDates(e.currentTarget)} onSubmit={(e) => { e.preventDefault(); saveDates(e.currentTarget); }}
          className="flex items-center gap-2 pb-2 text-sm text-muted-foreground">
          <input type="date" name="from" aria-label={`${name}, מתאריך`} defaultValue={from} min={start} max={end} className={field} />
          עד
          <input type="date" name="to" aria-label={`${name}, עד תאריך`} defaultValue={to} min={start} max={end} className={field} />
          <button hidden />
        </form>
      )}
      {error && <p role="alert" className="text-sm text-accent-red pb-2">{error}</p>}
      {conflicts.map((c, i) => (
        <p key={i} className={`text-sm pb-2 ${on ? 'text-accent-orange' : 'text-muted-foreground'}`}>אילוץ: {c}</p>
      ))}
    </li>
  );
}
