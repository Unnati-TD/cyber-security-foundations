# Lab Engine

Each lab is defined declaratively in `src/labs/lab-XX/config.json` and validated at import time using `validateLabConfig()` (`src/engine/lab-schema.ts`).

Required fields include: `id`, `number`, `title`, `shortTitle`, `topic`, `description`, `difficulty`, `estimatedMinutes` (max 10), `xpReward`, `hasTerminal`, `iconName`, `accentColor`, `learningObjectives`, `prerequisites`, `scenario`, `whatHappened`, `realWorldApplication`, `keyTakeaways`, `initialState`, `steps`, `hints`, `validationRules`, `successConditions`, `quiz` (2–4 MCQs), and `explanations`.

`LabShell` handles:
1. Starting/resuming lab progress in Zustand.
2. Responsive 35/65 desktop split and mobile `Instructions | Lab Activity` toggle.
3. Optional `Visual Mode | Terminal Mode | Side-by-Side` tabs for terminal-enabled labs.
4. Automatic hand-off to `QuizEngine` once `gradingResult.passed` is true.
5. One-time XP award + badge unlocks + `CompletionModal`.
