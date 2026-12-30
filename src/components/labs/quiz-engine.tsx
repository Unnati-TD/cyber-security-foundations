'use client';

import { useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import type { QuizQuestion } from '@/types/lab';
import { gradeQuiz } from '@/engine/grading-engine';
import { Button } from '@/components/ui/button';
import { ByteTip } from '@/components/ui/byte-mascot';
import { cn } from '@/lib/utils';

interface QuizEngineProps {
  questions: QuizQuestion[];
  onPassed: (score: number, maxScore: number) => void;
  title?: string;
}

export function QuizEngine({
  questions,
  onPassed,
  title = 'Quick Check (Unlimited Retries · Never Lose XP)',
}: QuizEngineProps) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const result = submitted ? gradeQuiz(questions, answers) : null;
  const allAnswered = questions.every((q) => Boolean(answers[q.id]));

  const handleSubmit = () => {
    setSubmitted(true);
    const graded = gradeQuiz(questions, answers);
    if (graded.passed) {
      onPassed(graded.score, graded.maxScore);
    }
  };

  const handleRetry = () => {
    setSubmitted(false);
    // Keep correct answers locked in for beginner encouragement!
    setAnswers((prev) => {
      const next: Record<string, string> = {};
      for (const q of questions) {
        if (prev[q.id] === q.correctOptionId) next[q.id] = prev[q.id];
      }
      return next;
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
          {title}
        </h3>
        <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
          {Object.keys(answers).length} / {questions.length} answered
        </span>
      </div>

      {questions.map((q, idx) => {
        const chosen = answers[q.id];
        const isCorrect = result?.details[q.id];
        return (
          <div
            key={q.id}
            className="rounded-2xl border-2 border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900"
          >
            <p className="font-display text-sm font-extrabold text-slate-900 dark:text-white">
              {idx + 1}. {q.question}
            </p>
            <div className="mt-3 space-y-2" role="radiogroup" aria-label={q.question}>
              {q.options.map((opt) => {
                const selected = chosen === opt.id;
                const showGreen = submitted && selected && opt.id === q.correctOptionId;
                const showRed = submitted && selected && opt.id !== q.correctOptionId;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    disabled={submitted && Boolean(isCorrect)}
                    onClick={() => {
                      if (submitted && !isCorrect) setSubmitted(false);
                      setAnswers((prev) => ({ ...prev, [q.id]: opt.id }));
                    }}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-xl border-2 px-3.5 py-2.5 text-left text-sm font-medium transition-colors cursor-pointer disabled:cursor-default',
                      showGreen
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200'
                        : showRed
                          ? 'border-red-400 bg-red-50 text-red-900 dark:bg-red-950/60 dark:text-red-200'
                          : selected
                            ? 'border-blue-500 bg-blue-50 text-blue-900 dark:bg-blue-950/60 dark:text-blue-200'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                    )}
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-current text-xs font-extrabold uppercase">
                      {opt.id}
                    </span>
                    <span className="flex-1">{opt.label}</span>
                    {showGreen && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />}
                    {showRed && <XCircle className="h-4 w-4 shrink-0 text-red-600" />}
                  </button>
                );
              })}
            </div>
            {submitted && (
              <p
                className={cn(
                  'mt-2.5 rounded-xl px-3 py-2 text-xs font-semibold',
                  isCorrect
                    ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                    : 'bg-amber-50 text-amber-900 dark:bg-amber-950/50 dark:text-amber-300'
                )}
              >
                {isCorrect ? 'Correct! ' : 'Not quite — '}
                {q.explanation}
              </p>
            )}
          </div>
        );
      })}

      {result && !result.passed && (
        <ByteTip mood="warning" tone="amber" title={`You got ${result.score} of ${result.maxScore}`}>
          <p>No worries and zero XP lost! Review the explanations above and retry the highlighted question(s).</p>
        </ByteTip>
      )}

      <div className="flex flex-wrap gap-2">
        {!result?.passed ? (
          <Button onClick={handleSubmit} disabled={!allAnswered}>
            Check Quiz Answers
          </Button>
        ) : (
          <span className="inline-flex items-center gap-2 rounded-xl bg-emerald-100 px-4 py-2 font-display text-sm font-extrabold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            All {result.maxScore} Quick Check questions passed!
          </span>
        )}
        {submitted && !result?.passed && (
          <Button variant="secondary" onClick={handleRetry}>
            <RotateCcw className="h-4 w-4" />
            Try Again
          </Button>
        )}
      </div>
    </div>
  );
}
