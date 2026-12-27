import { ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import { setTalk } from '@/app/actions';
import CheckRow from '@/components/CheckRow';
import TalkIcon from '@/components/TalkIcon';
import { heading, list, row, title } from '@/components/ui';
import { getSoldiers, type Soldier } from '@/lib/data';
import { TALK, talkOf } from '@/lib/talk';

async function toggle(id: string, on: boolean) {
  'use server';
  return setTalk(id, on ? 'done' : 'none');
}

function Section({ name, items, children }: { name: string; items: Soldier[]; children: (s: Soldier) => React.ReactNode }) {
  if (!items.length) return null;
  return (
    <section className="space-y-3">
      <h2 className={heading}>{name} <span className="text-muted-foreground font-normal">{items.length}</span></h2>
      <ul className={list}>{items.map(children)}</ul>
    </section>
  );
}

const nameOf = (s: Soldier) => s.full_name + (s.pending ? ' (סיפוח)' : '');

export default async function TalksPage() {
  const soldiers = await getSoldiers();
  const check = (s: Soldier) => <CheckRow key={s.id} action={toggle.bind(null, s.id)} label={nameOf(s)} checked={s.talked} yes="דיברתי" no="לסמן שדיברתי" />;
  const left = soldiers.filter((s) => !s.talked);
  return (
    <>
      <h1 className={title}>שיחות</h1>
      {soldiers.length > 0 && !left.length && <p className="text-green">דיברת עם כולם.</p>}
      <Section name="עוד לא דיברתי" items={left}>{check}</Section>
      <Section name="מחכים לתשובה" items={soldiers.filter((s) => s.waiting)}>
        {(s) => (
          <li key={s.id}>
            <Link href={`/soldiers/${s.id}`} className={`${row} hover:bg-card-hover transition-colors`}>
              <TalkIcon talk={talkOf(s)} />
              <span className="min-w-0 flex-1 break-words">{nameOf(s)}</span>
              <span className="shrink-0 text-sm text-orange">{TALK[talkOf(s)]}</span>
              <ChevronLeft className="w-4 h-4 shrink-0 text-control" />
            </Link>
          </li>
        )}
      </Section>
      <Section name="דיברתי" items={soldiers.filter((s) => s.talked && !s.waiting)}>{check}</Section>
    </>
  );
}
