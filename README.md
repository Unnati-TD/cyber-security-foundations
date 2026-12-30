<div align="center">

# 🛡️ Cyber Security Foundations

### **Learn Cybersecurity by Doing.**

A hands-on, beginner-friendly cybersecurity curriculum organized day by day. Start with **[`Day1/`](Day1/README.md)** — **8 interactive browser labs**, optional live-synced safe terminal mode, a **Final Assessment**, and local **PDF completion certificates**.

<br />

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](LICENSE)
[![CI](https://github.com/Unnati-TD/cyber-security-foundations/actions/workflows/ci.yml/badge.svg?style=for-the-badge)](https://github.com/Unnati-TD/cyber-security-foundations/actions/workflows/ci.yml)
[![Next.js 16](https://img.shields.io/badge/Next.js-16-0F172A?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![Offline Ready](https://img.shields.io/badge/Classroom-Offline_Ready-059669?style=for-the-badge)](Day1/README.md)

<br />

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="Day1/docs/assets/screenshots/home-dark-desktop.png" />
  <source media="(prefers-color-scheme: light)" srcset="Day1/docs/assets/screenshots/home-desktop.png" />
  <img src="Day1/docs/assets/screenshots/home-desktop.png" alt="Day 1 — Cyber Foundations Lab Homepage" width="100%" />
</picture>

</div>

---

## Course Structure

| Folder | Module | Contents | Status |
| :---: | :--- | :--- | :---: |
| **[`Day1/`](Day1/README.md)** | **Cyber Foundations Lab** | All 8 interactive labs (Confidentiality, Integrity, Availability, Office Risks, Risk Matrix, Malware, Phishing, Ransomware Recovery), Final Assessment, PDF Certificate, Docs Portal, Docker/K8s, and Killercoda scripts | ✅ Ready |

---

## Inside [`Day1/`](Day1/README.md)

| # | Lab | Topic | Time | Mode |
| :---: | :--- | :--- | :---: | :---: |
| **01** | Who Can Read My Secret? | Confidentiality | 5 min | GUI + Terminal |
| **02** | Has My File Been Changed? | Integrity (SHA-256) | 5 min | GUI + Terminal |
| **03** | Why Is My Website Down? | Availability (Nginx) | 5 min | GUI + Terminal |
| **04** | Spot the Security Risk | Threats & Vulnerabilities | 5–7 min | Interactive SVG Office |
| **05** | Which Risk Should We Fix First? | Risk Assessment (5×5 Matrix) | 5 min | Sliders + DnD |
| **06** | Guess the Malware | Malware Awareness | 5 min | Flip / Drag / Click Match |
| **07** | Can You Spot the Fake Email? | Phishing & Social Engineering | 10 min | `.example` Email Client |
| **08** | Recover Your Locked Files | Ransomware & Backup Recovery | 5–7 min | 9-Step Safe Recovery |

Plus the **Junior Security Analyst Final Assessment** (100 marks, 70% pass, timed + untimed modes, local PDF certificate) and full **Student / Instructor / Developer / Deployment** documentation.

---

## Quick Start (`Day1`)

```bash
git clone https://github.com/Unnati-TD/cyber-security-foundations.git
cd cyber-security-foundations/Day1
npm ci
npm run dev
```

Open **[http://localhost:3000](http://localhost:3000)**!

### Run with Docker

```bash
cd Day1
docker compose up -d --build
```

For the full screenshot tour, architecture diagrams, Killercoda companion scripts, Kubernetes manifests, and documentation index, visit **[`Day1/README.md`](Day1/README.md)**.

---

## License

Released under the **[MIT License](LICENSE)**.
