'use client';

import { ChevronLeft, Search } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { card, input } from './ui';

type Item = { id: string; full_name: string; notes: string };

/** One search box over side-by-side columns (stacked on a phone). */
export default function SoldierList({ columns }: { columns: { title: string; soldiers: Item[]; add: React.ReactNode }[] }) {
  const [q, setQ] = useState('');
  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="חיפוש שם" aria-label="חיפוש שם" className={`${input} pr-11!`} />
      </div>
      <nav className="flex gap-2 md:hidden">
        {columns.map((c, i) => (
          <a key={c.title} href={`#list-${i}`} className="flex-1 rounded-xl bg-card border border-border px-3 py-2.5 text-center text-sm font-medium">
            {c.title} {c.soldiers.length}
          </a>
        ))}
      </nav>
      <div className="grid gap-8 md:grid-cols-2 md:gap-4 items-start">
        {columns.map((c, i) => {
          const shown = c.soldiers.filter((s) => `${s.full_name} ${s.notes}`.includes(q.trim()));
          return (
            <section key={c.title} id={`list-${i}`} className="space-y-3 min-w-0 scroll-mt-20">
              <h2 className="text-xl font-semibold">{c.title} <span className="text-muted-foreground font-normal">{c.soldiers.length}</span></h2>
              {c.add}
              <ul className="space-y-2">
                {shown.map((s) => (
                  <li key={s.id}>
                    <Link href={`/soldiers/${s.id}`} className={`${card} flex items-center gap-3 hover:bg-card-hover transition-colors`}>
                      <span className="min-w-0 flex-1">
                        <span className="block font-medium break-words">{s.full_name}</span>
                        {s.notes && <span className="block text-sm text-muted-foreground truncate">{s.notes}</span>}
                      </span>
                      <ChevronLeft className="w-5 h-5 shrink-0 text-muted-foreground" />
                    </Link>
                  </li>
                ))}
              </ul>
              {!shown.length && <p className="text-muted-foreground">{c.soldiers.length ? 'אין כאן שם כזה.' : 'הרשימה ריקה.'}</p>}
            </section>
          );
        })}
      </div>
    </div>
  );
}
