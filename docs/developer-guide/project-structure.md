# Project Structure

```text
cyber-security-foundations/
├── .github/workflows/       # CI & Docker build pipelines
├── deploy/kubernetes/       # Namespace, Deployment, ClusterIP Service, optional Ingress
├── docs/
│   ├── student-guide/       # Served in /docs portal
│   ├── instructor-guide/    # REPO-ONLY (strictly excluded from /docs)
│   ├── developer-guide/
│   ├── deployment/
│   └── assets/{screenshots,diagrams}/
├── killercoda/              # Optional safe /tmp/cyber-lab-* scripts for real Linux
├── public/{illustrations,icons,assets,screenshots,diagrams}/
├── src/
│   ├── app/                 # Next.js App Router pages & /api/health
│   ├── components/
│   │   ├── ui/              # Tactile classroom primitives + Byte mascot
│   │   ├── layout/          # TopNav, Footer, ThemeProvider, ThemeToggle, BrandLogo
│   │   ├── labs/            # LabShell, InstructionPanel, StepIndicator, HintSystem, QuizEngine, CompletionModal
│   │   ├── simulations/     # 12 reusable sandbox simulators
│   │   └── docs/            # Student documentation portal shell
│   ├── content/             # Strict student-only docs allowlist manifest
│   ├── engine/              # LabSchema, GradingEngine, TerminalInterpreter, AchievementSystem, AssessmentEngine, CertificatePDF
│   ├── hooks/               # useHydrated, useMediaQuery
│   ├── labs/lab-01..08/     # config.json, data.ts, lab-XX-view.tsx
│   ├── lib/                 # crypto.ts, docs.ts, docs-utils.ts, export.ts, utils.ts
│   ├── store/               # Zustand persisted progress store
│   └── types/               # Shared TypeScript interfaces
└── tests/{unit,integration,e2e}/
```

**Design Adjustment**: Lab configurations live as validated `.json` files (rather than `.yaml`) so Next.js client/server bundles and Vitest import them with zero extra bundler loaders. `docs/` Markdown files are read through an explicit allowlist in `src/content/docs-manifest.ts`.
