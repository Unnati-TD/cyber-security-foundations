# Instructor Solutions — Day 1 Shell-Only CTF

- **Lab 01**: `chmod 600 ~/cyber-ctf/lab-01/secret.txt && cyberlab verify 1`
- **Lab 02**: `printf 'Account Balance: Rs. 5000\n' > ~/cyber-ctf/lab-02/balance.txt && cyberlab verify 2`
- **Lab 03**: `cd ~/cyber-ctf/lab-03 && ./service.sh start && ./service.sh enable && ./service.sh restart && ./service.sh check && cyberlab verify 3`
- **Lab 04**: Codes: `R-STICKY R-LOCKPC R-PAPERS R-USB R-LAPTOP R-SERVER R-SHARE R-BADGE` (any 6+). Matching: `V`, `T`, `R`.
- **Lab 05**: Order: `PASS BACK AVIR LOCK PRNT`; Scores: `25 15 12 9 4`; Controls: `A B A B A`.
- **Lab 06**: `Ransomware`, `Trojan`, `Adware`, `Virus`, `Keylogger`, `Worm`, `Spyware`.
- **Lab 07**: Verdicts: `P L P P L`; Red flags: e.g. `urgency domain spf otp`.
- **Lab 08**: `./incident.sh disconnect && ./incident.sh report && cp CleanBackup/{resume.pdf,photo.jpg,project.txt,marksheet.pdf} Recovered/ && cyberlab verify 8`.
- **Boss CTF**: `chmod 600 payroll.txt`; check `sha256sum -c ledger.sha256` (`T` if fails, `C` if ok); `./web.sh start && ./web.sh enable`; Mail `P` + red flag; Malware `trojan`, `worm`; Risk `15`, `high`; `./recover.sh disconnect && ./recover.sh report && cp CleanBackup/report.pdf Recovered/`.
