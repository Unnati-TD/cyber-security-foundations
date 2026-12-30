# Task Checklist — Cyber Foundations Lab

## Phase 1 — Foundation, Design System & Home Shell
- [x] Initialize Git repository (`main` branch) and add `.gitignore`, `.env.example`, `LICENSE`
- [x] Install compatible dependencies & commit `package-lock.json`
- [x] Configure Tailwind v4, `@fontsource` offline fonts, light/dark theme tokens, tactile 3D buttons, reduced motion
- [x] Build Byte mascot SVG (4 moods), brand logo, UI primitives (`src/components/ui/*`)
- [x] Build Zustand persisted progress store (`localStorage` v1, SSR-safe, dedup XP, zero XP loss)
- [x] Build TopNav, ThemeToggle, Footer, Home Page (`/`), and `GET /api/health`
- [x] Commit Phase 1 (`84f6745`)

## Phase 2 — Reusable Lab Engine & Terminal
- [x] Define TypeScript types (`src/types/lab.ts`) & Zod schemas (`src/engine/lab-schema.ts`)
- [x] Implement `src/lib/crypto.ts` (Web Crypto SHA-256 + pure-TS fallback)
- [x] Implement `src/engine/achievement-system.ts` (10 badges)
- [x] Implement `src/engine/grading-engine.ts` (pure evaluators for all 8 labs + MCQs)
- [x] Implement `src/engine/terminal-interpreter.ts` (strict allowlist interpreter)
- [x] Build `LabShell`, `InstructionPanel`, `StepIndicator`, `HintSystem`, `QuizEngine`, `CompletionModal`, `SimulatedTerminal`
- [x] Commit Phase 2 (`d7b0306`)

## Phase 3 — CIA Triad Labs (01–03)
- [x] Lab 01: Who Can Read My Secret? (`VirtualDesktop`, `VirtualFileManager`, `PermissionEditor`, live terminal sync)
- [x] Lab 02: Has My File Been Changed? (`ChecksumVerifier`, text editor, baseline compare, diff highlights, restore, live terminal sync)
- [x] Lab 03: Why Is My Website Down? (`SimulatedBrowser` animated packets, `ServiceManager`, dependency diagram, restart sim, live terminal sync)
- [x] Commit Phase 3 (`9d2cf5d`)

## Phase 4 — Threats, Vulnerabilities & Risk Labs (04–05)
- [x] Lab 04: Spot the Security Risk (`InteractiveOffice` SVG with 8 risks, generous hit boxes, zoom, accessible list, Threat/Vulnerability/Risk matching)
- [x] Lab 05: Which Risk Should We Fix First? (5×5 `RiskMatrix`, sliders, drag-and-drop + move buttons, preventive actions)
- [x] Commit Phase 4 (`225a860`)

## Phase 5 — Malware, Phishing & Ransomware Labs (06–08)
- [x] Lab 06: Guess the Malware (`MatchingGame`, 7 categories, flip/drag/click-to-match, retry wrong answers)
- [x] Lab 07: Can You Spot the Fake Email? (`EmailSimulator`, 12 `.example` emails, 3 phishing + 2 legit draw, folders, search, headers, link preview, highlight red flags, investigation report)
- [x] Lab 08: Recover Your Locked Files (`BackupManager`, 9-step sequence, virtual `.locked` files, progress bar, before/after, 3-2-1 strategy)
- [x] Commit Phase 5 (`271a305`)

## Phase 6 — Final Assessment, PDF Certificate & Progress Dashboard
- [x] Implement `src/engine/assessment-engine.ts` (randomized 100-mark compact exam)
- [x] Implement `src/engine/certificate-pdf.ts` (`pdf-lib` local PDF certificate)
- [x] Build `/assessment` page (timed + untimed accessibility mode, live mini-tasks, results breakdown, retry, certificate download)
- [x] Build `/dashboard` page (KPIs, Recharts topic chart, badges, history, JSON/CSV safe export, confirmed reset)
- [x] Commit Phase 6 (`ac4e628`)

## Phase 7 — Documentation Portal, Full Docs Suite & Killercoda
- [x] Build allowlisted student-only `/docs` portal (search, sidebar, TOC, prev/next, inline knowledge check) — excluding `docs/instructor-guide/`
- [x] Write root docs (`README.md`, `CONTRIBUTING.md`, `SECURITY.md`, `CHANGELOG.md`)
- [x] Write top-level `docs/*.md`, `docs/student-guide/*.md` (all 10), `docs/instructor-guide/*.md` (all 8, repo-only), `docs/developer-guide/*.md` (all 7), `docs/deployment/*.md` (all 6)
- [x] Add custom SVG diagrams in `docs/assets/diagrams/` (copied to `public/diagrams/`) and companion `killercoda/` scripts
- [x] Commit Phase 7 (`6602e81`)

## Phase 8 — Docker, Kubernetes & CI/CD
- [x] Write multi-stage non-root `Dockerfile`, `docker-compose.yml`, `.dockerignore`
- [x] Write `deploy/kubernetes/` manifests (`namespace`, `deployment`, `service`, `ingress`)
- [x] Write `.github/workflows/ci.yml`, `docker-build.yml`, and `.github/ISSUE_TEMPLATE/*`
- [x] Validate YAML syntax (`js-yaml`) and shell script syntax (`bash -n`)
- [x] Commit Phase 8 (`20c502d`)

## Phase 9 — Testing, Screenshots & Visual QA
- [x] Write & pass Vitest unit & integration tests (3/3 files, 29/29 tests passing)
- [x] Write & pass Playwright E2E tests completing all 8 labs, Final Assessment, PDF download, Dashboard, `/docs` + 404 isolation, mobile, dark mode (4/4 passing)
- [x] Capture 17 real screenshots into `docs/assets/screenshots/` and `public/screenshots/` and embed into `README.md` and `docs/student-guide/`
- [x] Visually inspect screenshots, fix UX/layout bugs (Course Roadmap grid, Lab 04 SVG hit boxes & text fit, Lab 07 mobile folders & quick jumper, mobile scroll bar)
- [ ] Local `docker build` / `docker compose up` execution (unavailable in this environment — `docker` CLI not installed; Dockerfile/Compose/K8s/CI YAML validated statically)
- [x] Final Phase 9 commit
