<div align="center">

<img src="assets/logos/hack-to-protect.png" alt="Hack to Protect — Free Ethical Hacking Bootcamp" width="340" />

# 🛡️ Hack to Protect — Free Ethical Hacking Bootcamp (Days 1–7)

### **Learn Cybersecurity by Doing. Pure Terminal. Zero GUI.**

A free 4-hour live beginner bootcamp with **7 hands-on shell-only modules**, **safe offline simulations**, and a **5-flag beginner CTF**. Built for Killercoda, Ubuntu, Debian, and any classroom Linux machine — **zero Node.js, Python, or Docker required for the core labs.**

- **Organised by:** Indian Open Source Community
- **Sponsored by:** Unnati Development and Training Centre Pvt. Ltd.
- **Bootcamp Kit:** [`bootcamp/README.md`](bootcamp/README.md) · [Trainer Checklist](bootcamp/trainer-checklist.md) · [Linux Cheat Sheet](bootcamp/linux-cheatsheet.md) · [Personal Security Checklist](bootcamp/personal-security-checklist.md) · [Promo & Forms](bootcamp/promo-and-forms.md)

<br />

<table>
  <tr>
    <td align="center" width="50%" bgcolor="#ffffff">
      <sub><strong>In Association With</strong></sub><br />
      <img src="assets/logos/unnati.png" alt="Unnati Development & Training Centre Pvt Ltd" height="62" />
    </td>
    <td align="center" width="50%" bgcolor="#ffffff">
      <sub><strong>Community Partner</strong></sub><br />
      <img src="assets/logos/indian-opensource-community.png" alt="Indian OpenSource Community" height="62" />
    </td>
  </tr>
</table>

