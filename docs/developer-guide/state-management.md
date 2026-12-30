# State Management

Global progress state uses **Zustand** with `persist` middleware (`src/store/progress-store.ts`):

- Storage key: `cyber-foundations-progress-v1` (version `1`).
- SSR-safe storage wrapper falls back to an in-memory `Map` if `window` or `localStorage` is unavailable (e.g. private browsing restrictions).
- `completeLabQuiz()` prevents duplicate XP when replaying completed labs (`xpAdded = newlyCompleted ? xpReward : 0`) and never reduces earned XP.
- `resetSingleLab()` resets the simulation step index while keeping earned XP and completion history intact.
- `resetAllProgress()` clears everything only after explicit dialog confirmation on `/dashboard`.
- `useHydrated()` guards client-only numbers so SSR HTML matches initial client render with zero hydration warnings.
