'use client';

import Link from 'next/link';
import {
  ArrowRight,
  Award,
  BarChart3,
  Bug,
  CheckCircle2,
  Clock,
  Fingerprint,
  GraduationCap,
  Lock,
  MailWarning,
  Play,
  RotateCcw,
  Search,
  Server,
  Shield,
  ShieldCheck,
  Sparkles,
  Terminal,
  Trophy,
  Zap,
} from 'lucide-react';
import { LAB_CONFIGS, getTotalLabMinutes, getTotalLabXp } from '@/labs';
import { ACHIEVEMENTS } from '@/engine/achievement-system';
import { useProgressStore } from '@/store/progress-store';
import { useHydrated } from '@/hooks/use-hydrated';
import { ByteMascot } from '@/components/ui/byte-mascot';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { cn, formatMinutes } from '@/lib/utils';
import type { LabConfig } from '@/types/lab';

const ICON_MAP: Record<LabConfig['iconName'], React.ComponentType<{ className?: string }>> = {
  lock: Lock,
  fingerprint: Fingerprint,
  server: Server,
  search: Search,
  'bar-chart': BarChart3,
  bug: Bug,
  'mail-warning': MailWarning,
  'shield-check': ShieldCheck,
};

const ACCENT_MAP: Record<LabConfig['accentColor'], string> = {
  blue: 'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-950/70 dark:text-blue-300 dark:border-blue-800',
  emerald:
    'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800',
  amber:
    'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-800',
  rose: 'bg-rose-100 text-rose-700 border-rose-200 dark:bg-rose-950/70 dark:text-rose-300 dark:border-rose-800',
  indigo:
    'bg-indigo-100 text-indigo-700 border-indigo-200 dark:bg-indigo-950/70 dark:text-indigo-300 dark:border-indigo-800',
  teal: 'bg-teal-100 text-teal-700 border-teal-200 dark:bg-teal-950/70 dark:text-teal-300 dark:border-teal-800',
  sky: 'bg-sky-100 text-sky-700 border-sky-200 dark:bg-sky-950/70 dark:text-sky-300 dark:border-sky-800',
  violet:
    'bg-violet-100 text-violet-700 border-violet-200 dark:bg-violet-950/70 dark:text-violet-300 dark:border-violet-800',
};

const BADGE_ICON_MAP = {
  sparkles: Sparkles,
  lock: Lock,
  fingerprint: Fingerprint,
  server: Server,
  search: Search,
  bug: Bug,
  mail: MailWarning,
  shield: Shield,
  award: Award,
  'graduation-cap': GraduationCap,
};

