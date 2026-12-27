'use client';

import { ChevronLeft, Search } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { FILTERS, talkOf, type Filter } from '@/lib/talk';
import TalkIcon from './TalkIcon';
import { heading, list, row } from './ui';

type Item = { id: string; full_name: string; notes: string; talked: boolean; waiting: '' | 'terms' | 'letter'; wants_release: boolean };

/** One search box and filter over side-by-side columns (one at a time on a phone). */
export default function SoldierList({ columns, initial }: {
  columns: { title: string; soldiers: Item[]; add: React.ReactNode }[]; initial: Filter;
}) {
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<Filter>(initial);
  const [tab, setTab] = useState(0);
  const everyone = columns.flatMap((c) => c.soldiers);
  const shown = columns.map((c) => c.soldiers.filter((s) => FILTERS[filter].test(s) && `${s.full_name} ${s.notes}`.includes(q.trim())));

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="חיפוש" aria-label="חיפוש שם או הערה"
          className="w-full min-h-12 rounded-xl bg-card pr-11 pl-4 text-base placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
      </div>

      <div role="group" aria-label="סינון" className="flex gap-2 overflow-x-auto -mx-4 px-4 py-1 [scrollbar-width:none]">
        {(Object.keys(FILTERS) as Filter[]).map((f) => (
          <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}
            className={`shrink-0 min-h-11 px-4 rounded-full text-sm font-medium transition-colors ${filter === f ? 'bg-foreground text-background' : 'bg-card hover:bg-card-hover'}`}>
            {FILTERS[f].label} {everyone.filter(FILTERS[f].test).length}
          </button>
        ))}
      </div>

      <div role="group" aria-label="רשימה" className="flex gap-1 p-1 rounded-xl bg-border md:hidden">
        {columns.map((c, i) => (
          <button key={c.title} type="button" aria-pressed={tab === i} onClick={() => setTab(i)}
            className={`flex-1 min-h-10 rounded-lg text-sm font-medium ${tab === i ? 'bg-card shadow-sm' : ''}`}>
            {c.title} {shown[i].length}
          </button>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2 items-start">
        {columns.map((c, i) => (
          <section key={c.title} className={`space-y-3 min-w-0 ${tab === i ? '' : 'hidden md:block'}`}>
            <h2 className={`${heading} hidden md:block`}>{c.title} <span className="text-muted-foreground font-normal">{shown[i].length}</span></h2>
            {shown[i].length > 0 ? (
              <ul className={list}>
                {shown[i].map((s) => (
                  <li key={s.id}>
                    <Link href={`/soldiers/${s.id}`} className={`${row} hover:bg-card-hover transition-colors`}>
                      <TalkIcon talk={talkOf(s)} />
                      <span className="min-w-0 flex-1">
                        <span className="block font-medium break-words">
                          {s.full_name}
                          {s.wants_release && <span className="inline-block ms-2 rounded-full bg-orange/12 text-orange text-xs px-2 py-0.5">בקשת שחרור</span>}
                        </span>
                        {s.notes && <span className="block text-sm text-muted-foreground truncate">{s.notes}</span>}
                      </span>
                      <ChevronLeft className="w-4 h-4 shrink-0 text-control" />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : <p className="text-muted-foreground px-4">{c.soldiers.length ? 'אין כאן אף אחד שמתאים.' : 'הרשימה ריקה.'}</p>}
            {c.add}
          </section>
        ))}
      </div>
    </div>
  );
}
