# Project Implementation Plan — Cyber Foundations Lab

> Tagline: *Learn Cybersecurity by Doing.*

## Overview

Cyber Foundations Lab is an open-source, offline-capable, beginner-friendly interactive cybersecurity learning platform built with Next.js App Router, TypeScript, Tailwind CSS v4, shadcn/ui patterns, Framer Motion, Zustand, Recharts, React Markdown, and `pdf-lib`.

All 8 labs, the Final Assessment, progress tracking, and PDF certificate generation run 100% locally inside the student's browser with zero external databases, zero login requirements, zero arbitrary host shell execution, and zero real malware.

## Locked Design Decisions

1. **Brand & License**: `Cyber Foundations Lab` (MIT License). Neutral repository placeholders (`github.com/<your-username>/cyber-foundations-lab`, `ghcr.io/<your-org>/cyber-foundations-lab`).
2. **Open Progression**: All 8 labs and the Final Assessment are unlocked from day one with no prerequisite labels or gating.
3. **Visual Identity**: Playful gamified classroom — rounded chunky cards, tactile 3D-press buttons, clean white/slate light mode and calm deep-slate dark mode, cobalt blue primary, emerald/amber/red semantic states, reduced motion support, and **Byte**, an original cobalt-blue shield mascot SVG with 4 expressive moods (`happy`, `thinking`, `warning`, `celebrating`).
4. **Offline Fonts & Assets**: Bundle Nunito, Inter, and JetBrains Mono locally via `@fontsource`. Zero runtime network fetches for fonts or icons.
5. **Terminal & Real-Linux / Killercoda Support**: Browser-contained restricted command interpreter live-synced with GUI state for Labs 01–03 (`Visual Mode` default | `Terminal Mode` | wide `Side-by-Side`). Optional standalone `killercoda/` setup scripts let learners practice Labs 01–03 inside an isolated `/tmp/cyber-lab-*` directory on Ubuntu or Killercoda.
6. **Lab Completion & XP**: Verify hands-on task → complete 2–3 quick MCQs → award 100 XP (800 total lab XP), unlimited retries, zero XP loss, zero duplicate XP. 10 achievement badges.
7. **Storage & Privacy**: Strictly anonymous during labs (`localStorage` key `cyber-foundations-progress-v1`). Student name asked only when generating the local completion certificate PDF.
8. **Final Assessment**: 10 minutes (timed auto-submit OR untimed accessibility mode), 100 marks (`15/15/15/15/10/10/20`), 70% pass, compact live simulations reusing the lab engines with randomized variants, local PDF certificate.
9. **Instructor Isolation**: `docs/instructor-guide/` lives exclusively as repo Markdown and is never bundled, imported, or served by `/docs`.

## Phases

- **Phase 1**: Foundation, design system, Byte mascot, Home Page, `/api/health`.
- **Phase 2**: Reusable lab engine, Zod schemas, grading engine, achievement system, SHA-256 crypto with pure-TS fallback, restricted terminal interpreter, `SimulatedTerminal`.
- **Phase 3**: CIA Triad Labs — Lab 01 (Confidentiality), Lab 02 (Integrity), Lab 03 (Availability) with live GUI ↔ Terminal sync.
- **Phase 4**: Threats & Risk Labs — Lab 04 (Interactive SVG Office + matching) and Lab 05 (5×5 Risk Matrix + priority ordering + controls).
- **Phase 5**: Malware, Phishing & Ransomware Labs — Lab 06 (7-category Matching Game), Lab 07 (12-email `.example` Email Simulator), Lab 08 (9-step safe Ransomware Backup Recovery).
- **Phase 6**: Final Assessment (randomized compact live simulations), local PDF certificate (`pdf-lib`), and Progress Dashboard (Recharts, JSON/CSV export, confirmed reset).
- **Phase 7**: Searchable Student `/docs` portal (strictly excluding `docs/instructor-guide/`), full root & `docs/` Markdown suite, SVG diagrams, and `killercoda/` scripts.
- **Phase 8**: Multi-stage non-root `Dockerfile`, `docker-compose.yml`, Kubernetes manifests, GitHub Actions CI & Docker build workflows, issue templates.
- **Phase 9**: Vitest + RTL unit/integration tests, Playwright E2E completing all 8 labs + assessment + certificate + mobile + dark mode + keyboard checks, real screenshots embedded in README & student guides, visual QA fixes, final verification.
