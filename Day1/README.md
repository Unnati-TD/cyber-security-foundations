<div align="center">
  <img src="../assets/logos/hack-to-protect.png" alt="Hack to Protect — Free Ethical Hacking Bootcamp" height="90" />
  &nbsp;&nbsp;&nbsp;
  <img src="../assets/logos/unnati.png" alt="Unnati Development & Training Centre Pvt Ltd" height="64" />
  &nbsp;&nbsp;&nbsp;
  <img src="../assets/logos/indian-opensource-community.png" alt="Indian OpenSource Community" height="64" />
</div>

<br />

# Day 1 — Cyber Security Foundations (Shell-Only CTF)

Pure-Bash, terminal-first CTF covering the **CIA Triad**, **Threats & Risks**, **Malware**, **Phishing Headers**, **Ransomware Recovery**, and the **Final Boss Assessment**.

## Quick Start

If you have not cloned the repository or installed `cyberlab` yet:

```bash
git clone https://github.com/Unnati-TD/cyber-security-foundations.git
cd cyber-security-foundations
sudo bash install.sh
cd Day1
```

Already cloned? Just move into this day's folder and launch Lab 01:

```bash
cd ~/cyber-security-foundations/Day1   # adjust path if cloned elsewhere
cyberlab check
cyberlab start 1
```

## Layout

```text
Day1/
├── lib/common.sh                          # Colors, state store, salted SHA-256 flags, XP, badges, cert
├── challenges/
│   ├── 01-confidentiality/challenge.sh    # chmod 600 real workspace challenge
│   ├── 02-integrity/challenge.sh          # sha256sum tamper detection & restore
│   ├── 03-availability/challenge.sh       # Service start, auto-start & reboot test
│   ├── 04-office-risks/challenge.sh       # Audit logs hunt + T/V/R match
│   ├── 05-risk-matrix/challenge.sh        # 5x5 matrix triage & controls
│   ├── 06-malware/challenge.sh            # 7 malware incident log forensics
│   ├── 07-phishing/challenge.sh           # Raw .eml header forensics (.example domains)
│   ├── 08-ransomware-recovery/challenge.sh # Disconnect -> report -> verify -> restore
│   └── boss-assessment/challenge.sh       # 100-mark combined CTF + certificate.txt
├── docs/
│   ├── cheatsheet.md
│   ├── glossary.md
│   ├── faq.md
│   ├── troubleshooting.md
│   ├── student-guide/
│   └── instructor-guide/                  # Separate instructor solutions
└── tests/run-all.sh                       # End-to-end automated Bash test suite
```

## Optional Visual Docker Simulation (Standalone)

For an interactive browser-based **Phishing &rarr; Ransomware &rarr; 3-2-1 Recovery** demo (leaving the base machine 100% shell-only):

```bash
cd Day1/phish-ransomware-sim
docker build -t cyber-foundations-phish-ransomware:local .
docker run -d --name phish-ransomware-sim -p 8080:8080 \
  -e CYBERLAB_SEED="$(cat ~/.cyberlab/seed 2>/dev/null || echo '')" \
  --restart unless-stopped \
  cyber-foundations-phish-ransomware:local
sleep 2 && curl -I http://localhost:8080
```

Open **http://localhost:8080** — see [`Day1/phish-ransomware-sim/README.md`](phish-ransomware-sim/README.md).

## Safety Guarantees

- Zero real malware or destructive commands.
- All challenge files stay strictly inside `~/cyber-ctf/`.
- All phishing emails use reserved `.example` domains with offline metadata only.
- Exported CSV escapes formula characters (`=`, `+`, `-`, `@`).
- Zero plaintext flags stored in challenge workspace files.
