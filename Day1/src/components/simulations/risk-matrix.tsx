'use client';

import { useState } from 'react';
import { ArrowDown, ArrowUp, GripVertical } from 'lucide-react';
import type { RiskScenarioItem } from '@/types/lab';
import { getRiskTier } from '@/engine/grading-engine';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface RiskMatrixProps {
  scenarios: RiskScenarioItem[];
  assessments: Record<string, { likelihood: number; impact: number; controlId: string }>;
  priorityOrder: string[];
  onChangeAssessment: (
    scenarioId: string,
    patch: Partial<{ likelihood: number; impact: number; controlId: string }>
  ) => void;
  onReorder: (nextOrder: string[]) => void;
  highlightErrors?: { wrongCalcs: string[]; wrongControls: string[] };
}

function getCellTone(score: number): string {
  if (score >= 17) return 'bg-red-500 text-white border-red-600';
  if (score >= 10) return 'bg-orange-400 text-slate-950 border-orange-500';
  if (score >= 5) return 'bg-amber-300 text-slate-950 border-amber-400';
  return 'bg-emerald-300 text-emerald-950 border-emerald-400';
}

function getTierBadgeVariant(tier: string): 'danger' | 'warning' | 'success' {
  if (tier === 'Critical' || tier === 'High') return 'danger';
  if (tier === 'Medium') return 'warning';
  return 'success';
}

