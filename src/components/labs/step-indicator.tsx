'use client';

import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StepIndicatorProps {
  totalSteps: number;
  currentStep: number;
  completedSteps?: number[];
  onSelectStep?: (index: number) => void;
  labels?: string[];
}

export function StepIndicator({
  totalSteps,
  currentStep,
  completedSteps = [],
  onSelectStep,
  labels,
}: StepIndicatorProps) {
  return (
    <div className="flex flex-wrap items-center gap-2" role="list" aria-label="Lab steps">
      {Array.from({ length: totalSteps }).map((_, index) => {
        const isCurrent = index === currentStep;
        const isDone = completedSteps.includes(index);
        const label = labels?.[index] ?? `Step ${index + 1}`;
        return (
          <button
            key={index}
            type="button"
            role="listitem"
            onClick={() => onSelectStep?.(index)}
            title={label}
            aria-label={label}
            aria-current={isCurrent ? 'step' : undefined}
            className={cn(
              'flex h-8 min-w-8 items-center justify-center rounded-xl border-2 px-2 font-display text-xs font-extrabold transition-all cursor-pointer',
              isCurrent
                ? 'border-blue-600 bg-blue-600 text-white shadow-xs'
                : isDone
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-blue-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
            )}
          >
            {isDone && !isCurrent ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : index + 1}
          </button>
        );
      })}
    </div>
  );
}
