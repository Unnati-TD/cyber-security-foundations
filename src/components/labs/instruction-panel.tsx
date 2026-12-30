'use client';

import { useState } from 'react';
import { Check, CheckCircle2, Clock, Copy, Target } from 'lucide-react';
import type { GradingResult, LabConfig } from '@/types/lab';
import { StepIndicator } from '@/components/labs/step-indicator';
import { HintSystem } from '@/components/labs/hint-system';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface InstructionPanelProps {
  lab: LabConfig;
  currentStepIndex: number;
  onSelectStep: (index: number) => void;
  gradingResult: GradingResult | null;
  onHintUsed: () => void;
  onShowMeHow?: () => void;
}

export function InstructionPanel({
  lab,
  currentStepIndex,
  onSelectStep,
  gradingResult,
  onHintUsed,
  onShowMeHow,
}: InstructionPanelProps) {
  const [copiedCmd, setCopiedCmd] = useState(false);
  const step = lab.steps[currentStepIndex] ?? lab.steps[0];

  const handleCopy = async (command: string) => {
    try {
      await navigator.clipboard.writeText(command);
      setCopiedCmd(true);
      setTimeout(() => setCopiedCmd(false), 1600);
    } catch {
      setCopiedCmd(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Lab Overview Card */}
      <div className="card-chunky p-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="default">Lab {lab.number}</Badge>
          <Badge variant="neutral">{lab.topic}</Badge>
          <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 dark:text-slate-400">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            {lab.estimatedMinutes} min
          </span>
        </div>
        <p className="mt-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
          {lab.scenario}
        </p>

        <details className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-700 dark:bg-slate-800/60">
          <summary className="flex cursor-pointer items-center gap-1.5 font-display font-extrabold text-slate-800 dark:text-slate-100">
            <Target className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
            What you will learn
          </summary>
          <ul className="mt-2 space-y-1 pl-4 text-slate-600 dark:text-slate-300 list-disc">
            {lab.learningObjectives.map((obj) => (
              <li key={obj}>{obj}</li>
            ))}
          </ul>
        </details>
      </div>

      {/* Step Navigator & Current Task */}
      <div className="card-chunky p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="font-display text-xs font-extrabold tracking-wide text-slate-500 uppercase dark:text-slate-400">
            Step {currentStepIndex + 1} of {lab.steps.length}
          </span>
          <StepIndicator
            totalSteps={lab.steps.length}
            currentStep={currentStepIndex}
            onSelectStep={onSelectStep}
            labels={lab.steps.map((s, i) => `Step ${i + 1}: ${s.title}`)}
          />
        </div>

        <h2 className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
          {step.title}
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
          {step.instruction}
        </p>
        <p className="mt-2 rounded-xl bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-900 dark:bg-blue-950/50 dark:text-blue-200">
          <strong>Why?</strong> {step.why}
        </p>

        {step.commandExample && (
          <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border-2 border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-100">
            <div className="min-w-0">
              <p className="text-[10px] font-bold tracking-wide text-slate-400 uppercase">
                Optional terminal command
              </p>
              <code className="block truncate font-mono font-semibold text-emerald-300">
                $ {step.commandExample.command}
              </code>
            </div>
            <button
              type="button"
              onClick={() => handleCopy(step.commandExample!.command)}
              className="flex shrink-0 items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1.5 text-[11px] font-bold text-slate-200 hover:bg-slate-700 cursor-pointer"
              aria-label={`Copy command ${step.commandExample.command}`}
            >
              {copiedCmd ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </>
              )}
            </button>
          </div>
        )}

        <div className="mt-4">
          <HintSystem
            key={step.id}
            hintText={step.hint}
            explainText={step.explain}
            showMeHowText={step.showMeHowText}
            onHintUsed={onHintUsed}
            onShowMeHow={onShowMeHow}
          />
        </div>
      </div>

      {/* Live Grading Checklist */}
      {gradingResult && (
        <div
          className={cn(
            'card-chunky p-4',
            gradingResult.passed
              ? 'border-emerald-300 bg-emerald-50/70 dark:border-emerald-800 dark:bg-emerald-950/30'
              : 'border-amber-300 bg-amber-50/60 dark:border-amber-800 dark:bg-amber-950/25'
          )}
          aria-live="polite"
        >
          <p className="font-display text-sm font-extrabold text-slate-900 dark:text-white">
            {gradingResult.passed ? 'Ready for Quick Check!' : 'Progress Checklist'}
          </p>
          <p className="mt-0.5 text-xs font-medium text-slate-700 dark:text-slate-200">
            {gradingResult.message}
          </p>
          <ul className="mt-2.5 space-y-1.5">
            {gradingResult.checklist.map((item) => (
              <li
                key={item.label}
                className="flex items-start gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                <CheckCircle2
                  className={cn(
                    'mt-0.5 h-3.5 w-3.5 shrink-0',
                    item.done ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'
                  )}
                  aria-hidden="true"
                />
                <span>
                  {item.label}
                  {item.detail && (
                    <span className="ml-1 font-normal text-slate-500 dark:text-slate-400">
                      — {item.detail}
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
