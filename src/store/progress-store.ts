'use client';

import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';
import type { AssessmentAttempt, HistoryEntry, LabProgress, LabSlug } from '@/types/lab';
import { ACHIEVEMENTS, evaluateUnlockedAchievements } from '@/engine/achievement-system';

export const PROGRESS_STORAGE_KEY = 'cyber-foundations-progress-v1';

export const ALL_LAB_SLUGS: LabSlug[] = [
  'lab-01',
  'lab-02',
  'lab-03',
  'lab-04',
  'lab-05',
  'lab-06',
  'lab-07',
  'lab-08',
];

export const DEFAULT_LAB_PROGRESS: LabProgress = {
  completed: false,
  handsOnPassed: false,
  quizPassed: false,
  xpEarned: 0,
  bestQuizScore: 0,
  attempts: 0,
  hintsUsed: 0,
  currentStepIndex: 0,
};

function createEmptyLabs(): Record<LabSlug, LabProgress> {
  return {
    'lab-01': { ...DEFAULT_LAB_PROGRESS },
    'lab-02': { ...DEFAULT_LAB_PROGRESS },
    'lab-03': { ...DEFAULT_LAB_PROGRESS },
    'lab-04': { ...DEFAULT_LAB_PROGRESS },
    'lab-05': { ...DEFAULT_LAB_PROGRESS },
    'lab-06': { ...DEFAULT_LAB_PROGRESS },
    'lab-07': { ...DEFAULT_LAB_PROGRESS },
    'lab-08': { ...DEFAULT_LAB_PROGRESS },
  };
}

const memoryFallback = new Map<string, string>();

const safeStorage: StateStorage = {
  getItem: (name: string) => {
    if (typeof window === 'undefined') return null;
    try {
      return window.localStorage.getItem(name);
    } catch {
      return memoryFallback.get(name) ?? null;
    }
  },
  setItem: (name: string, value: string) => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(name, value);
    } catch {
      memoryFallback.set(name, value);
    }
  },
  removeItem: (name: string) => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.removeItem(name);
    } catch {
      memoryFallback.delete(name);
    }
  },
};

export type ThemePreference = 'light' | 'dark' | 'system';

export interface ProgressState {
  version: number;
  labs: Record<LabSlug, LabProgress>;
  totalXp: number;
  unlockedAchievements: string[];
  assessmentAttempts: AssessmentAttempt[];
  history: HistoryEntry[];
  theme: ThemePreference;

  // Actions
  markLabStarted: (slug: LabSlug, title: string) => void;
  setLabStep: (slug: LabSlug, stepIndex: number) => void;
  recordHintUsed: (slug: LabSlug) => void;
  markHandsOnPassed: (slug: LabSlug) => void;
  completeLabQuiz: (
    slug: LabSlug,
    labTitle: string,
    score: number,
    maxScore: number,
    xpReward: number
  ) => { newlyCompleted: boolean; xpAdded: number; newlyUnlocked: string[] };
  resetSingleLab: (slug: LabSlug) => void;
  recordAssessmentAttempt: (attempt: AssessmentAttempt) => { newlyUnlocked: string[] };
  setTheme: (theme: ThemePreference) => void;
  resetAllProgress: () => void;
}

