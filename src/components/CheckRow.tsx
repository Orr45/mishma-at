'use client';

import { useOptimistic, useTransition } from 'react';
import type { Result } from '@/app/actions';
import { row } from './ui';

/** One tappable row with a checkmark, inside a `list`. `action` is a server action already bound to its ids. */
export default function CheckRow({ action, label, checked, yes, no }: {
  action: (checked: boolean) => Promise<Result>; label: string; checked: boolean; yes: string; no: string;
}) {
  const [pending, run] = useTransition();
  const [on, setOn] = useOptimistic(checked);
  return (
    <li>
      <label className={`${row} cursor-pointer hover:bg-card-hover transition-colors`}>
        <input type="checkbox" checked={on} disabled={pending} className="check"
          onChange={(e) => {
            const next = e.target.checked;
            run(async () => { setOn(next); await action(next); });
          }} />
        <span className="min-w-0 flex-1 break-words">{label}</span>
        <span className={`shrink-0 text-sm ${on ? 'text-green' : 'text-muted-foreground'}`}>{on ? yes : no}</span>
      </label>
    </li>
  );
}
