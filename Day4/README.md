# Day 4 — Web Attacks and Defences

Part of **Hack to Protect: Free Ethical Hacking Bootcamp** (Indian Open Source Community · Sponsored by Unnati Development and Training Centre Pvt. Ltd.).

## What You Will Learn
- High-level overview of the OWASP Top 10 risk themes
- How SQL injection (SQLi) and cross-site scripting (XSS) happen conceptually — and how developers fix them
- Why weak passwords fail and how Multi-Factor Authentication (MFA) protects accounts
- Defensive code-review mindset using safe before/after examples

## Safety Note
This module contains **zero live exploit payloads** and touches no web targets. It uses conceptual before/after code snippets and a mock authentication policy file inside `~/cyber-ctf/day4/`. For live DVWA demonstrations, trainers use a separate **isolated virtual network**.

## Quick Start

If you have not cloned the repository or installed `cyberlab` yet:

```bash
git clone https://github.com/Unnati-TD/cyber-security-foundations.git
cd cyber-security-foundations
sudo bash install.sh
cd Day4
```

Already installed? Move into this day's folder (optional) and start the lab:

```bash
cd ~/cyber-security-foundations/Day4   # adjust path if cloned elsewhere
cyberlab start d4
cd ~/cyber-ctf/day4
cyberlab hint d4
cyberlab answer d4
cyberlab verify d4
```

## Documentation
- [Student Guide](docs/student-guide.md)
- [Trainer Notes (High-Level)](docs/instructor-guide/trainer-notes.md)
