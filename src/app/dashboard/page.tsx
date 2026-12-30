'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  BarChart3,
  CheckCircle2,
  Download,
  FileJson,
  FileSpreadsheet,
  History,
  Trash2,
  Zap,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { LAB_CONFIGS } from '@/labs';
import { ACHIEVEMENTS } from '@/engine/achievement-system';
import { useProgressStore } from '@/store/progress-store';
import { useHydrated } from '@/hooks/use-hydrated';
import { buildProgressCsv, buildProgressJson, triggerFileDownload } from '@/lib/export';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Modal } from '@/components/ui/modal';
import { formatDateShort } from '@/lib/utils';

export default function DashboardPage() {
  const hydrated = useHydrated();
  const state = useProgressStore();
  const [confirmReset, setConfirmReset] = useState(false);

  const completedLabs = hydrated
    ? LAB_CONFIGS.filter((l) => state.labs[l.id]?.completed)
    : [];
  const remainingCount = LAB_CONFIGS.length - completedLabs.length;
  const nextLab = hydrated
    ? LAB_CONFIGS.find((l) => !state.labs[l.id]?.completed)
    : LAB_CONFIGS[0];
  const bestAssessment =
    hydrated && state.assessmentAttempts.length > 0
      ? Math.max(...state.assessmentAttempts.map((a) => a.totalScore))
      : null;

  const chartData = LAB_CONFIGS.map((lab) => {
    const p = hydrated ? state.labs[lab.id] : undefined;
    const score = p?.completed ? 100 : p?.handsOnPassed ? 65 : p?.lastVisitedAt ? 25 : 0;
    return {
      name: `Lab ${lab.number}`,
      topic: lab.shortTitle,
      mastery: score,
      completed: Boolean(p?.completed),
    };
  });

  const makeSnapshot = () => ({
    app: 'Cyber Foundations Lab',
    exportedAt: new Date().toISOString(),
    totalXp: state.totalXp,
    labs: state.labs,
    unlockedAchievements: state.unlockedAchievements,
    assessmentAttempts: state.assessmentAttempts,
    history: state.history,
  });

  const handleExportJson = () => {
    triggerFileDownload(
      buildProgressJson(makeSnapshot()),
      'cyber-foundations-progress.json',
      'application/json'
    );
  };

  const handleExportCsv = () => {
    triggerFileDownload(
      buildProgressCsv(makeSnapshot()),
      'cyber-foundations-progress.csv',
      'text/csv;charset=utf-8'
    );
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white">
            Student Progress Dashboard
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Stored anonymously in your browser — export anytime as JSON or CSV.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" onClick={handleExportJson} data-testid="export-json-btn">
            <FileJson className="h-4 w-4 text-blue-600" />
            Export JSON
          </Button>
          <Button size="sm" variant="secondary" onClick={handleExportCsv} data-testid="export-csv-btn">
            <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
            Export CSV
          </Button>
          <Button
            size="sm"
            variant="danger"
            onClick={() => setConfirmReset(true)}
            data-testid="open-reset-progress"
          >
            <Trash2 className="h-4 w-4" />
            Reset Progress
          </Button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card-chunky p-5">
          <p className="text-xs font-bold text-slate-500 uppercase">Completed Labs</p>
          <p className="font-display mt-1 text-3xl font-extrabold text-emerald-600">
            {completedLabs.length} / {LAB_CONFIGS.length}
          </p>
          <p className="text-xs text-slate-500">{remainingCount} remaining</p>
        </div>
        <div className="card-chunky p-5">
          <p className="text-xs font-bold text-slate-500 uppercase">Total XP</p>
          <p className="font-display mt-1 flex items-center gap-1.5 text-3xl font-extrabold text-amber-600">
            <Zap className="h-6 w-6 fill-amber-500 text-amber-500" />
            {hydrated ? state.totalXp : 0}
          </p>
          <p className="text-xs text-slate-500">Out of 800 lab XP</p>
        </div>
        <div className="card-chunky p-5">
          <p className="text-xs font-bold text-slate-500 uppercase">Assessment Best</p>
          <p className="font-display mt-1 text-3xl font-extrabold text-blue-600">
            {bestAssessment !== null ? `${bestAssessment}/100` : '—'}
          </p>
          <p className="text-xs text-slate-500">
            {hydrated ? state.assessmentAttempts.length : 0} attempt(s)
          </p>
        </div>
        <div className="card-chunky p-5">
          <p className="text-xs font-bold text-slate-500 uppercase">Badges Unlocked</p>
          <p className="font-display mt-1 text-3xl font-extrabold text-indigo-600">
            {hydrated ? state.unlockedAchievements.length : 0} / {ACHIEVEMENTS.length}
          </p>
          <p className="text-xs text-slate-500">Keep completing labs!</p>
        </div>
      </div>

      {/* Recommended Next + Topic Performance Chart */}
      <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <div className="card-chunky p-5">
          <div className="mb-3 flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-blue-600" />
            <h2 className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
              Topic-Wise Performance
            </h2>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                <Tooltip
                  formatter={(value) => [`${value}%`, 'Mastery']}
                  labelFormatter={(label) => {
                    const row = chartData.find((d) => d.name === label);
                    return row ? `${row.name}: ${row.topic}` : String(label);
                  }}
                />
                <Bar dataKey="mastery" radius={[8, 8, 0, 0]}>
                  {chartData.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={entry.completed ? '#10B981' : entry.mastery > 0 ? '#F59E0B' : '#94A3B8'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-chunky flex flex-col justify-between gap-4 p-5">
          <div>
            <Badge variant="default">Next Open Lab</Badge>
            {nextLab ? (
              <>
                <h2 className="font-display mt-2 text-xl font-extrabold text-slate-900 dark:text-white">
                  Lab {nextLab.number}: {nextLab.title}
                </h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                  {nextLab.description}
                </p>
              </>
            ) : (
              <>
                <h2 className="font-display mt-2 text-xl font-extrabold text-emerald-600">
                  All 8 Labs Completed!
                </h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                  Take the Junior Security Analyst assessment to earn your Graduate badge and PDF
                  certificate.
                </p>
              </>
            )}
          </div>
          <Link href={nextLab ? `/labs/${nextLab.id}` : '/assessment'}>
            <Button className="w-full" variant={nextLab ? 'default' : 'success'}>
              {nextLab ? `Open Lab ${nextLab.number}` : 'Open Final Assessment'}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Achievements Grid */}
      <div className="card-chunky p-5">
        <h2 className="font-display mb-4 flex items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-white">
          <Award className="h-5 w-5 text-amber-500" />
          Achievements
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {ACHIEVEMENTS.map((a) => {
            const earned = hydrated && state.unlockedAchievements.includes(a.id);
            return (
              <div
                key={a.id}
                className={
                  earned
                    ? 'rounded-2xl border-2 border-emerald-300 bg-emerald-50/70 p-3 dark:border-emerald-700 dark:bg-emerald-950/35'
                    : 'rounded-2xl border-2 border-slate-200 bg-slate-50 p-3 opacity-65 dark:border-slate-700 dark:bg-slate-900'
                }
              >
                <div className="flex items-center justify-between">
                  <Badge variant={earned ? 'success' : 'neutral'}>
                    {earned ? 'Earned' : 'Locked'}
                  </Badge>
                  {earned && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                </div>
                <p className="font-display mt-2 text-sm font-extrabold">{a.title}</p>
                <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300">
                  {a.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Learning History */}
      <div className="card-chunky p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display flex items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-white">
            <History className="h-5 w-5 text-slate-500" />
            Learning History
          </h2>
          <Button size="sm" variant="ghost" onClick={handleExportCsv}>
            <Download className="h-3.5 w-3.5" />
            CSV
          </Button>
        </div>
        {!hydrated || state.history.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            No activity yet. Start any lab to see your timeline here!
          </p>
        ) : (
          <ul className="divide-y divide-slate-200 dark:divide-slate-800">
            {state.history.slice(0, 15).map((entry) => (
              <li key={entry.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
                <div>
                  <span className="font-display font-extrabold text-slate-900 dark:text-white">
                    {entry.title}
                  </span>
                  <span className="ml-2 text-xs text-slate-600 dark:text-slate-300">
                    {entry.detail}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  {typeof entry.xpDelta === 'number' && entry.xpDelta > 0 && (
                    <Badge variant="warning">+{entry.xpDelta} XP</Badge>
                  )}
                  <span>{formatDateShort(entry.timestamp)}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Confirmed Reset Dialog */}
      <Modal
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="Reset All Progress?"
        description="This clears completed labs, earned XP, badges, and assessment attempts from this browser."
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={() => setConfirmReset(false)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              state.resetAllProgress();
              setConfirmReset(false);
            }}
            data-testid="confirm-reset-progress"
          >
            Yes, Reset Everything
          </Button>
        </div>
      </Modal>
    </div>
  );
}
