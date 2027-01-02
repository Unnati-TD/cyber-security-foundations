# Day 7 — CTF Challenge, Careers & Q&A

Part of **Hack to Protect: Free Ethical Hacking Bootcamp** (Indian Open Source Community · Sponsored by Unnati Development and Training Centre Pvt. Ltd.).

## What a Capture the Flag (CTF) Is
A **CTF** is a legal, safe security puzzle game where you investigate provided files to uncover clues and claim hidden text strings called **flags** (`FLAG{...}`).

## CTF Rules
- Use **only** the files and sandbox provided inside `~/cyber-ctf/day7/`.
- Do **not** share flags with other participants.
- Submit all **5 correct flags** to generate your local participation certificate.

## The 5 Bootcamp Flags
1. **Flag 1 — Phishing:** Find the clue hidden in `01-phishing/sample-email.eml`
2. **Flag 2 — Linux:** Find a hidden file inside `02-linux/` and read it
3. **Flag 3 — Networks:** Identify the open service in `03-networks/sample-nmap.txt`
4. **Flag 4 — Logs:** Find the IP address behind repeated failed logins in `04-logs/auth.log`
5. **Flag 5 — Cloud:** Spot the misconfiguration a CSPM would report in `05-cloud/storage-policy.json`

## Quick Start

If you have not cloned the repository or installed `cyberlab` yet:

```bash
git clone https://github.com/Unnati-TD/cyber-security-foundations.git
cd cyber-security-foundations
sudo bash install.sh
cd Day7
```

Already installed? Move into this day's folder (optional) and start the CTF:

```bash
cd ~/cyber-security-foundations/Day7   # adjust path if cloned elsewhere
cyberlab start d7
cd ~/cyber-ctf/day7
cyberlab hint d7
cyberlab answer d7    # unlock any/all verified flags
cyberlab submit 'FLAG{d7-f1-...}'
```

## Documentation
- [Student Guide (Careers, Certs & 90-Day Plan)](docs/student-guide.md)
- [Trainer Notes (High-Level)](docs/instructor-guide/trainer-notes.md)