export function RiskMatrix({
  scenarios,
  assessments,
  priorityOrder,
  onChangeAssessment,
  onReorder,
  highlightErrors,
}: RiskMatrixProps) {
  const [dragId, setDragId] = useState<string | null>(null);

  const moveItem = (fromIdx: number, toIdx: number) => {
    if (toIdx < 0 || toIdx >= priorityOrder.length) return;
    const next = [...priorityOrder];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    onReorder(next);
  };

  return (
    <div className="space-y-5">
      {/* Live 5×5 Risk Matrix */}
      <div className="card-chunky p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-extrabold text-slate-900 dark:text-white">
              Live 5×5 Risk Matrix (Likelihood × Impact)
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              1–4 Low · 5–9 Medium · 10–16 High · 17–25 Critical
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5 text-[11px] font-extrabold">
            <span className="rounded-lg bg-emerald-300 px-2 py-0.5 text-emerald-950">Low</span>
            <span className="rounded-lg bg-amber-300 px-2 py-0.5 text-slate-950">Medium</span>
            <span className="rounded-lg bg-orange-400 px-2 py-0.5 text-slate-950">High</span>
            <span className="rounded-lg bg-red-500 px-2 py-0.5 text-white">Critical</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <div className="min-w-[380px]">
            {[5, 4, 3, 2, 1].map((likelihood) => (
              <div key={likelihood} className="mb-1.5 grid grid-cols-[44px_repeat(5,1fr)] gap-1.5">
                <div className="flex items-center justify-center rounded-lg bg-slate-100 font-display text-xs font-extrabold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  L{likelihood}
                </div>
                {[1, 2, 3, 4, 5].map((impact) => {
                  const score = likelihood * impact;
                  const pinned = scenarios.filter((s, idx) => {
                    const a = assessments[s.id];
                    return a && a.likelihood === likelihood && a.impact === impact && idx >= 0;
                  });
                  return (
                    <div
                      key={`${likelihood}-${impact}`}
                      className={cn(
                        'relative flex min-h-12 flex-col items-center justify-center rounded-xl border-2 p-1 text-center transition-transform',
                        getCellTone(score),
                        pinned.length > 0 && 'ring-2 ring-slate-900 dark:ring-white'
                      )}
                    >
                      <span className="font-display text-sm font-extrabold">{score}</span>
                      {pinned.length > 0 && (
                        <div className="mt-0.5 flex flex-wrap justify-center gap-0.5">
                          {pinned.map((s) => {
                            const rank = priorityOrder.indexOf(s.id) + 1;
                            return (
                              <span
                                key={s.id}
                                title={s.title}
                                className="rounded bg-slate-900/85 px-1 text-[9px] font-extrabold text-white"
                              >
                                #{rank}
                              </span>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
            <div className="grid grid-cols-[44px_repeat(5,1fr)] gap-1.5 text-center font-display text-xs font-extrabold text-slate-600 dark:text-slate-300">
              <div />
              {[1, 2, 3, 4, 5].map((impact) => (
                <div key={impact} className="rounded-lg bg-slate-100 py-1 dark:bg-slate-800">
                  I{impact}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Priority Ranking + Sliders + Controls */}
      <div className="space-y-3">
        <p className="font-display text-sm font-extrabold text-slate-800 dark:text-slate-100">
          Priority Queue (#1 = Fix First · Drag cards or use arrows)
        </p>

        {priorityOrder.map((scenarioId, index) => {
          const scenario = scenarios.find((s) => s.id === scenarioId);
          if (!scenario) return null;
          const a = assessments[scenario.id] ?? { likelihood: 2, impact: 2, controlId: '' };
          const score = a.likelihood * a.impact;
          const tier = getRiskTier(score);
          const calcErr = highlightErrors?.wrongCalcs.includes(scenario.id);
          const ctrlErr = highlightErrors?.wrongControls.includes(scenario.id);

          return (
            <div
              key={scenario.id}
              draggable
              onDragStart={() => setDragId(scenario.id)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (!dragId || dragId === scenario.id) return;
                const from = priorityOrder.indexOf(dragId);
                moveItem(from, index);
                setDragId(null);
              }}
              className={cn(
                'card-chunky p-4 transition-colors',
                calcErr || ctrlErr ? 'border-amber-400' : ''
              )}
              data-testid={`risk-card-${scenario.id}`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 flex-1 items-start gap-2.5">
                  <span
                    className="mt-1 hidden cursor-grab text-slate-400 sm:inline-flex"
                    title="Drag to reorder"
                    aria-hidden="true"
                  >
                    <GripVertical className="h-5 w-5" />
                  </span>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-600 font-display text-sm font-extrabold text-white">
                    #{index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="font-display text-base font-extrabold text-slate-900 dark:text-white">
                        {scenario.title}
                      </h4>
                      <Badge variant={getTierBadgeVariant(tier)}>
                        Score {score} · {tier}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                      {scenario.context}
                    </p>
                    <p className="mt-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                      {scenario.likelihoodReason} {scenario.impactReason}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => moveItem(index, index - 1)}
                    aria-label={`Move ${scenario.title} up`}
                    className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={index === priorityOrder.length - 1}
                    onClick={() => moveItem(index, index + 1)}
                    aria-label={`Move ${scenario.title} down`}
                    className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <label className="block rounded-xl bg-slate-50 p-2.5 dark:bg-slate-900">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-200">
                    <span>Likelihood</span>
                    <span>{a.likelihood} / 5</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={5}
                    value={a.likelihood}
                    aria-label={`${scenario.title} likelihood`}
                    onChange={(e) =>
                      onChangeAssessment(scenario.id, { likelihood: Number(e.target.value) })
                    }
                    className="mt-1.5 w-full accent-blue-600 cursor-pointer"
                  />
                </label>

                <label className="block rounded-xl bg-slate-50 p-2.5 dark:bg-slate-900">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-200">
                    <span>Impact</span>
                    <span>{a.impact} / 5</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={5}
                    value={a.impact}
                    aria-label={`${scenario.title} impact`}
                    onChange={(e) =>
                      onChangeAssessment(scenario.id, { impact: Number(e.target.value) })
                    }
                    className="mt-1.5 w-full accent-blue-600 cursor-pointer"
                  />
                </label>
              </div>

              <div className="mt-3">
                <label
                  htmlFor={`control-${scenario.id}`}
                  className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200"
                >
                  Best Preventive Action
                </label>
                <select
                  id={`control-${scenario.id}`}
                  aria-label={`Preventive action for ${scenario.title}`}
                  value={a.controlId}
                  onChange={(e) => onChangeAssessment(scenario.id, { controlId: e.target.value })}
                  className="h-10 w-full rounded-xl border-2 border-slate-300 bg-white px-3 text-xs font-semibold text-slate-800 dark:border-slate-600 dark:bg-slate-950 dark:text-slate-100"
                >
                  <option value="">Choose recommended action…</option>
                  {scenario.controlOptions.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                {calcErr && (
                  <p className="mt-1 text-xs font-bold text-amber-700 dark:text-amber-400">
                    Tip: Re-read the evidence line to adjust Likelihood × Impact.
                  </p>
                )}
                {ctrlErr && (
                  <p className="mt-1 text-xs font-bold text-red-700 dark:text-red-400">
                    Tip: Pick the preventive action that directly reduces this risk.
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
