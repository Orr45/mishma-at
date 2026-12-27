'use client';

import { Trash2 } from 'lucide-react';
import { useState, useTransition } from 'react';
import type { Result } from '@/app/actions';

/** First tap arms the button, second tap deletes. */
export default function DeleteButton({ action, id, label }: {
  action: (fd: FormData) => Promise<Result>;
  id: string;
  label: string;
}) {
  const [armed, setArmed] = useState(false);
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      aria-label={armed ? `אישור: ${label}` : label}
      onBlur={() => setArmed(false)}
      onClick={() => {
        if (!armed) return setArmed(true);
        const fd = new FormData();
        fd.set('id', id);
        start(async () => { await action(fd); });
      }}
      className={`shrink-0 min-h-11 min-w-11 flex items-center justify-center rounded-xl px-3 text-sm transition-colors disabled:opacity-50 ${
        armed ? 'bg-accent-red text-white' : 'text-muted-foreground hover:text-accent-red hover:bg-accent-red/10'
      }`}
    >
      {armed ? 'למחוק?' : <Trash2 className="w-4 h-4" />}
    </button>
  );
}
