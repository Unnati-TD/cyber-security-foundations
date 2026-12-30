'use client';

import { cn } from '@/lib/utils';

interface ProgressProps {
  value: number;
  max?: number;
  className?: string;
  barClassName?: string;
  label?: string;
}

export function Progress({
  value,
  max = 100,
  className,
  barClassName,
  label = 'Progress',
}: ProgressProps) {
  const pct = max > 0 ? Math.min(100, Math.max(0, Math.round((value / max) * 100))) : 0;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn(
        'h-3.5 w-full overflow-hidden rounded-full border-2 border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800',
        className
      )}
    >
      <div
        className={cn(
          'h-full rounded-full bg-emerald-500 transition-[width] duration-300 ease-out',
          barClassName
        )}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