function makeHistoryId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export const useProgressStore = create<ProgressState>()(
  persist(
    (set, get) => ({
      version: 1,
      labs: createEmptyLabs(),
      totalXp: 0,
      unlockedAchievements: [],
      assessmentAttempts: [],
      history: [],
      theme: 'light',

      markLabStarted: (slug, title) => {
        set((state) => {
          const prev = state.labs[slug] ?? { ...DEFAULT_LAB_PROGRESS };
          const alreadyVisited = Boolean(prev.lastVisitedAt);
          const now = new Date().toISOString();
          return {
            labs: {
              ...state.labs,
              [slug]: {
                ...prev,
                attempts: alreadyVisited ? prev.attempts : prev.attempts + 1,
                lastVisitedAt: now,
              },
            },
            history: alreadyVisited
              ? state.history
              : [
                  {
                    id: makeHistoryId('start'),
                    timestamp: now,
                    type: 'lab_started' as const,
                    title: `Started ${slug.toUpperCase()}`,
                    detail: title,
                  },
                  ...state.history,
                ].slice(0, 60),
          };
        });
      },

      setLabStep: (slug, stepIndex) => {
        set((state) => {
          const prev = state.labs[slug] ?? { ...DEFAULT_LAB_PROGRESS };
          return {
            labs: {
              ...state.labs,
              [slug]: {
                ...prev,
                currentStepIndex: Math.max(0, stepIndex),
                lastVisitedAt: new Date().toISOString(),
              },
            },
          };
        });
      },

      recordHintUsed: (slug) => {
        set((state) => {
          const prev = state.labs[slug] ?? { ...DEFAULT_LAB_PROGRESS };
          return {
            labs: {
              ...state.labs,
              [slug]: {
                ...prev,
                hintsUsed: prev.hintsUsed + 1,
              },
            },
          };
        });
      },

      markHandsOnPassed: (slug) => {
        set((state) => {
          const prev = state.labs[slug] ?? { ...DEFAULT_LAB_PROGRESS };
          return {
            labs: {
              ...state.labs,
              [slug]: {
                ...prev,
                handsOnPassed: true,
                lastVisitedAt: new Date().toISOString(),
              },
            },
          };
        });
      },

      completeLabQuiz: (slug, labTitle, score, maxScore, xpReward) => {
        const current = get();
        const prev = current.labs[slug] ?? { ...DEFAULT_LAB_PROGRESS };
        const pct = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;
        const quizPassed = score === maxScore;
        const now = new Date().toISOString();

        // Students must never lose XP or earn duplicate XP from repeating a completed lab.
        const shouldComplete = quizPassed;
        const newlyCompleted = shouldComplete && !prev.completed;
        const xpAdded = newlyCompleted ? xpReward : 0;
        const nextBestScore = Math.max(prev.bestQuizScore, pct);

        const nextLabs: Record<LabSlug, LabProgress> = {
          ...current.labs,
          [slug]: {
            ...prev,
            handsOnPassed: prev.handsOnPassed || shouldComplete,
            quizPassed: prev.quizPassed || quizPassed,
            completed: prev.completed || shouldComplete,
            xpEarned: prev.xpEarned + xpAdded,
            bestQuizScore: nextBestScore,
            completedAt: prev.completedAt ?? (shouldComplete ? now : undefined),
            lastVisitedAt: now,
          },
        };

        const evaluated = evaluateUnlockedAchievements(nextLabs, current.assessmentAttempts);
        const mergedUnlocked = Array.from(new Set([...current.unlockedAchievements, ...evaluated]));
        const newlyUnlocked = mergedUnlocked.filter(
          (id) => !current.unlockedAchievements.includes(id)
        );

        const newEntries: HistoryEntry[] = [];
        if (newlyCompleted) {
          newEntries.push({
            id: makeHistoryId('complete'),
            timestamp: now,
            type: 'lab_completed',
            title: `Completed ${slug.toUpperCase()}`,
            detail: `${labTitle} (${pct}% Quick Check)`,
            xpDelta: xpAdded,
          });
        } else if (quizPassed) {
          newEntries.push({
            id: makeHistoryId('retry'),
            timestamp: now,
            type: 'quiz_passed',
            title: `Reviewed ${slug.toUpperCase()}`,
            detail: `${labTitle} — already earned XP`,
            xpDelta: 0,
          });
        }

        for (const badgeId of newlyUnlocked) {
          const def = ACHIEVEMENTS.find((a) => a.id === badgeId);
          newEntries.push({
            id: makeHistoryId('badge'),
            timestamp: now,
            type: 'badge_unlocked',
            title: 'Badge Unlocked',
            detail: def ? def.title : badgeId,
          });
        }

        set({
          labs: nextLabs,
          totalXp: current.totalXp + xpAdded,
          unlockedAchievements: mergedUnlocked,
          history: [...newEntries.reverse(), ...current.history].slice(0, 60),
        });

        return { newlyCompleted, xpAdded, newlyUnlocked };
      },

      resetSingleLab: (slug) => {
        set((state) => {
          const prev = state.labs[slug] ?? { ...DEFAULT_LAB_PROGRESS };
          // Keep earned XP, completion status, and best quiz score when replaying a lab!
          return {
            labs: {
              ...state.labs,
              [slug]: {
                ...prev,
                currentStepIndex: 0,
                lastVisitedAt: new Date().toISOString(),
              },
            },
          };
        });
      },

      recordAssessmentAttempt: (attempt) => {
        const current = get();
        const nextAttempts = [attempt, ...current.assessmentAttempts].slice(0, 25);
        const evaluated = evaluateUnlockedAchievements(current.labs, nextAttempts);
        const mergedUnlocked = Array.from(new Set([...current.unlockedAchievements, ...evaluated]));
        const newlyUnlocked = mergedUnlocked.filter(
          (id) => !current.unlockedAchievements.includes(id)
        );
        const now = new Date().toISOString();
        const entries: HistoryEntry[] = [
          {
            id: makeHistoryId('assess'),
            timestamp: now,
            type: 'assessment_completed',
            title: attempt.passed ? 'Passed Final Assessment' : 'Final Assessment Attempt',
            detail: `Score: ${attempt.totalScore}/${attempt.maxScore} (${attempt.mode})`,
          },
        ];
        for (const badgeId of newlyUnlocked) {
          const def = ACHIEVEMENTS.find((a) => a.id === badgeId);
          entries.push({
            id: makeHistoryId('badge'),
            timestamp: now,
            type: 'badge_unlocked',
            title: 'Badge Unlocked',
            detail: def ? def.title : badgeId,
          });
        }
        set({
          assessmentAttempts: nextAttempts,
          unlockedAchievements: mergedUnlocked,
          history: [...entries.reverse(), ...current.history].slice(0, 60),
        });
        return { newlyUnlocked };
      },

      setTheme: (theme) => set({ theme }),

      resetAllProgress: () =>
        set({
          labs: createEmptyLabs(),
          totalXp: 0,
          unlockedAchievements: [],
          assessmentAttempts: [],
          history: [],
        }),
    }),
    {
      name: PROGRESS_STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => safeStorage),
      partialize: (state) => ({
        version: state.version,
        labs: state.labs,
        totalXp: state.totalXp,
        unlockedAchievements: state.unlockedAchievements,
        assessmentAttempts: state.assessmentAttempts,
        history: state.history,
        theme: state.theme,
      }),
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<ProgressState>;
        const mergedLabs = createEmptyLabs();
        if (p.labs && typeof p.labs === 'object') {
          for (const slug of ALL_LAB_SLUGS) {
            if (p.labs[slug]) {
              mergedLabs[slug] = {
                ...DEFAULT_LAB_PROGRESS,
                ...p.labs[slug],
              };
            }
          }
        }
        const safeTotalXp =
          typeof p.totalXp === 'number' && Number.isFinite(p.totalXp) && p.totalXp >= 0
            ? p.totalXp
            : Object.values(mergedLabs).reduce((sum, l) => sum + (l.xpEarned || 0), 0);
        return {
          ...current,
          labs: mergedLabs,
          totalXp: safeTotalXp,
          unlockedAchievements: Array.isArray(p.unlockedAchievements) ? p.unlockedAchievements : [],
          assessmentAttempts: Array.isArray(p.assessmentAttempts) ? p.assessmentAttempts : [],
          history: Array.isArray(p.history) ? p.history : [],
          theme: p.theme === 'dark' || p.theme === 'system' ? p.theme : 'light',
        };
      },
    }
  )
);

export function getMaxLabXp(): number {
  return 800;
}
