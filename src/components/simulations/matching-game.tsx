'use client';

import { useState } from 'react';
import { Bug, CheckCircle2, FlipHorizontal2, RotateCcw, ShieldCheck, XCircle } from 'lucide-react';
import type { MalwareCategory, MalwareIncident } from '@/types/lab';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface MatchingGameProps {
  categories: MalwareCategory[];
  incidents: MalwareIncident[];
  displayOrder?: string[];
  matches: Partial<Record<string, MalwareCategory>>;
  flippedCards: string[];
  feedback: Record<string, { correct: boolean; message: string }>;
  onToggleFlip: (incidentId: string) => void;
  onAssign: (incidentId: string, category: MalwareCategory) => void;
  onRetryWrong: () => void;
}

export function MatchingGame({
  categories,
  incidents,
  displayOrder,
  matches,
  flippedCards,
  feedback,
  onToggleFlip,
  onAssign,
  onRetryWrong,
}: MatchingGameProps) {
  const [selectedCategory, setSelectedCategory] = useState<MalwareCategory | null>(null);
  const [dragCategory, setDragCategory] = useState<MalwareCategory | null>(null);

  const orderedIncidents = displayOrder
    ? displayOrder
        .map((id) => incidents.find((inc) => inc.id === id))
        .filter((inc): inc is MalwareIncident => Boolean(inc))
    : incidents;

  const usedCorrect = new Set(
    Object.entries(feedback)
      .filter(([, f]) => f.correct)
      .map(([id]) => matches[id])
      .filter(Boolean) as MalwareCategory[]
  );
  const wrongCount = Object.values(feedback).filter((f) => !f.correct).length;
  const correctCount = Object.values(feedback).filter((f) => f.correct).length;

  return (
    <div className="space-y-4">
      {/* Category Palette (Click-to-match OR Drag) */}
      <div className="card-chunky space-y-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-extrabold text-slate-900 dark:text-white">
              Malware Categories ({correctCount} / {incidents.length} matched)
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Drag a chip onto a card, OR click a chip below then click the matching card!
            </p>
          </div>
          {wrongCount > 0 && (
            <Button size="sm" variant="warning" onClick={onRetryWrong}>
              <RotateCcw className="h-3.5 w-3.5" />
              Retry {wrongCount} Incorrect
            </Button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => {
            const isLocked = usedCorrect.has(cat);
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                draggable={!isLocked}
                disabled={isLocked}
                onDragStart={() => setDragCategory(cat)}
                onDragEnd={() => setDragCategory(null)}
                onClick={() => setSelectedCategory((prev) => (prev === cat ? null : cat))}
                data-testid={`cat-chip-${cat}`}
                className={cn(
                  'btn-tactile inline-flex items-center gap-1.5 rounded-2xl border-2 border-b-4 px-3.5 py-2 font-display text-xs font-extrabold cursor-pointer disabled:cursor-default disabled:opacity-55',
                  isLocked
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                    : isSelected
                      ? 'border-blue-700 bg-blue-600 text-white'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-blue-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
                )}
              >
                {isLocked ? (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                ) : (
                  <Bug className="h-3.5 w-3.5 text-rose-500" />
                )}
                {cat}
              </button>
            );
          })}
        </div>
        {selectedCategory && (
          <p className="text-xs font-bold text-blue-700 dark:text-blue-300">
            Selected: <strong>{selectedCategory}</strong> — now click &ldquo;Assign{' '}
            {selectedCategory}&rdquo; on any incident card below!
          </p>
        )}
      </div>

      {/* Incident Cards Grid */}
      <div className="grid gap-3 sm:grid-cols-2">
        {orderedIncidents.map((inc) => {
          const flipped = flippedCards.includes(inc.id);
          const assigned = matches[inc.id];
          const fb = feedback[inc.id];
          const isCorrect = fb?.correct === true;
          const isWrong = fb?.correct === false;

          return (
            <div
              key={inc.id}
              onDragOver={(e) => {
                if (!isCorrect) e.preventDefault();
              }}
              onDrop={() => {
                if (!isCorrect && dragCategory) {
                  onAssign(inc.id, dragCategory);
                  setDragCategory(null);
                  setSelectedCategory(null);
                }
              }}
              data-testid={`incident-card-${inc.category}`}
              className={cn(
                'card-chunky flex flex-col justify-between gap-3 p-4 transition-colors',
                isCorrect
                  ? 'border-emerald-400 bg-emerald-50/70 dark:border-emerald-700 dark:bg-emerald-950/35'
                  : isWrong
                    ? 'border-red-300 bg-red-50/70 dark:border-red-800 dark:bg-red-950/30'
                    : 'hover:border-blue-300'
              )}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h4 className="font-display text-sm font-extrabold text-slate-900 dark:text-white">
                    {inc.title}
                  </h4>
                  <button
                    type="button"
                    onClick={() => onToggleFlip(inc.id)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-xl border-2 border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-bold text-slate-600 hover:border-blue-300 cursor-pointer dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                  >
                    <FlipHorizontal2 className="h-3 w-3" />
                    {flipped ? 'Incident' : 'Flip Clue'}
                  </button>
                </div>

                {flipped ? (
                  <div className="mt-2.5 rounded-xl border-2 border-indigo-200 bg-indigo-50 p-3 text-xs font-semibold text-indigo-900 dark:border-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-200">
                    <span className="font-display block text-[11px] font-extrabold uppercase opacity-75">
                      Behaviour Clue
                    </span>
                    {inc.clueText}
                  </div>
                ) : (
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {inc.incidentText}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                {!isCorrect ? (
                  <div className="flex flex-wrap items-center gap-2">
                    {selectedCategory ? (
                      <Button
                        size="sm"
                        onClick={() => {
                          onAssign(inc.id, selectedCategory);
                          setSelectedCategory(null);
                        }}
                        className="flex-1"
                      >
                        Assign {selectedCategory}
                      </Button>
                    ) : (
                      <select
                        aria-label={`Choose malware category for ${inc.title}`}
                        value={assigned ?? ''}
                        onChange={(e) => {
                          if (e.target.value) {
                            onAssign(inc.id, e.target.value as MalwareCategory);
                          }
                        }}
                        className="h-9 flex-1 rounded-xl border-2 border-slate-300 bg-white px-2.5 text-xs font-bold text-slate-800 dark:border-slate-600 dark:bg-slate-950 dark:text-slate-100"
                      >
                        <option value="">Select malware type…</option>
                        {categories.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                ) : (
                  <Badge variant="success">
                    <CheckCircle2 className="h-3 w-3" />
                    Matched: {assigned}
                  </Badge>
                )}

                {fb && (
                  <div
                    className={cn(
                      'rounded-xl px-2.5 py-2 text-[11px] leading-snug font-semibold',
                      fb.correct
                        ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200'
                        : 'bg-red-100 text-red-900 dark:bg-red-950/60 dark:text-red-200'
                    )}
                  >
                    <p className="flex items-start gap-1.5">
                      {fb.correct ? (
                        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      ) : (
                        <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      )}
                      <span>{fb.message}</span>
                    </p>
                    {fb.correct && (
                      <p className="mt-1 opacity-90">
                        <strong>Prevention:</strong> {inc.prevention}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
