'use client';

import { Moon, Sun } from 'lucide-react';
import { useProgressStore } from '@/store/progress-store';
import { useHydrated } from '@/hooks/use-hydrated';
import { cn } from '@/lib/utils';

export function ThemeToggle({ className }: { className?: string }) {
  const hydrated = useHydrated();
  const theme = useProgressStore((s) => s.theme);
  const setTheme = useProgressStore((s) => s.setTheme);

  const isDark = hydrated && theme === 'dark';

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={cn(
        'btn-tactile flex h-10 w-10 items-center justify-center rounded-xl border-2 border-slate-200 border-b-4 bg-white text-slate-700 hover:bg-slate-50 active:border-b-2 dark:border-slate-700 dark:bg-slate-800 dark:text-amber-300 dark:hover:bg-slate-700 cursor-pointer',
        className
      )}
    >
      {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}
