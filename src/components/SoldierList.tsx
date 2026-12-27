'use client';

import { ChevronLeft, Search } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { card, input } from './ui';

export default function SoldierList({ soldiers }: { soldiers: { id: string; full_name: string; notes: string }[] }) {
  const [q, setQ] = useState('');
  const shown = soldiers.filter((s) => `${s.full_name} ${s.notes}`.includes(q.trim()));
  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="חיפוש שם" aria-label="חיפוש שם" className={`${input} pr-11!`} />
      </div>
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
      {!shown.length && <p className="text-muted-foreground">אין שם כזה ברשימה.</p>}
    </div>
  );
}
