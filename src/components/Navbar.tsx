'use client';

import { CalendarX2, ClipboardCheck, FileText, House, LogOut, Shield, SunMoon, Users } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { logout } from '@/app/actions';

const items = [
  { href: '/', label: 'סקירה', icon: House },
  { href: '/soldiers', label: 'חיילים', icon: Users },
  { href: '/constraints', label: 'אילוצים', icon: CalendarX2 },
  { href: '/forms', label: 'טפסים', icon: ClipboardCheck },
  { href: '/documents', label: 'מסמכים', icon: FileText },
];

function toggleTheme() {
  const root = document.documentElement;
  const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
  root.setAttribute('data-theme', next);
  localStorage.setItem('look', next);
}

export default function Navbar() {
  const pathname = usePathname();
  const active = (href: string) =>
    href === '/' ? pathname === '/' || pathname.startsWith('/callups') : pathname.startsWith(href);
  const icon = 'min-h-11 min-w-11 flex items-center justify-center rounded-full text-muted-foreground hover:bg-border hover:text-foreground transition-colors';

  return (
    <>
      <header className="sticky top-0 z-40 bg-bar backdrop-blur-xl backdrop-saturate-150 border-b border-border">
        <div className="flex items-center gap-1 px-4 py-2 max-w-4xl mx-auto">
          <Link href="/" className="flex items-center gap-2 me-auto">
            <Shield className="w-6 h-6 text-link" />
            <span className="text-lg font-semibold">משמעת</span>
          </Link>
          <nav className="hidden lg:flex gap-1">
            {items.map(({ href, label, icon: Icon }) => (
              <Link key={href} href={href} aria-current={active(href) ? 'page' : undefined}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  active(href) ? 'bg-foreground text-background' : 'text-muted-foreground hover:bg-border'}`}>
                <Icon className="w-4 h-4" />{label}
              </Link>
            ))}
          </nav>
          <button onClick={toggleTheme} className={icon} aria-label="מצב כהה או בהיר"><SunMoon className="w-5 h-5" /></button>
          <form action={logout}><button className={icon} aria-label="יציאה"><LogOut className="w-5 h-5" /></button></form>
        </div>
      </header>
      <nav className="fixed bottom-0 inset-x-0 z-40 bg-bar backdrop-blur-xl backdrop-saturate-150 border-t border-border lg:hidden pb-[env(safe-area-inset-bottom)]">
        <div className="grid grid-cols-5">
          {items.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} aria-current={active(href) ? 'page' : undefined}
              className={`flex flex-col items-center gap-1 py-2.5 ${active(href) ? 'text-link' : 'text-muted-foreground'}`}>
              <Icon className="w-5 h-5" /><span className="text-xs">{label}</span>
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}
