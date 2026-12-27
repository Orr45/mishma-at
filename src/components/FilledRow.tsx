'use client';

import { useOptimistic, useTransition } from 'react';
import { setFilled } from '@/app/actions';

export default function FilledRow({ formId, soldierId, label, filled }: {
  formId: string; soldierId: string; label: string; filled: boolean;
}) {
  const [pending, run] = useTransition();
  const [on, setOn] = useOptimistic(filled);
  return (
    <li>
      <label className="flex items-center gap-3 min-h-14 px-4 py-2 bg-card border border-border rounded-2xl cursor-pointer hover:bg-card-hover transition-colors">
        <input type="checkbox" checked={on} disabled={pending} className="w-5 h-5 shrink-0 accent-primary"
          onChange={(e) => {
            const next = e.target.checked;
            run(async () => { setOn(next); await setFilled(formId, soldierId, next); });
          }} />
        <span className="font-medium min-w-0 flex-1 break-words">{label}</span>
        <span className={`shrink-0 text-sm font-medium ${on ? 'text-accent-green' : 'text-accent-red'}`}>{on ? 'מילא' : 'לא מילא'}</span>
      </label>
    </li>
  );
}
