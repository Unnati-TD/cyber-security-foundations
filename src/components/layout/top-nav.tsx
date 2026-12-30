'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Award, BookOpen, Compass, LayoutDashboard, Zap } from 'lucide-react';
import { BrandLogo } from '@/components/layout/brand-logo';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { useProgressStore } from '@/store/progress-store';
import { useHydrated } from '@/hooks/use-hydrated';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { href: '/', label: 'Labs', icon: Compass },
  { href: '/assessment', label: 'Assessment', icon: Award },
  { href: '/dashboard', label: 'Progress', icon: LayoutDashboard },
  { href: '/docs', label: 'Docs', icon: BookOpen },
];

export function TopNav() {
  const pathname = usePathname();
  const hydrated = useHydrated();
  const totalXp = useProgressStore((s) => s.totalXp);

  return (
    <header className="sticky top-0 z-40 border-b-2 border-slate-200 bg-white/95 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-950/95">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link href="/" className="shrink-0 focus-visible:rounded-xl">
          <BrandLogo />
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-1.5 md:flex">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  'inline-flex items-center gap-2 rounded-xl border-2 px-3.5 py-1.5 font-display text-sm font-extrabold transition-colors',
                  active
                    ? 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
                    : 'border-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                )}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-full border-2 border-amber-200 bg-amber-50 px-3 py-1.5 font-display text-xs font-extrabold text-amber-800 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
            title="Total earned XP"
          >
            <Zap className="h-3.5 w-3.5 fill-amber-500 text-amber-500" aria-hidden="true" />
            <span data-testid="nav-xp">{hydrated ? totalXp : 0} XP</span>
          </Link>
          <ThemeToggle />
        </div>
      </div>

      {/* Compact mobile nav bar */}
      <nav
        aria-label="Mobile navigation"
        className="flex items-center justify-around border-t border-slate-200 bg-white px-2 py-1.5 md:hidden dark:border-slate-800 dark:bg-slate-950"
      >
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-1 rounded-xl px-2.5 py-1.5 font-display text-xs font-extrabold',
                active
                  ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                  : 'text-slate-600 dark:text-slate-300'
              )}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              {label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
