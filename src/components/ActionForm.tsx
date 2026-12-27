'use client';

import { useState, useTransition } from 'react';
import type { Result } from '@/app/actions';
import { primary } from './ui';

/** Form that shows the action's error or message, and keeps what was typed on error. */
export default function ActionForm({ action, submit, reset = false, className = 'space-y-3', children }: {
  action: (fd: FormData) => Promise<Result>;
  submit: string;
  reset?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const [pending, start] = useTransition();
  const [result, setResult] = useState<Result>({});

  return (
    <form
      className={className}
      onSubmit={(e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const data = new FormData(form);
        start(async () => {
          const r = await action(data);
          setResult(r ?? {});
          if (reset && !r?.error) form.reset();
        });
      }}
    >
      {children}
      <button disabled={pending} className={`${primary} w-full`}>{pending ? 'רגע...' : submit}</button>
      <p role="status" className={`text-sm empty:hidden ${result.error ? 'text-accent-red' : 'text-accent-green'}`}>
        {result.error ?? result.message}
      </p>
    </form>
  );
}
