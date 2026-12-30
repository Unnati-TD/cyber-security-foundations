# Task Checklist — Cyber Foundations Lab

## Phase 1 — Foundation, Design System & Home Shell
- [ ] Initialize Git repository (`main` branch) and add `.gitignore`, `.env.example`, `LICENSE`
- [ ] Install compatible dependencies & commit `package-lock.json`
- [ ] Configure Tailwind v4, `@fontsource` offline fonts, light/dark theme tokens, tactile 3D buttons, reduced motion
- [ ] Build Byte mascot SVG (4 moods), brand logo, UI primitives (`src/components/ui/*`)
- [ ] Build Zustand persisted progress store (`localStorage` v1, SSR-safe, dedup XP, zero XP loss)
- [ ] Build TopNav, ThemeToggle, Footer, Home Page (`/`), and `GET /api/health`
- [ ] Commit Phase 1

## Phase 2 — Reusable Lab Engine & Terminal
- [ ] Define TypeScript types (`src/types/lab.ts`) & Zod schemas (`src/engine/lab-schema.ts`)
- [ ] Implement `src/lib/crypto.ts` (Web Crypto SHA-256 + pure-TS fallback)
- [ ] Implement `src/engine/achievement-system.ts` (10 badges)
- [ ] Implement `src/engine/grading-engine.ts` (pure evaluators for all 8 labs + MCQs)
- [ ] Implement `src/engine/terminal-interpreter.ts` (strict allowlist interpreter)
- [ ] Build `LabShell`, `InstructionPanel`, `StepIndicator`, `HintSystem`, `QuizEngine`, `CompletionModal`, `ModeToggle`, `SimulatedTerminal`
- [ ] Commit Phase 2

## Phase 3 — CIA Triad Labs (01–03)
- [ ] Lab 01: Who Can Read My Secret? (`VirtualDesktop`, `VirtualFileManager`, `PermissionEditor`, live terminal sync)
- [ ] Lab 02: Has My File Been Changed? (`ChecksumVerifier`, text editor, baseline compare, diff highlights, restore, live terminal sync)
- [ ] Lab 03: Why Is My Website Down? (`SimulatedBrowser` animated packets, `ServiceManager`, dependency diagram, restart sim, live terminal sync)
- [ ] Commit Phase 3

## Phase 4 — Threats, Vulnerabilities & Risk Labs (04–05)
- [ ] Lab 04: Spot the Security Risk (`InteractiveOffice` SVG with 8 risks, zoom, accessible list, Threat/Vulnerability/Risk matching)
- [ ] Lab 05: Which Risk Should We Fix First? (5×5 `RiskMatrix`, sliders, drag-and-drop + move buttons, preventive actions)
- [ ] Commit Phase 4

## Phase 5 — Malware, Phishing & Ransomware Labs (06–08)
- [ ] Lab 06: Guess the Malware (`MatchingGame`, 7 categories, flip/drag/click-to-match, retry wrong answers)
- [ ] Lab 07: Can You Spot the Fake Email? (`EmailSimulator`, 12 `.example` emails, 3 phishing + 2 legit draw, folders, search, headers, link preview, highlight red flags, investigation report)
- [ ] Lab 08: Recover Your Locked Files (`BackupManager`, 9-step sequence, virtual `.locked` files, progress bar, before/after, 3-2-1 strategy)
- [ ] Commit Phase 5

## Phase 6 — Final Assessment, PDF Certificate & Progress Dashboard
- [ ] Implement `src/engine/assessment-engine.ts` (randomized 100-mark compact exam)
- [ ] Implement `src/engine/certificate-pdf.ts` (`pdf-lib` local PDF certificate)
- [ ] Build `/assessment` page (timed + untimed accessibility mode, live mini-simulations, results breakdown, retry, certificate download)
- [ ] Build `/dashboard` page (KPIs, Recharts topic chart, badges, history, JSON/CSV safe export, confirmed reset)
- [ ] Commit Phase 6

## Phase 7 — Documentation Portal, Full Docs Suite & Killercoda
- [ ] Build allowlisted student-only `/docs` portal (search, sidebar, TOC, prev/next, inline knowledge check) — excluding `docs/instructor-guide/`
- [ ] Write root docs (`README.md`, `CONTRIBUTING.md`, `SECURITY.md`, `CHANGELOG.md`)
- [ ] Write top-level `docs/*.md`, `docs/student-guide/*.md` (all 10), `docs/instructor-guide/*.md` (all 8, repo-only), `docs/developer-guide/*.md` (all 7), `docs/deployment/*.md` (all 6)
- [ ] Add custom SVG diagrams in `docs/assets/diagrams/` and companion `killercoda/` scripts
- [ ] Commit Phase 7

## Phase 8 — Docker, Kubernetes & CI/CD
- [ ] Write multi-stage non-root `Dockerfile`, `docker-compose.yml`, `.dockerignore`
- [ ] Write `deploy/kubernetes/` manifests (`namespace`, `deployment`, `service`, `ingress`)
- [ ] Write `.github/workflows/ci.yml`, `docker-build.yml`, and `.github/ISSUE_TEMPLATE/*`
- [ ] Commit Phase 8

## Phase 9 — Testing, Screenshots & Visual QA
- [ ] Write & pass Vitest unit & integration tests (crypto, terminal, sync, grading, XP/dedup, achievements, store, assessment, PDF, export, docs isolation)
- [ ] Write & pass Playwright E2E tests completing all 8 labs, Final Assessment, PDF download, Dashboard, Docs, mobile, dark mode, keyboard nav
- [ ] Capture real screenshots into `docs/assets/screenshots/` and embed into `README.md` and `docs/student-guide/`
- [ ] Visually inspect screenshots, fix UX/layout bugs, re-run lint + typecheck + tests + build
- [ ] Report honest Docker limitation (if Docker CLI unavailable) & final summary
- [ ] Commit Phase 9
