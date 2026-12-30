import { ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

export function BrandLogo({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <span className="flex h-10 w-10 items-center justify-center rounded-2xl border-2 border-blue-700 border-b-4 bg-blue-600 text-white">
        <ShieldCheck className="h-5 w-5" aria-hidden="true" />
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
            Cyber Foundations
          </span>
          <span className="text-[11px] font-bold tracking-wide text-blue-600 uppercase dark:text-blue-400">
            Lab
          </span>
        </span>
      )}
    </span>
  );
}
