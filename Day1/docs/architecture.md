# Architecture

![Cyber Foundations Lab Architecture](../assets/diagrams/architecture.svg)

## High-Level Layers

1. **Next.js App Router Pages (`src/app/`)**:
   - `/` — Homepage with hero, live progress summary, open roadmap, 8 lab cards, assessment spotlight, and achievements.
   - `/labs/[slug]` — Dynamic 35/65 workspace hosting Labs 01–08.
   - `/assessment` — Junior Security Analyst Final Assessment + local PDF certificate download.
   - `/dashboard` — Recharts mastery chart, history, achievements, JSON/CSV export, confirmed reset.
   - `/docs/[[...slug]]` — Searchable student-only Markdown documentation portal.
   - `/api/health` — Lightweight JSON health probe for Docker, Kubernetes, and Cloud Run.
2. **Reusable Lab Engine (`src/engine/`, `src/components/labs/`)**:
   - Zod-validated `config.json` per lab (`src/labs/lab-XX/config.json`).
   - Shared `LabShell`, `InstructionPanel`, `HintSystem`, `QuizEngine`, `CompletionModal`.
   - Pure, testable `grading-engine.ts`, `achievement-system.ts`, `assessment-engine.ts`.
3. **Browser-Contained Simulations (`src/components/simulations/`)**:
   - `VirtualDesktop`, `VirtualFileManager`, `PermissionEditor`, `ChecksumVerifier`, `ServiceManager`, `SimulatedBrowser`, `InteractiveOffice`, `RiskMatrix`, `MatchingGame`, `EmailSimulator`, `BackupManager`, `SimulatedTerminal`.
4. **Live-Synced State & Storage**:
   - Single source of truth for GUI and Terminal inside Labs 01–03.
   - Pure-TypeScript SHA-256 fallback (`src/lib/crypto.ts`) alongside Web Crypto API for plain HTTP compatibility.
   - Anonymous `localStorage` persistence via Zustand (`cyber-foundations-progress-v1`).
5. **Hard Security Boundaries**:
   - Zero host shell execution, zero `eval`, zero external database.
   - `docs/instructor-guide/` is strictly excluded from `src/content/docs-manifest.ts` and the Next.js bundle.
   - `killercoda/` scripts run independently inside `/tmp/cyber-lab-*` only when an instructor or learner chooses to invoke them.