<br />

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](LICENSE)
[![CI](https://github.com/Unnati-TD/cyber-security-foundations/actions/workflows/ci.yml/badge.svg?style=for-the-badge)](https://github.com/Unnati-TD/cyber-security-foundations/actions/workflows/ci.yml)
[![Pure Bash](https://img.shields.io/badge/Runtime-Pure_Bash-0F172A?style=for-the-badge&logo=gnu-bash&logoColor=white)](scripts/cyberlab)
[![Zero Deps](https://img.shields.io/badge/Dependencies-Zero_Node%2FPython%2FDocker-059669?style=for-the-badge)](#one-command-install-like-ls)
[![Killercoda Ready](https://img.shields.io/badge/Killercoda-Ready-2563EB?style=for-the-badge)](#one-command-install-like-ls)

</div>

---

## One-Command Install (Like `ls`)

Run once from the cloned repo:

```bash
git clone https://github.com/Unnati-TD/cyber-security-foundations.git
cd cyber-security-foundations
sudo bash install.sh                  # installs 'cyberlab' to /usr/local/bin/cyberlab
# or explicitly into /bin:
# sudo bash install.sh --bin-dir /bin
```

Now from **ANY directory**, students just type:

```bash
cyberlab days            # view all 7 bootcamp modules & completion status
cyberlab                 # Day 1 scoreboard & XP progress
cyberlab start 1         # launch Day 1 Lab 01 inside ~/cyber-ctf/lab-01
cyberlab start d2        # launch Day 2 (or d3, d4, d5, d6, d7)
cyberlab verify 1        # check your fix & print your unique FLAG{...}
cyberlab submit 'FLAG{...}'  # claim XP & unlock badges / certificate!
```

---

## All 7 Bootcamp Days

| Day | Module | Key Skills | Lab Command | Docs |
| :---: | :--- | :--- | :--- | :--- |
| **Day 1** | Cyber Security Foundations | CIA triad, risk, malware, phishing, ransomware, Boss CTF | `cyberlab start 1`..`8`, `boss` | [`Day1/`](Day1/README.md) |
| **Day 2** | Linux for Security | `ls`, `cd`, `chmod`, `ps` snapshot, `grep`, dotfiles | `cyberlab start d2` | [`Day2/`](Day2/README.md) |
| **Day 3** | Networks and Scanning | IPs, ports, DNS, firewalls, offline Nmap/traffic reading | `cyberlab start d3` | [`Day3/`](Day3/README.md) |
| **Day 4** | Web Attacks and Defences | OWASP Top 10 themes, SQLi/XSS defenses, password & MFA policy | `cyberlab start d4` | [`Day4/`](Day4/README.md) |
| **Day 5** | Detect and Respond | SOC role, 5 IR phases, Linux `auth.log` failed-login triage | `cyberlab start d5` | [`Day5/`](Day5/README.md) |
| **Day 6** | Cloud Security: CNAPP vs CSPM | Shared responsibility, CSPM vs CNAPP sorting, cloud config fix | `cyberlab start d6` | [`Day6/`](Day6/README.md) |
| **Day 7** | CTF Challenge, Careers & Q&A | 5-flag CTF (Phishing, Linux, Net, Logs, Cloud), cert, 90-day plan | `cyberlab start d7` | [`Day7/`](Day7/README.md) |

---

## Inside [`Day1/`](Day1/README.md) — 8 CTF Labs + Final Boss

| # | Challenge | Topic | XP | Real Shell Skill |
| :---: | :--- | :--- | :---: | :--- |
| **01** | Who Can Read My Secret? | Confidentiality | 100 XP | `ls -la`, `cat`, `chmod 600` |
| **02** | Has My File Been Changed? | Integrity | 100 XP | `sha256sum -c`, tamper catch & restore |
| **03** | Why Is My Website Down? | Availability | 100 XP | `./service.sh status/start/enable/restart/check` |
| **04** | Spot the Security Risk | Threats & Vulnerabilities | 100 XP | `grep -rn`, office audit logs + T/V/R match |
| **05** | Which Risk Should We Fix First? | Risk Assessment | 100 XP | `L × I` scoring, priority rank & controls |
| **06** | Guess the Malware | Malware Awareness | 100 XP | Log forensics for 7 malware families |
| **07** | Can You Spot the Fake Email? | Phishing & Social Eng. | 100 XP | Raw `.eml` headers (`From`/`Reply-To`/`spf`) |
| **08** | Recover Your Locked Files | Ransomware Recovery | 100 XP | Isolate → report → `sha256sum` → restore (3-2-1) |
| **BOSS** | Junior Security Analyst CTF | Final Assessment | 100 marks | All 7 skills combined + local `.txt` certificate |

**CTF Features:**
- Unique per-learner dynamically derived `FLAG{lab0X-xxxxxxxxxx}` (zero spoilers in lab files!)
- **Duplicate XP prevention** and **zero XP loss** on retries
- **10 Achievement Badges** + ASCII progress bar + history log
- Safe isolated workspace in `~/cyber-ctf/` — real user files are **never** modified
- Export progress to `JSON` or formula-safe `CSV` (`cyberlab export json|csv`)
- Built-in terminal docs (`cyberlab docs cheatsheet|glossary|faq|troubleshooting|1..8`)
- Instructor solutions kept cleanly separated in `Day1/docs/instructor-guide/`

---

## Command Reference

| Command | Action |
| :--- | :--- |
| `cyberlab` / `cyberlab status` | Show progress bar, XP `/800`, solved labs, badges |
| `cyberlab scoreboard` | Same as status + recent activity history |
| `cyberlab check` | Verify Bash/POSIX tools installed |
| `cyberlab setup -y` | Auto-install any missing shell tools (`apt`/`dnf`/`yum`/`pacman`/`apk`/`brew`) |
| `cyberlab start <1-8\|boss>` | Create a fresh isolated sandbox in `~/cyber-ctf/` |
| `cyberlab brief <1-8\|boss>` | Re-read mission briefing |
| `cyberlab hint <1-8\|boss>` | Progressive hints (Level 1 → 2 → 3) |
| `cyberlab answer <4\|5\|6\|7\|boss>` | Interactive forensic / triage submission |
| `cyberlab verify <1-8\|boss>` | Check real state / answers & print `FLAG{...}` |
| `cyberlab submit 'FLAG{...}'` | Submit flag for XP & badges |
| `cyberlab export [json\|csv]` | Export progress to `~/cyber-ctf/progress.{json,csv}` |
| `cyberlab docs [topic]` | View cheatsheet, glossary, FAQ, or lab guide in terminal |
| `cyberlab reset <1-8\|boss\|all>` | Reset one sandbox (keeps XP) or all progress |

---

## Day 2 Docker Lab — Live Wireshark GUI & Nmap

Launch **Wireshark GUI**, an **Nmap toolbox**, and a **Live Request Inspector** on an isolated Docker bridge (`htp-day2-net`) to watch live TCP handshakes, DNS lookups, HTTP requests, and Nmap scans arrive on `eth0`:

```bash
cd Day2/network-lab
bash start.sh
```

- Student Check-In Portal: **http://localhost:8081** (share with students; Wireshark filter: `http && tcp.port == 8081`)
- Request Inspector: **http://localhost:8082**
- Wireshark GUI: **http://localhost:3000** (HTTPS: **https://localhost:3001**)
- See [`Day2/network-lab/README.md`](Day2/network-lab/README.md)

---

## Standalone Docker GUI Simulation (Phishing &rarr; Ransomware)

Want a visual browser demo of the full **Phishing Email &rarr; Fake `.pdf.exe` &rarr; Simulated Ransomware &rarr; 3-2-1 Backup Recovery** attack chain without putting any GUI on the base Linux machine?

```bash
cd Day1/phish-ransomware-sim
docker build -t cyber-foundations-phish-ransomware:local .
docker run -d --name phish-ransomware-sim -p 8080:8080 \
  -e CYBERLAB_SEED="$(cat ~/.cyberlab/seed 2>/dev/null || echo '')" \
  --restart unless-stopped \
  cyber-foundations-phish-ransomware:local
sleep 2 && curl -I http://localhost:8080
```

Open **http://localhost:8080** — see [`Day1/phish-ransomware-sim/README.md`](Day1/phish-ransomware-sim/README.md) (`nginx:alpine`, ~50 MB, 100% offline, harmless placeholders only).

---

## Run Automated Tests

```bash
bash Day1/tests/run-all.sh          # Day 1 (8 labs + Boss)
bash tests/test-bootcamp.sh         # Days 2-7 + 5-flag CTF + certificate
bash Day1/phish-ransomware-sim/tests/verify-sim.sh
```

> Previous Next.js web version remains preserved in git history (`commit 1ffd075`).

## License

Released under the **[MIT License](LICENSE)**.