export default function HomePage() {
  const hydrated = useHydrated();
  const labsState = useProgressStore((s) => s.labs);
  const totalXp = useProgressStore((s) => s.totalXp);
  const unlocked = useProgressStore((s) => s.unlockedAchievements);
  const assessmentAttempts = useProgressStore((s) => s.assessmentAttempts);

  const completedCount = hydrated
    ? LAB_CONFIGS.filter((lab) => labsState[lab.id]?.completed).length
    : 0;
  const remainingMinutes = hydrated
    ? LAB_CONFIGS.filter((lab) => !labsState[lab.id]?.completed).reduce(
        (sum, lab) => sum + lab.estimatedMinutes,
        0
      )
    : getTotalLabMinutes();
  const totalLabXp = getTotalLabXp();
  const overallPct = Math.round((completedCount / LAB_CONFIGS.length) * 100);
  const hasStarted = hydrated && (completedCount > 0 || LAB_CONFIGS.some((l) => Boolean(labsState[l.id]?.lastVisitedAt)));
  const continueLab =
    hydrated
      ? LAB_CONFIGS.find((l) => !labsState[l.id]?.completed && labsState[l.id]?.lastVisitedAt) ??
        LAB_CONFIGS.find((l) => !labsState[l.id]?.completed) ??
        LAB_CONFIGS[0]
      : LAB_CONFIGS[0];
  const bestAssessment =
    hydrated && assessmentAttempts.length > 0
      ? Math.max(...assessmentAttempts.map((a) => a.totalScore))
      : null;
  const passedAssessment = hydrated && assessmentAttempts.some((a) => a.passed);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
      {/* Hero Banner */}
      <section className="card-chunky bg-classroom-dots relative overflow-hidden p-6 sm:p-10">
        <div className="grid items-center gap-8 lg:grid-cols-[1.25fr_0.75fr]">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border-2 border-blue-200 bg-blue-50 px-3.5 py-1 font-display text-xs font-extrabold text-blue-700 dark:border-blue-800 dark:bg-blue-950/70 dark:text-blue-300">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Cyber Foundations Lab · Learn Cybersecurity by Doing
            </div>
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
              Cyber Security Foundations
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
              Eight short, hands-on interactive labs built for absolute beginners. No Linux
              experience needed — click, drag, inspect, and experiment safely right in your browser.
              Every lab takes just <strong>5–10 minutes</strong>.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link href="/labs/lab-01">
                <Button size="lg">
                  <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                  Start Learning
                </Button>
              </Link>
              {hasStarted && (
                <Link href={`/labs/${continueLab.id}`}>
                  <Button variant="secondary" size="lg">
                    Continue Lab {continueLab.number}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </Link>
              )}
              <Link href="/docs">
                <Button variant="outline" size="lg">
                  Student Guide
                </Button>
              </Link>
            </div>

            <div className="mt-5 flex flex-wrap gap-3 text-xs font-semibold text-slate-600 dark:text-slate-300">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 dark:bg-slate-800">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                Zero login or database
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 dark:bg-slate-800">
                <Terminal className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
                GUI-first + optional terminal
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 dark:bg-slate-800">
                <Award className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                Local PDF certificate
              </span>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center">
            <div className="relative flex flex-col items-center rounded-3xl border-2 border-blue-200 border-b-4 bg-blue-50/90 p-6 text-center dark:border-blue-800 dark:bg-blue-950/40">
              <ByteMascot mood={completedCount === 8 ? 'celebrating' : 'happy'} size={130} />
              <div className="mt-3 max-w-[230px] rounded-2xl border-2 border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-xs dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                {completedCount === 8
                  ? 'Amazing! Ready for the Junior Security Analyst assessment?'
                  : completedCount > 0
                    ? `Nice work! ${completedCount} of 8 labs done — keep exploring!`
                    : "Hi, I'm Byte! Pick any lab below and I'll guide you step by step."}
              </div>
            </div>
          </div>
        </div>

        {/* Live Progress Summary Strip */}
        <div className="mt-8 grid gap-4 border-t-2 border-slate-200 pt-6 sm:grid-cols-2 lg:grid-cols-4 dark:border-slate-800">
          <div className="rounded-2xl border-2 border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/70">
            <p className="text-xs font-bold tracking-wide text-slate-500 uppercase dark:text-slate-400">
              Overall Progress
            </p>
            <p className="font-display mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
              {overallPct}%
            </p>
            <Progress value={overallPct} className="mt-2" label="Overall course progress" />
          </div>

          <div className="rounded-2xl border-2 border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/70">
            <p className="text-xs font-bold tracking-wide text-slate-500 uppercase dark:text-slate-400">
              Completed Labs
            </p>
            <p className="font-display mt-1 text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
              {completedCount} / {LAB_CONFIGS.length}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              All labs open — learn in any order
            </p>
          </div>

          <div className="rounded-2xl border-2 border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/70">
            <p className="text-xs font-bold tracking-wide text-slate-500 uppercase dark:text-slate-400">
              Total XP Earned
            </p>
            <p className="font-display mt-1 flex items-center gap-1.5 text-2xl font-extrabold text-amber-600 dark:text-amber-400">
              <Zap className="h-5 w-5 fill-amber-500 text-amber-500" aria-hidden="true" />
              {hydrated ? totalXp : 0} / {totalLabXp}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              100 XP per lab · never lose XP
            </p>
          </div>

          <div className="rounded-2xl border-2 border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/70">
            <p className="text-xs font-bold tracking-wide text-slate-500 uppercase dark:text-slate-400">
              Estimated Remaining
            </p>
            <p className="font-display mt-1 flex items-center gap-1.5 text-2xl font-extrabold text-blue-600 dark:text-blue-400">
              <Clock className="h-5 w-5" aria-hidden="true" />
              {formatMinutes(remainingMinutes)}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Plus 10 min final assessment
            </p>
          </div>
        </div>
      </section>

      {/* Open Learning Roadmap */}
      <section className="mt-10" aria-labelledby="roadmap-heading">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2
              id="roadmap-heading"
              className="font-display text-2xl font-extrabold text-slate-900 dark:text-white"
            >
              Course Roadmap
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Every module is unlocked right away — jump into any topic below.
            </p>
          </div>
          <Link
            href="/dashboard"
            className="font-display text-sm font-extrabold text-blue-600 hover:underline dark:text-blue-400"
          >
            View detailed progress →
          </Link>
        </div>

        <div className="card-chunky overflow-x-auto p-4">
          <div className="flex min-w-max items-center gap-2">
            {LAB_CONFIGS.map((lab, idx) => {
              const done = hydrated && labsState[lab.id]?.completed;
              return (
                <div key={lab.id} className="flex items-center gap-2">
                  <Link
                    href={`/labs/${lab.id}`}
                    className={cn(
                      'flex flex-col items-center rounded-2xl border-2 px-3.5 py-2.5 text-center transition-transform hover:-translate-y-0.5',
                      done
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                    )}
                  >
                    <span className="font-display flex items-center gap-1 text-xs font-extrabold">
                      {done && <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
                      Lab {lab.number}
                    </span>
                    <span className="mt-0.5 text-[11px] font-semibold opacity-80">
                      {lab.shortTitle}
                    </span>
                  </Link>
                  {idx < LAB_CONFIGS.length - 1 && (
                    <span className="h-0.5 w-3 rounded bg-slate-300 dark:bg-slate-700" aria-hidden="true" />
                  )}
                </div>
              );
            })}
            <span className="h-0.5 w-3 rounded bg-slate-300 dark:bg-slate-700" aria-hidden="true" />
            <Link
              href="/assessment"
              className={cn(
                'flex flex-col items-center rounded-2xl border-2 px-4 py-2.5 text-center transition-transform hover:-translate-y-0.5',
                passedAssessment
                  ? 'border-emerald-400 bg-emerald-100 text-emerald-900 dark:border-emerald-600 dark:bg-emerald-950 dark:text-emerald-200'
                  : 'border-amber-300 bg-amber-50 text-amber-900 hover:border-amber-400 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-200'
              )}
            >
              <span className="font-display flex items-center gap-1 text-xs font-extrabold">
                <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                Final
              </span>
              <span className="mt-0.5 text-[11px] font-semibold opacity-80">Assessment</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Eight Interactive Lab Cards */}
      <section className="mt-10" aria-labelledby="labs-heading">
        <div className="mb-5">
          <h2
            id="labs-heading"
            className="font-display text-2xl font-extrabold text-slate-900 dark:text-white"
          >
            8 Interactive Labs
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Hands-on activities with instant feedback, Byte hints, and quick checks.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {LAB_CONFIGS.map((lab) => {
            const Icon = ICON_MAP[lab.iconName];
            const prog = hydrated ? labsState[lab.id] : undefined;
            const completed = Boolean(prog?.completed);
            const inProgress = Boolean(!completed && prog?.lastVisitedAt);

            return (
              <article
                key={lab.id}
                className="card-chunky-interactive flex h-full flex-col p-5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div
                    className={cn(
                      'flex h-12 w-12 items-center justify-center rounded-2xl border-2',
                      ACCENT_MAP[lab.accentColor]
                    )}
                  >
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <Badge variant="neutral">Lab {lab.number}</Badge>
                    {completed ? (
                      <Badge variant="success">
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        Done
                      </Badge>
                    ) : inProgress ? (
                      <Badge variant="warning">In Progress</Badge>
                    ) : null}
                  </div>
                </div>

                <h3 className="font-display mt-4 text-lg leading-snug font-extrabold text-slate-900 dark:text-white">
                  {lab.title}
                </h3>
                <p className="mt-1 text-xs font-bold text-blue-600 dark:text-blue-400">
                  {lab.topic}
                </p>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {lab.description}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300">
                  <span className="rounded-lg bg-slate-100 px-2 py-1 dark:bg-slate-800">
                    {lab.difficulty}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 dark:bg-slate-800">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {lab.estimatedMinutes} min
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2 py-1 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                    <Zap className="h-3 w-3 fill-amber-500 text-amber-500" aria-hidden="true" />
                    {lab.xpReward} XP
                  </span>
                </div>

                <div className="mt-4">
                  <Link href={`/labs/${lab.id}`} className="block">
                    <Button
                      variant={completed ? 'success' : 'default'}
                      className="w-full"
                    >
                      {completed ? (
                        <>
                          <RotateCcw className="h-4 w-4" aria-hidden="true" />
                          Replay Lab
                        </>
                      ) : inProgress ? (
                        <>
                          Resume Lab
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </>
                      ) : (
                        <>
                          Start Lab
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </>
                      )}
                    </Button>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Final Assessment Card */}
      <section className="mt-10" aria-labelledby="assessment-heading">
        <div className="card-chunky border-amber-300 bg-amber-50/70 p-6 sm:p-8 dark:border-amber-800 dark:bg-amber-950/25">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="flex items-start gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border-2 border-amber-400 border-b-4 bg-amber-100 text-amber-700 dark:border-amber-700 dark:bg-amber-900/50 dark:text-amber-300">
                <GraduationCap className="h-8 w-8" aria-hidden="true" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="warning">Final Challenge</Badge>
                  <Badge variant="neutral">10 min · 100 marks · 70% to pass</Badge>
                  {bestAssessment !== null && (
                    <Badge variant={passedAssessment ? 'success' : 'danger'}>
                      Best: {bestAssessment}/100
                    </Badge>
                  )}
                </div>
                <h2
                  id="assessment-heading"
                  className="font-display mt-2 text-2xl font-extrabold text-slate-900 dark:text-white"
                >
                  Junior Security Analyst Assessment
                </h2>
                <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  Put everything together in 7 live, randomized mini-tasks covering permissions,
                  integrity, availability, phishing, malware, risk scoring, and backup recovery.
                  Choose timed mode or untimed accessibility mode and download your local PDF
                  certificate!
                </p>
              </div>
            </div>

            <Link href="/assessment" className="shrink-0">
              <Button variant="warning" size="lg">
                <Trophy className="h-4 w-4" aria-hidden="true" />
                {passedAssessment ? 'Retake & Certificate' : 'Take Assessment'}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Achievements Section */}
      <section className="mt-10" aria-labelledby="badges-heading">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2
              id="badges-heading"
              className="font-display text-2xl font-extrabold text-slate-900 dark:text-white"
            >
              Achievement Badges
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {hydrated ? unlocked.length : 0} of {ACHIEVEMENTS.length} badges unlocked
            </p>
          </div>
          <Link
            href="/dashboard"
            className="font-display text-sm font-extrabold text-blue-600 hover:underline dark:text-blue-400"
          >
            Open Dashboard →
          </Link>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {ACHIEVEMENTS.map((badge) => {
            const Icon = BADGE_ICON_MAP[badge.icon];
            const earned = hydrated && unlocked.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={cn(
                  'card-chunky flex flex-col items-center p-4 text-center',
                  earned
                    ? 'border-emerald-300 bg-emerald-50/70 dark:border-emerald-800 dark:bg-emerald-950/30'
                    : 'opacity-70'
                )}
              >
                <div
                  className={cn(
                    'flex h-12 w-12 items-center justify-center rounded-2xl border-2',
                    earned
                      ? 'border-emerald-400 bg-emerald-100 text-emerald-700 dark:border-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300'
                      : 'border-slate-200 bg-slate-100 text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-500'
                  )}
                >
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="font-display mt-2.5 text-sm leading-tight font-extrabold text-slate-900 dark:text-white">
                  {badge.title}
                </h3>
                <p className="mt-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {earned ? 'Unlocked!' : badge.requirementText}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
