'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Columns2,
  Monitor,
  RotateCcw,
  Terminal,
  Zap,
} from 'lucide-react';
import type { GradingResult, LabConfig } from '@/types/lab';
import { LAB_CONFIGS } from '@/labs';
import { useProgressStore } from '@/store/progress-store';
import { useHydrated } from '@/hooks/use-hydrated';
import { InstructionPanel } from '@/components/labs/instruction-panel';
import { QuizEngine } from '@/components/labs/quiz-engine';
import { CompletionModal } from '@/components/labs/completion-modal';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

export type LabViewMode = 'visual' | 'terminal' | 'split';

interface LabShellProps {
  lab: LabConfig;
  gradingResult: GradingResult;
  onReset: () => void;
  onCheckWork?: () => void;
  onShowMeHow?: () => void;
  viewMode?: LabViewMode;
  onViewModeChange?: (mode: LabViewMode) => void;
  children: React.ReactNode;
}

export function LabShell({
  lab,
  gradingResult,
  onReset,
  onCheckWork,
  onShowMeHow,
  viewMode = 'visual',
  onViewModeChange,
  children,
}: LabShellProps) {
  const hydrated = useHydrated();
  const markLabStarted = useProgressStore((s) => s.markLabStarted);
  const setLabStep = useProgressStore((s) => s.setLabStep);
  const recordHintUsed = useProgressStore((s) => s.recordHintUsed);
  const markHandsOnPassed = useProgressStore((s) => s.markHandsOnPassed);
  const completeLabQuiz = useProgressStore((s) => s.completeLabQuiz);
  const resetSingleLab = useProgressStore((s) => s.resetSingleLab);
  const labProgress = useProgressStore((s) => s.labs[lab.id]);

  const [stepIndex, setStepIndex] = useState(0);
  const [mobileTab, setMobileTab] = useState<'instructions' | 'activity'>('activity');
  const [showQuiz, setShowQuiz] = useState(false);
  const [checkedFeedback, setCheckedFeedback] = useState<GradingResult | null>(null);
  const [completionInfo, setCompletionInfo] = useState<{
    open: boolean;
    xpAdded: number;
    newlyCompleted: boolean;
    newlyUnlocked: string[];
  }>({ open: false, xpAdded: 0, newlyCompleted: false, newlyUnlocked: [] });

  useEffect(() => {
    markLabStarted(lab.id, lab.title);
  }, [lab.id, lab.title, markLabStarted]);

  useEffect(() => {
    if (gradingResult.passed) {
      markHandsOnPassed(lab.id);
    }
  }, [gradingResult.passed, lab.id, markHandsOnPassed]);

  const handleStepChange = (idx: number) => {
    const clamped = Math.max(0, Math.min(lab.steps.length - 1, idx));
    setStepIndex(clamped);
    setLabStep(lab.id, clamped);
  };

  const handleCheckMyWork = () => {
    onCheckWork?.();
    setCheckedFeedback(gradingResult);
    if (gradingResult.passed) {
      markHandsOnPassed(lab.id);
      setShowQuiz(true);
      setMobileTab('activity');
    }
  };

  const handleQuizPassed = (score: number, maxScore: number) => {
    const outcome = completeLabQuiz(lab.id, lab.title, score, maxScore, lab.xpReward);
    setCompletionInfo({
      open: true,
      xpAdded: outcome.xpAdded,
      newlyCompleted: outcome.newlyCompleted,
      newlyUnlocked: outcome.newlyUnlocked,
    });
  };

  const handleReset = () => {
    resetSingleLab(lab.id);
    onReset();
    setStepIndex(0);
    setShowQuiz(false);
    setCheckedFeedback(null);
    setCompletionInfo((prev) => ({ ...prev, open: false }));
  };

  const currentIdxInCourse = LAB_CONFIGS.findIndex((l) => l.id === lab.id);
  const nextLab =
    currentIdxInCourse >= 0 && currentIdxInCourse < LAB_CONFIGS.length - 1
      ? LAB_CONFIGS[currentIdxInCourse + 1]
      : null;

  const pct =
    gradingResult.maxScore > 0
      ? Math.round((gradingResult.score / gradingResult.maxScore) * 100)
      : 0;

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-4 sm:px-6">
      {/* Lab Header Strip */}
      <div className="card-chunky mb-4 flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <Link href="/">
            <Button variant="secondary" size="sm">
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back
            </Button>
          </Link>
          <div className="min-w-0">
            <h1 className="font-display truncate text-base font-extrabold text-slate-900 sm:text-lg dark:text-white">
              Lab {lab.number}: {lab.title}
            </h1>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span>{lab.topic}</span>
              <span>·</span>
              <span>{pct}% complete</span>
              {hydrated && labProgress?.completed && (
                <span className="inline-flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Completed
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="hidden w-32 sm:block">
            <Progress value={pct} label={`Lab ${lab.number} progress`} />
          </div>
          <span className="inline-flex items-center gap-1 rounded-full border-2 border-amber-200 bg-amber-50 px-2.5 py-1 font-display text-xs font-extrabold text-amber-800 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
            <Zap className="h-3.5 w-3.5 fill-amber-500 text-amber-500" aria-hidden="true" />
            {lab.xpReward} XP
          </span>
          <Button variant="secondary" size="sm" onClick={handleReset}>
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset Lab
          </Button>
        </div>
      </div>

      {/* Mobile View Switch */}
      <div className="mb-3 grid grid-cols-2 gap-2 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileTab('instructions')}
          className={cn(
            'rounded-2xl border-2 px-3 py-2 font-display text-sm font-extrabold cursor-pointer',
            mobileTab === 'instructions'
              ? 'border-blue-600 bg-blue-600 text-white'
              : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
          )}
        >
          Instructions
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('activity')}
          className={cn(
            'rounded-2xl border-2 px-3 py-2 font-display text-sm font-extrabold cursor-pointer',
            mobileTab === 'activity'
              ? 'border-blue-600 bg-blue-600 text-white'
              : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
          )}
        >
          {showQuiz ? 'Quick Check' : 'Lab Activity'}
        </button>
      </div>

      {/* Main 35% / 65% Workspace */}
      <div className="grid gap-5 lg:grid-cols-[35%_minmax(0,1fr)] lg:items-start">
        {/* Left Panel (35%) */}
        <aside className={cn('min-w-0', mobileTab === 'activity' ? 'hidden lg:block' : 'block')}>
          <InstructionPanel
            lab={lab}
            currentStepIndex={stepIndex}
            onSelectStep={handleStepChange}
            gradingResult={checkedFeedback ?? gradingResult}
            onHintUsed={() => recordHintUsed(lab.id)}
            onShowMeHow={onShowMeHow}
          />
        </aside>

        {/* Right Panel (65%) */}
        <section
          aria-label="Interactive lab simulation"
          className={cn('min-w-0 space-y-4', mobileTab === 'instructions' ? 'hidden lg:block' : 'block')}
        >
          {lab.hasTerminal && onViewModeChange && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div
                className="inline-flex rounded-2xl border-2 border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-900"
                role="tablist"
                aria-label="Lab mode"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'visual'}
                  onClick={() => onViewModeChange('visual')}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 font-display text-xs font-extrabold cursor-pointer',
                    viewMode === 'visual'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                  )}
                >
                  <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
                  Visual Mode
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'terminal'}
                  onClick={() => onViewModeChange('terminal')}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 font-display text-xs font-extrabold cursor-pointer',
                    viewMode === 'terminal'
                      ? 'bg-slate-900 text-emerald-300'
                      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                  )}
                >
                  <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                  Terminal Mode
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'split'}
                  onClick={() => onViewModeChange('split')}
                  className={cn(
                    'hidden xl:inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 font-display text-xs font-extrabold cursor-pointer',
                    viewMode === 'split'
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                  )}
                >
                  <Columns2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Side-by-Side
                </button>
              </div>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Changes stay live-synced across both modes!
              </span>
            </div>
          )}

          {showQuiz ? (
            <div className="card-chunky space-y-5 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-slate-100 pb-3 dark:border-slate-800">
                <div>
                  <span className="font-display text-xs font-extrabold text-emerald-600 uppercase dark:text-emerald-400">
                    Hands-on Verified!
                  </span>
                  <h2 className="font-display text-xl font-extrabold text-slate-900 dark:text-white">
                    Quick Check — Lock in Your {lab.xpReward} XP
                  </h2>
                </div>
                <Button variant="secondary" size="sm" onClick={() => setShowQuiz(false)}>
                  Back to Simulation
                </Button>
              </div>
              <QuizEngine questions={lab.quiz} onPassed={handleQuizPassed} />
            </div>
          ) : (
            children
          )}
        </section>
      </div>

      {/* Bottom Lab Navigation Bar */}
      <div className="card-chunky mt-5 flex flex-wrap items-center justify-between gap-2.5 px-4 py-3 lg:sticky lg:bottom-3 lg:z-30 lg:shadow-lg">
        <Button
          variant="secondary"
          disabled={stepIndex === 0}
          onClick={() => handleStepChange(stepIndex - 1)}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Previous Step
        </Button>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant={gradingResult.passed ? 'success' : 'default'}
            onClick={handleCheckMyWork}
            data-testid="check-my-work"
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            {gradingResult.passed ? 'Passed — Open Quick Check' : 'Check My Work'}
          </Button>
        </div>

        <Button
          variant="secondary"
          onClick={() => {
            if (stepIndex < lab.steps.length - 1) {
              handleStepChange(stepIndex + 1);
            } else if (gradingResult.passed) {
              setShowQuiz(true);
            } else {
              handleCheckMyWork();
            }
          }}
        >
          {stepIndex < lab.steps.length - 1 ? 'Next Step' : 'Finish Step'}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>

      <CompletionModal
        open={completionInfo.open}
        onClose={() => setCompletionInfo((p) => ({ ...p, open: false }))}
        lab={lab}
        xpAdded={completionInfo.xpAdded}
        newlyCompleted={completionInfo.newlyCompleted}
        newlyUnlocked={completionInfo.newlyUnlocked}
        nextLabHref={nextLab ? `/labs/${nextLab.id}` : '/assessment'}
        nextLabLabel={nextLab ? `Next: Lab ${nextLab.number}` : 'Take Final Assessment'}
        onReplay={handleReset}
      />
    </div>
  );
}
