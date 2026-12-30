# Creating New Labs

Adding a new lab (for example `lab-09`) takes 5 small steps:

1. Create `src/labs/lab-09/config.json` matching `LabConfigSchema` (`src/engine/lab-schema.ts`).
2. Add initial state factory in `src/labs/lab-09/data.ts` and pure evaluator `gradeLab09()` in `src/engine/grading-engine.ts`.
3. Create `src/labs/lab-09/lab-09-view.tsx` wrapping your simulation component inside `<LabShell>`.
4. Register the new slug in:
   - `src/types/lab.ts` (`LabSlug`) & `src/engine/lab-schema.ts`
   - `src/labs/index.ts` (`LAB_CONFIGS`)
   - `src/components/labs/lab-page-client.tsx`
   - `src/store/progress-store.ts` (`ALL_LAB_SLUGS`)
5. Add unit/E2E tests and a student guide in `docs/student-guide/` (plus register it in `src/content/docs-manifest.ts`).

Run `npm run typecheck && npm test && npm run build` to verify Zod validation and static generation.
