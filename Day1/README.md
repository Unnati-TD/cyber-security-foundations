<div align="center">

# 🛡️ Cyber Foundations Lab

### **Learn Cybersecurity by Doing.**

An open-source, playful, **100% browser-contained** interactive cybersecurity learning platform crafted for absolute beginners, college students, and non-technical learners who have never opened a terminal before.

<br />

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](../LICENSE)
[![CI](https://github.com/Unnati-TD/cyber-security-foundations/actions/workflows/ci.yml/badge.svg?style=for-the-badge)](https://github.com/Unnati-TD/cyber-security-foundations/actions/workflows/ci.yml)
[![Next.js 16](https://img.shields.io/badge/Next.js-16-0F172A?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-2563EB?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-0284C7?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Offline Ready](https://img.shields.io/badge/Classroom-Offline_Ready-059669?style=for-the-badge)](#deployment--quick-start)

[![Vitest](https://img.shields.io/badge/Vitest-29%2F29_passing-10B981?style=flat-square&logo=vitest&logoColor=white)](#testing--quality-assurance)
[![Playwright](https://img.shields.io/badge/Playwright-4%2F4_E2E_passing-16A34A?style=flat-square&logo=playwright&logoColor=white)](#testing--quality-assurance)
[![Docker](https://img.shields.io/badge/Docker-Multi--stage_Non--root-2496ED?style=flat-square&logo=docker&logoColor=white)](#docker--docker-compose)
[![Kubernetes](https://img.shields.io/badge/Kubernetes-Ready-326CE5?style=flat-square&logo=kubernetes&logoColor=white)](#kubernetes)
[![Zero Database](https://img.shields.io/badge/Database-None_Required-F59E0B?style=flat-square)](#why-cyber-foundations-lab)
[![Labs](https://img.shields.io/badge/Interactive_Labs-8_+_Final_Exam-6366F1?style=flat-square)](#the-8-interactive-labs)

<br />

**[Overview](#why-cyber-foundations-lab)** ·
**[Screenshot Tour](#screenshot-tour)** ·
**[8 Labs](#the-8-interactive-labs)** ·
**[Final Assessment](#final-assessment--certificate)** ·
**[Architecture](#architecture)** ·
**[Quick Start](#deployment--quick-start)** ·
**[Killercoda](#real-linux--killercoda-companion)** ·
**[Docs](#documentation-map)** ·
**[Safety](#safety-guarantees)**

<br />

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshots/home-dark-desktop.png" />
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/screenshots/home-desktop.png" />
  <img src="docs/assets/screenshots/home-desktop.png" alt="Cyber Foundations Lab Homepage — adapts automatically to GitHub Light and Dark Mode" width="100%" />
</picture>

<sub><em>Tip: GitHub automatically switches this preview between Light Mode and Dark Mode.</em></sub>

</div>

---

## Why Cyber Foundations Lab?

Most beginner cybersecurity resources either stay too theoretical or drop learners straight into an intimidating command prompt. **Cyber Foundations Lab** replaces fear with friendly, tactile, 5–10 minute hands-on experiments guided by **Byte**, our cobalt-blue shield mascot.

| 🖱️ **GUI-First Learning** | 🔒 **100% Safe Sandbox** | 🏫 **Offline Classroom Ready** | 🎓 **Instant Feedback & Certs** |
| :--- | :--- | :--- | :--- |
| Complete all **8 labs** using clicks, sliders, flip cards, and drag-and-drop — zero Linux prerequisites. | No host shell execution, no `eval`, no real malware, and no external requests. Reserved `.example` domains everywhere. | Zero database, zero login, zero Firebase. Fonts (`@fontsource`), SVGs, and PDF builder are bundled locally. | Live grading checklists, Byte hints, unlimited retries, **10 badges**, and a local **PDF completion certificate**. |

### Key Highlights

- **Open Navigation** — all 8 labs and the Final Assessment are unlocked from day one so instructors and learners can jump into any topic.
- **Optional Live-Synced Terminal Mode** — Labs 01–03 offer `Visual Mode` (default), `Terminal Mode`, and wide-screen `Side-by-Side` tabs sharing a single in-memory state.
- **Plain-HTTP SHA-256 Compatibility** — uses the browser Web Crypto API with a verified pure-TypeScript SHA-256 fallback so hashing works on `http://<lan-ip>` and Killercoda proxies.
- **Accessible by Design** — high-contrast light & dark modes, keyboard navigation, accessible list/button alternatives for every SVG hunt and drag-and-drop task, untimed exam mode, and `prefers-reduced-motion` support.
- **Privacy First** — completely anonymous during labs (`localStorage`); learners type a name **only** when downloading their local PDF certificate.
- **Instructor Answer-Key Isolation** — `docs/instructor-guide/` stays strictly in the repository and is excluded from the student-facing `/docs` web portal (returns `404` over HTTP).

---

## The 8 Interactive Labs

Every lab follows a structured beginner flow: **Scenario → Learning Objectives → Hands-On Simulation → Automatic Verification → Quick Check (2–3 MCQs) → 100 XP & Completion Summary**.

| # | Lab Title | Topic | Est. Time | XP | Interactive Experience | Mode |
| :---: | :--- | :--- | :---: | :---: | :--- | :---: |
| **01** | **Who Can Read My Secret?** | Confidentiality | 5 min | 100 XP | Virtual desktop file manager (`Student` / `Alex`), Properties & Permission Editor (`Owner` / `Group` / `Others`) | GUI + Terminal |
| **02** | **Has My File Been Changed?** | Integrity | 5 min | 100 XP | Text editor (`balance.txt`: `Rs. 5000` → `Rs. 50000`), real SHA-256 baseline, char-level diff, clean restore | GUI + Terminal |
| **03** | **Why Is My Website Down?** | Availability | 5 min | 100 XP | Simulated browser with animated request flow, Nginx service control, dependency diagram, auto-start & reboot test | GUI + Terminal |
| **04** | **Spot the Security Risk** | Threats & Vulnerabilities | 5–7 min | 100 XP | Illustrated SVG office with 8 hidden mistakes, zoom, accessible list view & Threat / Vulnerability / Risk match | GUI |
| **05** | **Which Risk Should We Fix First?** | Risk Assessment | 5 min | 100 XP | Live animated 5×5 matrix (`Likelihood × Impact`), sliders, drag-and-drop + Up/Down buttons, preventive controls | GUI |
| **06** | **Guess the Malware** | Malware Awareness | 5 min | 100 XP | 7 harmless fictional incident cards with flip clues, drag-and-drop, click-to-match & retry feedback | GUI |
| **07** | **Can You Spot the Fake Email?** | Phishing & Social Engineering | 10 min | 100 XP | Realistic webmail client, 12 `.example` emails (3 phish + 2 legit drawn), SPF/headers, link previews & full report | GUI |
| **08** | **Recover Your Locked Files** | Ransomware & Backup Recovery | 5–7 min | 100 XP | 9-step virtual recovery (identify → disconnect → report → verify backup → restore → open), 3-2-1 backup strategy | GUI |

> **Gamification Rules:** 800 total lab XP · **10 achievement badges** (`First Step`, `Privacy Protector`, `Integrity Inspector`, `Availability Hero`, `Risk Detective`, `Malware Investigator`, `Phishing Detective`, `Recovery Specialist`, `CIA Triad Master`, `Cyber Security Foundations Graduate`) · zero XP loss on wrong answers · duplicate XP prevented on replays.

---

## Screenshot Tour

<p align="center"><em>Every screenshot below was captured directly from the live production build via Playwright.</em></p>

### CIA Triad Labs (GUI + Live-Synced Terminal)

| Lab 01 — File Confidentiality (Visual Mode) | Lab 01 — Safe Sandbox Terminal (Live-Synced) |
| :---: | :---: |
| ![Lab 01 Visual Mode](docs/assets/screenshots/lab-01-desktop.png) | ![Lab 01 Terminal Mode](docs/assets/screenshots/lab-01-terminal-desktop.png) |

| Lab 02 — SHA-256 Integrity Verifier | Lab 03 — Availability & Service Control |
| :---: | :---: |
| ![Lab 02 Integrity](docs/assets/screenshots/lab-02-desktop.png) | ![Lab 03 Availability](docs/assets/screenshots/lab-03-desktop.png) |

### Threats, Risk, Malware, Phishing & Recovery

| Lab 04 — Illustrated Office Risk Hunt | Lab 05 — Live 5×5 Risk Matrix |
| :---: | :---: |
| ![Lab 04 Office](docs/assets/screenshots/lab-04-desktop.png) | ![Lab 05 Risk Matrix](docs/assets/screenshots/lab-05-desktop.png) |

| Lab 06 — Malware Card-Matching Game | Lab 07 — Phishing Inbox Simulator |
| :---: | :---: |
| ![Lab 06 Malware](docs/assets/screenshots/lab-06-desktop.png) | ![Lab 07 Email Simulator](docs/assets/screenshots/lab-07-desktop.png) |

| Lab 08 — Safe Ransomware Backup Recovery | Student Docs Portal (`/docs`) |
| :---: | :---: |
| ![Lab 08 Recovery](docs/assets/screenshots/lab-08-desktop.png) | ![Student Docs Portal](docs/assets/screenshots/docs-desktop.png) |

### Dashboard, Assessment, Certificate & Mobile

| Progress Dashboard (Recharts + Export) | Final Assessment (`/assessment`) |
| :---: | :---: |
| ![Progress Dashboard](docs/assets/screenshots/dashboard-desktop.png) | ![Final Assessment](docs/assets/screenshots/assessment-desktop.png) |

| Local PDF Certificate Dialog | Mobile Home (`390×844`) | Mobile Lab 07 (`390×844`) |
| :---: | :---: | :---: |
| ![Certificate Dialog](docs/assets/screenshots/certificate-dialog-desktop.png) | ![Mobile Home](docs/assets/screenshots/home-mobile.png) | ![Mobile Lab 07](docs/assets/screenshots/lab-07-mobile.png) |

---

## Final Assessment & Certificate

The **Junior Security Analyst** assessment (`/assessment`) combines 7 randomized live mini-tasks worth **100 marks** (**70%** to pass):

| Task | Marks | Skill Tested |
| :--- | :---: | :--- |
| Protect a confidential file | **15** | Owner R+W only (`600`) |
| Detect modified information | **15** | Compare real SHA-256 baseline vs current hash |
| Restore website availability | **15** | Start stopped service + enable auto-start |
| Identify a phishing email | **15** | Verdict + genuine warning sign tag |
| Identify malware behaviours | **10** | 2 randomized incident classifications |
| Calculate risk score & tier | **10** | `Likelihood × Impact` + severity tier |
| Recover simulated files | **20** | Disconnect → Report → Verify Backup → Restore |

- **Timed Mode**: 10-minute countdown with automatic submission at `0:00`.
- **Untimed Accessibility Mode**: Complete calmly at your own pace.
- **Certificate PDF**: Generated locally inside the browser via `pdf-lib` with student name, completion date, score, course title (*Certificate of Completion – Cyber Security Foundations*), unique local ID (`CFL-YYYY-XXXX-XXXX`), and an explicit notice that it represents course completion rather than an accredited certification.

---

## Architecture

<p align="center">
  <img src="docs/assets/diagrams/architecture.svg" alt="Cyber Foundations Lab Architecture" width="100%" />
</p>

<p align="center">
  <img src="docs/assets/diagrams/cia-triad.svg" alt="The CIA Triad Diagram" width="88%" />
</p>

### Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js 16 (App Router, Turbopack, standalone output), React 19, TypeScript 5 |
| **Styling & UI** | Tailwind CSS 4, tactile shadcn-style components, Lucide React icons, custom inline SVGs |
| **Fonts (Offline)** | `@fontsource/nunito`, `@fontsource/inter`, `@fontsource/jetbrains-mono` |
| **Motion & Charts** | Framer Motion (`reducedMotion="user"`), Recharts |
| **State & Validation** | Zustand (`localStorage` v1, SSR-safe), Zod 4 schemas, JSON lab configs |
| **Docs & PDF** | React Markdown + `remark-gfm`, `pdf-lib` |
| **Testing** | Vitest, React Testing Library, jsdom, Playwright |
| **Deployment** | Multi-stage non-root Docker, Compose, Kubernetes manifests, Google Cloud Run, GitHub Actions |

---

## Deployment & Quick Start

### One-Command Launcher (`cyberlab`)

From the repository root, install the `cyberlab` CLI onto your `PATH` once (just like `ls`):

```bash
sudo bash ../install.sh    # run from Day1/, or `sudo bash install.sh` from repo root
cyberlab                   # checks/installs prerequisites and launches Day 1 labs!
```

### Local Development

```bash
git clone https://github.com/Unnati-TD/cyber-security-foundations.git
cd cyber-security-foundations/Day1
npm ci
npm run dev
```

Open **[http://localhost:3000](http://localhost:3000)**.

### Production Build

```bash
npm ci
npm run build
npm start
```

Health check endpoint: `GET http://localhost:3000/api/health`

### Docker & Docker Compose

```bash
docker build -t cyber-foundations-lab .
docker run -d --name cyber-lab -p 3000:3000 cyber-foundations-lab
```

Or with Compose (read-only root filesystem, `no-new-privileges`, built-in healthcheck):

```bash
docker compose up -d --build
```

### Kubernetes

```bash
kubectl apply -f deploy/kubernetes/
kubectl -n cyber-foundations get pods,svc
```

Includes `namespace.yaml`, non-root `deployment.yaml` (probes + resource requests/limits), `ClusterIP` `service.yaml`, and optional `ingress.yaml`.

### Google Cloud Run & Nginx

- **Cloud Run**: [`docs/deployment/google-cloud-run.md`](docs/deployment/google-cloud-run.md)
- **Nginx Reverse Proxy**: [`docs/deployment/nginx-reverse-proxy.md`](docs/deployment/nginx-reverse-proxy.md)

---

## Real Linux / Killercoda Companion

Want to practice **Labs 01–03** in a real Ubuntu terminal (or a Killercoda playground) after completing Visual Mode? The repository ships optional, safe helper scripts that operate strictly inside `/tmp/cyber-lab-*`:

```bash
bash killercoda/lab-01-permissions.sh     # Real ls -l, cat, chmod 600 practice
bash killercoda/lab-02-integrity.sh       # Real sha256sum & tamper verification
bash killercoda/lab-03-availability.sh    # Safe Nginx & curl diagnostics guide
```

See [`killercoda/README.md`](killercoda/README.md) for Killercoda port-3000 preview and cleanup commands.

---

## Testing & Quality Assurance

Run the full verification suite locally:

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e            # or PW_CHANNEL=chrome npm run test:e2e
```

| Check | Result |
| :--- | :--- |
| `eslint .` | **Passed** — 0 errors, 0 warnings |
| `tsc --noEmit` | **Passed** — 0 errors |
| `vitest run` | **Passed** — 3/3 test files, **29/29** unit & integration tests |
| `next build` | **Passed** — **28/28** static routes compiled cleanly (standalone) |
| `playwright test` | **Passed** — **4/4** E2E tests (all 8 labs, terminal sync, persistence, assessment + PDF download, dashboard, `/docs` + 404 isolation, dark mode, mobile `390×844`) |
| YAML / Shell validation | **Passed** — Compose, K8s, GitHub Actions (`js-yaml`), `killercoda/*.sh` (`bash -n`) |

> **Note:** Local `docker build` / `docker compose up` was not executed on the authoring machine because the `docker` CLI was not installed there. The GitHub Actions workflow [`.github/workflows/docker-build.yml`](.github/workflows/docker-build.yml) builds and validates the container image on push.

---

## Documentation Map

| Audience | Links |
| :--- | :--- |
| **Start Here** | [Getting Started](docs/getting-started.md) · [Installation](docs/installation.md) · [Architecture](docs/architecture.md) · [Configuration](docs/configuration.md) · [Glossary](docs/glossary.md) · [FAQ](docs/faq.md) · [Troubleshooting](docs/troubleshooting.md) |
| **Students** *(also live at `/docs`)* | [Course Intro](docs/student-guide/introduction.md) · [Lab 01](docs/student-guide/lab-01-confidentiality.md) · [Lab 02](docs/student-guide/lab-02-integrity.md) · [Lab 03](docs/student-guide/lab-03-availability.md) · [Lab 04](docs/student-guide/lab-04-threats-vulnerabilities.md) · [Lab 05](docs/student-guide/lab-05-risk-assessment.md) · [Lab 06](docs/student-guide/lab-06-malware.md) · [Lab 07](docs/student-guide/lab-07-phishing.md) · [Lab 08](docs/student-guide/lab-08-ransomware.md) · [Final Assessment](docs/student-guide/final-assessment.md) |
| **Instructors** *(repo-only, never in `/docs`)* | [Teaching Plan](docs/instructor-guide/teaching-plan.md) · [Classroom Setup](docs/instructor-guide/classroom-setup.md) · [Learning Outcomes](docs/instructor-guide/learning-outcomes.md) · [Lab Solutions](docs/instructor-guide/lab-solutions.md) · [Grading Rubric](docs/instructor-guide/grading-rubric.md) · [Common Mistakes](docs/instructor-guide/common-student-mistakes.md) · [Discussion Questions](docs/instructor-guide/discussion-questions.md) · [Assessment Answer Key](docs/instructor-guide/assessment-answer-key.md) |
| **Developers** | [Project Structure](docs/developer-guide/project-structure.md) · [Component Library](docs/developer-guide/component-library.md) · [Lab Engine](docs/developer-guide/lab-engine.md) · [Grading Engine](docs/developer-guide/grading-engine.md) · [State Management](docs/developer-guide/state-management.md) · [Creating New Labs](docs/developer-guide/creating-new-labs.md) · [Testing Guide](docs/developer-guide/testing.md) |
| **DevOps** | [Local Dev](docs/deployment/local-development.md) · [Docker](docs/deployment/docker.md) · [Docker Compose](docs/deployment/docker-compose.md) · [Kubernetes](docs/deployment/kubernetes.md) · [Cloud Run](docs/deployment/google-cloud-run.md) · [Nginx](docs/deployment/nginx-reverse-proxy.md) |

---

## Safety Guarantees

- Zero real malware, exploit payloads, or harmful scripts.
- Zero host shell execution, `eval`, or server-side command spawning.
- Zero modification, encryption, or deletion of real user files.
- All phishing emails use reserved `.example` domains with offline link previews and non-executable attachment placeholders.
- Exported CSV cells escape leading formula characters (`=`, `+`, `-`, `@`, tab, CR).
- See [`SECURITY.md`](SECURITY.md) for full details and reporting instructions.

---

## Contributing & License

Contributions that make beginner cybersecurity education clearer, more accessible, or richer are warmly welcomed! Please read [`CONTRIBUTING.md`](CONTRIBUTING.md) and [`CHANGELOG.md`](CHANGELOG.md).

Released under the **[MIT License](../LICENSE)**.

<div align="center">
<br />
<strong>Cyber Foundations Lab</strong> · <em>Learn Cybersecurity by Doing.</em>
<br />
<sub>Built for absolute beginners everywhere — no terminal required.</sub>
</div>
