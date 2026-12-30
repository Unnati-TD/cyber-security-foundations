# Changelog

All notable changes to **Cyber Foundations Lab** are documented here.

## [1.0.0] - 2026-12-30

### Added
- Playful gamified classroom design system with **Byte** shield mascot (4 SVG moods), tactile 3D buttons, light & dark modes, reduced motion support, and offline `@fontsource` fonts (Nunito, Inter, JetBrains Mono).
- Reusable Lab Engine (`LabShell`, `InstructionPanel`, `StepIndicator`, `HintSystem`, `QuizEngine`, `CompletionModal`, Zod-validated lab configs, `GradingEngine`, `AchievementSystem`).
- Restricted in-browser `SimulatedTerminal` live-synced with Labs 01–03 (`Visual Mode`, `Terminal Mode`, `Side-by-Side`).
- All 8 interactive labs:
  - Lab 01: Who Can Read My Secret? (Confidentiality)
  - Lab 02: Has My File Been Changed? (Integrity + real SHA-256 with pure-TS fallback)
  - Lab 03: Why Is My Website Down? (Availability + animated HTTP flow)
  - Lab 04: Spot the Security Risk (Original illustrated SVG office + Threat/Vulnerability/Risk matching)
  - Lab 05: Which Risk Should We Fix First? (5×5 Risk Matrix + sliders + drag/drop + accessible arrows)
  - Lab 06: Guess the Malware (7-category card flip, drag-and-drop, and click-to-match)
  - Lab 07: Can You Spot the Fake Email? (12 `.example` emails, folders, search, headers, link preview, highlighting, investigation report)
  - Lab 08: Recover Your Locked Files (9-step safe ransomware recovery + 3-2-1 backup strategy)
- Junior Security Analyst Final Assessment (100 marks, 70% pass, timed + untimed modes, randomized live tasks) and local PDF certificate generator (`pdf-lib`).
- Student Progress Dashboard with Recharts chart, 10 Achievement Badges, history timeline, JSON/CSV safe export, and confirmed reset.
- Searchable student-only `/docs` portal (strictly excluding `docs/instructor-guide/`).
- Complete documentation suite (root, student, instructor, developer, deployment) and optional `killercoda/` real-Linux companion scripts.
- Multi-stage non-root `Dockerfile`, `docker-compose.yml`, Kubernetes manifests, GitHub Actions CI & Docker build workflows.
- Vitest + React Testing Library unit/integration suite and Playwright end-to-end tests with real screenshots.
