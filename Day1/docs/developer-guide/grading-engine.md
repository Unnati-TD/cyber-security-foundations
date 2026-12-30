# Grading Engine

All grading functions in `src/engine/grading-engine.ts` are **pure TypeScript functions** returning a uniform `GradingResult`:

```ts
interface GradingResult {
  passed: boolean;
  score: number;
  maxScore: number;
  message: string;
  checklist: { label: string; done: boolean; detail?: string }[];
}
```

- `gradeLab01` — verifies Owner R+W, Group/Others none, and Alex denied after locking.
- `gradeLab02` — verifies baseline saved, tamper caught, original restored, and clean re-verification.
- `gradeLab03` — verifies failure observed, Nginx running, HTTP 200, auto-start enabled, and post-restart HTTP 200.
- `gradeLab04` — verifies ≥6/8 office risks discovered and Threat/Vulnerability/Risk matching passed.
- `gradeLab05` — verifies scores, non-increasing priority order (ties accepted in either order), and preventive controls.
- `gradeLab06` — verifies all 7 malware incident cards matched.
- `gradeLab07` — verifies all 5 emails classified, report submitted, ≥4/5 accurate, and ≥2 genuine warning signs spotted.
- `gradeLab08` — verifies full 9-step recovery sequence and all 4 recovered files opened.
- `gradeQuiz` — scores Quick Check MCQs with unlimited retries.
