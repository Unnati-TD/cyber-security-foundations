'use client';

import { Monitor } from 'lucide-react';
import { cn } from '@/lib/utils';

interface VirtualDesktopProps {
  title: string;
  headerRight?: React.ReactNode;
  statusBar?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export function VirtualDesktop({
  title,
  headerRight,
  statusBar,
  children,
  className,
}: VirtualDesktopProps) {
  return (
    <div
      className={cn(
        'card-chunky overflow-hidden p-0 border-slate-300 dark:border-slate-700',
        className
      )}
    >
      {/* Window Title Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-slate-200 bg-slate-100 px-4 py-2.5 dark:border-slate-700 dark:bg-slate-800">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-red-400" aria-hidden="true" />
          <span className="h-3 w-3 rounded-full bg-amber-400" aria-hidden="true" />
          <span className="h-3 w-3 rounded-full bg-emerald-400" aria-hidden="true" />
          <span className="ml-2 inline-flex items-center gap-1.5 font-display text-xs font-extrabold text-slate-700 dark:text-slate-200">
            <Monitor className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            {title}
          </span>
        </div>
        {headerRight && <div className="flex flex-wrap items-center gap-2">{headerRight}</div>}
      </div>

      {/* Desktop Surface */}
      <div className="bg-slate-50/90 p-4 dark:bg-slate-900/80">{children}</div>

      {/* Optional Status Bar */}
      {statusBar && (
        <div className="border-t-2 border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
          {statusBar}
        </div>
      )}
    </div>
  );
}
