'use client';

import Link from 'next/link';
import { Award, ArrowRight, CheckCircle2, RotateCcw, Zap } from 'lucide-react';
import type { LabConfig } from '@/types/lab';
import { getAchievementById } from '@/engine/achievement-system';
import { ByteMascot } from '@/components/ui/byte-mascot';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface CompletionModalProps {
  open: boolean;
  onClose: () => void;
  lab: LabConfig;
  xpAdded: number;
  newlyCompleted: boolean;
  newlyUnlocked: string[];
  nextLabHref: string;
  nextLabLabel: string;
  onReplay: () => void;
}

export function CompletionModal({
  open,
  onClose,
  lab,
  xpAdded,
  newlyCompleted,
  newlyUnlocked,
  nextLabHref,
  nextLabLabel,
  onReplay,
}: CompletionModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Lab ${lab.number} Complete!`}
      description={lab.title}
      maxWidthClass="max-w-xl"
    >
      <div className="space-y-4">
        <div className="flex flex-col items-center rounded-2xl border-2 border-emerald-200 bg-emerald-50 p-5 text-center dark:border-emerald-800 dark:bg-emerald-950/40">
          <ByteMascot mood="celebrating" size={96} />
          <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border-2 border-amber-300 bg-amber-100 px-4 py-1 font-display text-sm font-extrabold text-amber-900 dark:border-amber-700 dark:bg-amber-900/60 dark:text-amber-200">
            <Zap className="h-4 w-4 fill-amber-500 text-amber-500" aria-hidden="true" />
            {newlyCompleted ? `+${xpAdded} XP Earned!` : 'Completed! (XP already claimed)'}
          </div>
          <p className="mt-2 max-w-md text-sm font-medium text-emerald-900 dark:text-emerald-200">
            {lab.whatHappened}
          </p>
        </div>

        {newlyUnlocked.length > 0 && (
          <div className="rounded-2xl border-2 border-amber-200 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-950/30">
            <p className="font-display mb-2 flex items-center gap-1.5 text-sm font-extrabold text-amber-900 dark:text-amber-200">
              <Award className="h-4 w-4" aria-hidden="true" />
              New Badge{newlyUnlocked.length > 1 ? 's' : ''} Unlocked!
            </p>
            <div className="flex flex-wrap gap-2">
              {newlyUnlocked.map((id) => {
                const def = getAchievementById(id);
                return (
                  <Badge key={id} variant="warning">
                    {def?.title ?? id}
                  </Badge>
                );
              })}
            </div>
          </div>
        )}

        <div className="rounded-2xl border-2 border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/60">
          <p className="font-display text-xs font-extrabold tracking-wide text-slate-500 uppercase dark:text-slate-400">
            Real-World Application
          </p>
          <p className="mt-1 text-sm text-slate-700 dark:text-slate-200">
            {lab.realWorldApplication}
          </p>
          <ul className="mt-3 space-y-1.5">
            {lab.keyTakeaways.map((t) => (
              <li
                key={t}
                className="flex items-start gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
          <Button variant="secondary" onClick={onReplay}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Replay Lab
          </Button>
          <div className="flex flex-wrap gap-2">
            <Link href="/dashboard">
              <Button variant="outline">Dashboard</Button>
            </Link>
            <Link href={nextLabHref}>
              <Button variant="success">
                {nextLabLabel}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </Modal>
  );
}
