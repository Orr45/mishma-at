'use client';

import { useOptimistic, useTransition } from 'react';
import { setTalk } from '@/app/actions';
import { TALK, type Talk } from '@/lib/talk';
import TalkIcon from './TalkIcon';

export default function TalkPicker({ soldierId, talk }: { soldierId: string; talk: Talk }) {
  const [pending, run] = useTransition();
  const [value, setValue] = useOptimistic(talk);
  return (
    <fieldset disabled={pending} className="grid grid-cols-2 gap-2">
      <legend className="sr-only">מצב השיחה</legend>
      {(Object.keys(TALK) as Talk[]).map((t) => (
        <label key={t} className={`flex items-center gap-2 min-h-14 px-3 rounded-2xl bg-card cursor-pointer ring-2 has-focus-visible:outline-2 outline-offset-4 outline-link ${value === t ? 'ring-primary' : 'ring-transparent hover:bg-card-hover'}`}>
          <input type="radio" name="talk" value={t} checked={value === t} className="sr-only"
            onChange={() => run(async () => { setValue(t); await setTalk(soldierId, t); })} />
          <TalkIcon talk={t} />
          <span className="min-w-0 text-sm font-medium">{TALK[t]}</span>
        </label>
      ))}
    </fieldset>
  );
}
