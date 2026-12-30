# Cyber Foundations Lab

> **Learn Cybersecurity by Doing.**

An open-source, beginner-friendly, **100% browser-contained** interactive cybersecurity learning platform built for absolute beginners, college students, and non-technical trainees who have never opened a Linux terminal before.

![Cyber Foundations Lab Homepage](docs/assets/screenshots/home-desktop.png)

## Highlights

- **8 Hands-On Interactive Labs** (5–10 minutes each, 100 XP each = 800 XP total)
- **GUI-First Learning** — complete every single lab without knowing any Linux commands
- **Optional Live-Synced Terminal Mode** for Labs 01–03 (`Visual Mode` | `Terminal Mode` | `Side-by-Side`) with zero host shell execution
- **Real-Linux / Killercoda Companion Scripts** in [`killercoda/`](killercoda/README.md) for safe `/tmp/cyber-lab-*` practice on Ubuntu or Killercoda
- **Junior Security Analyst Final Assessment** (10 min, 100 marks, 70% pass, timed + untimed accessibility modes, randomized live mini-simulations)
- **Local PDF Completion Certificate** generated right in the browser using `pdf-lib`
- **Gamification**: 10 Achievement Badges, live progress bar, zero XP loss, duplicate XP prevention
- **Friendly Classroom Design**: Rounded chunky cards, tactile 3D buttons, light & dark modes, reduced motion support, and **Byte**, our cobalt-blue shield mascot
- **100% Offline-Capable & Anonymous**: Zero database, zero login, zero Firebase, locally bundled `@fontsource` fonts, pure-TypeScript SHA-256 fallback over plain HTTP

## The 8 Interactive Labs

| Lab | Title | Topic | Duration | Mode |
| --- | --- | --- | --- | --- |
| 01 | Who Can Read My Secret? | Confidentiality | 5 min | GUI + Optional Terminal |
| 02 | Has My File Been Changed? | Integrity | 5 min | GUI + Optional Terminal |
| 03 | Why Is My Website Down? | Availability | 5 min | GUI + Optional Terminal |
| 04 | Spot the Security Risk | Threats & Vulnerabilities | 5–7 min | Interactive SVG Office |
| 05 | Which Risk Should We Fix First? | Risk Assessment | 5 min | 5×5 Matrix + Sliders + DnD |
| 06 | Guess the Malware | Malware Awareness | 5 min | Card Flip / Drag / Click Match |
| 07 | Can You Spot the Fake Email? | Phishing & Social Engineering | 10 min | Realistic `.example` Email Client |
| 08 | Recover Your Locked Files | Ransomware & Backup Recovery | 5–7 min | 9-Step Safe Backup Recovery |

All 8 labs and the Final Assessment are open from day one — learn in any order.

## Screenshots

| Progress Dashboard | Lab 07 — Phishing Inbox Detective |
| --- | --- |
| ![Progress Dashboard](docs/assets/screenshots/dashboard-desktop.png) | ![Lab 07 Email Simulator](docs/assets/screenshots/lab-07-desktop.png) |

| Final Assessment | Mobile Layout |
| --- | --- |
| ![Final Assessment](docs/assets/screenshots/assessment-desktop.png) | ![Mobile Homepage](docs/assets/screenshots/home-mobile.png) |

## Quick Start

### Local Development

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Production Build

```bash
npm run build
npm start
```

### Docker & Docker Compose

```bash
docker build -t cyber-foundations-lab .
docker run -p 3000:3000 cyber-foundations-lab
```

Or with Compose:

```bash
docker compose up -d --build
```

### Kubernetes

```bash
kubectl apply -f deploy/kubernetes/
```

See [`docs/deployment/google-cloud-run.md`](docs/deployment/google-cloud-run.md) for Cloud Run instructions.

## Documentation Index

- **Start Here**: [Getting Started](docs/getting-started.md) · [Installation](docs/installation.md) · [Architecture](docs/architecture.md) · [Configuration](docs/configuration.md) · [Glossary](docs/glossary.md) · [FAQ](docs/faq.md) · [Troubleshooting](docs/troubleshooting.md)
- **Student Guides**: [`docs/student-guide/`](docs/student-guide/introduction.md) (all 8 labs + Final Assessment, also browsable at `/docs`)
- **Instructor Guides (repo-only — excluded from `/docs`)**: [`docs/instructor-guide/`](docs/instructor-guide/teaching-plan.md)
- **Developer Guides**: [`docs/developer-guide/`](docs/developer-guide/project-structure.md)
- **Deployment Guides**: [`docs/deployment/`](docs/deployment/local-development.md)
- **Real Linux / Killercoda Practice**: [`killercoda/README.md`](killercoda/README.md)

## Testing

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
```

## Safety Guarantee

- Zero real malware or harmful scripts.
- Zero host shell execution, `eval`, or arbitrary command runners.
- Zero modification of real student files.
- All phishing emails use reserved `.example` domains with offline-only link previews.
- Local completion certificates clearly state they represent course completion, not accredited certification.

## License

Released under the [MIT License](LICENSE).
