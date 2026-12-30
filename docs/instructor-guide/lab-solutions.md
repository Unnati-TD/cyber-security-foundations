# Lab Solutions (Instructor Only)

> Keep this guide outside student distribution.

- **Lab 01**: Read `secret.txt` as `student` → switch to `alex` & read (leak observed) → switch back to `student` → Properties → uncheck Group Read + Others Read (Owner R+W = `600`, or `chmod 600 secret.txt`) → switch to `alex` & read (`Access Denied`).
- **Lab 02**: Click **Save Trusted Baseline** (`Rs. 5000`) → edit to `Rs. 50000` → **Save Changes** → **Verify Integrity** (red mismatch) → **Restore Original File** → **Verify Integrity** (green match).
- **Lab 03**: **Refresh Website** (failure) → **Start Nginx** → **Refresh Website** (HTTP 200) → **Enable Auto-start** → **Simulate Server Restart** → **Refresh Website** (HTTP 200).
- **Lab 04**: Click ≥6 of 8 risks (`sticky-note`, `unlocked-pc`, `unknown-usb`, `confidential-docs`, `server-room`, `sharing-password`, `unattended-laptop`, `unauthorized-visitor`). Matching: `m1` = Vulnerability, `m2` = Threat, `m3` = Risk.
- **Lab 05**:
  1. Publicly exposed customer passwords: `L=5, I=5` (25 Critical) — `remove-rotate`
  2. Missing database backups: `L=3, I=5` (15 High) — `automate-321`
  3. Outdated antivirus: `L=3, I=4` (12 High) — `enable-updates`
  4. Unlocked workstation: `L=3, I=3` (9 Medium) — `auto-lock`
  5. Nonessential printer failure: `L=2, I=2` (4 Low) — `queue-maintenance`
  - Order: `25 → 15 → 12 → 9 → 4`.
- **Lab 06**: Match each card to its exact category (`Virus`, `Worm`, `Trojan`, `Ransomware`, `Spyware`, `Adware`, `Keylogger`) using Flip Clue if helpful.
- **Lab 07**: Default batch (`phish-cashback`, `legit-college`, `phish-suspension`, `phish-invoice`, `legit-meeting`): report the 3 `phish-*` items with ≥2 warning signs/highlights, mark the 2 `legit-*` items as Legitimate, then **Submit Investigation Report**.
- **Lab 08**: Click steps 1→7 strictly in order, then click open on all 4 files inside `Recovered/`.
