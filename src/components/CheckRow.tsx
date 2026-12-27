'use client';

import { useOptimistic, useTransition } from 'react';
import type { Result } from '@/app/actions';

/** One tappable row with a checkbox. `action` is a server action already bound to its ids. */
export default function CheckRow({ action, label, checked, yes, no }: {
  action: (checked: boolean) => Promise<Result>; label: string; checked: boolean; yes: string; no: string;
}) {
  const [pending, run] = useTransition();
  const [on, setOn] = useOptimistic(checked);
  return (
    <li>
      <label className="flex items-center gap-3 min-h-14 px-4 py-2 bg-card border border-border rounded-2xl cursor-pointer hover:bg-card-hover transition-colors">
        <input type="checkbox" checked={on} disabled={pending} className="w-5 h-5 shrink-0 accent-primary"
          onChange={(e) => {
            const next = e.target.checked;
            run(async () => { setOn(next); await action(next); });
          }} />
        <span className="font-medium min-w-0 flex-1 break-words">{label}</span>
        <span className={`shrink-0 text-sm font-medium ${on ? 'text-accent-green' : 'text-accent-red'}`}>{on ? yes : no}</span>
      </label>
    </li>
  );
}
