# Day 4 Student Guide — Web Attacks and Defences

## High-Level OWASP Top 10 Themes
The OWASP Top 10 highlights common categories of web application risk, grouped broadly into:
- **Access & Identity Weaknesses:** Users reaching data they should not see, or weak authentication without MFA.
- **Injection & Untrusted Input:** Mixing user-supplied text directly into database queries or browser HTML pages.
- **Configuration & Maintenance Gaps:** Outdated software, insecure defaults, or missing logging and monitoring.

## SQL Injection (Concept & Fix)
- **Risk:** Building a database query by gluing untrusted user text directly into the command lets input alter the query's meaning.
- **Defense:** Use **parameterized queries (prepared statements)** so user input is always treated as data, never executable instructions.

## Cross-Site Scripting / XSS (Concept & Fix)
- **Risk:** Printing raw user text straight into a web page lets browsers mistake text for scripts or markup.
- **Defense:** Apply **output encoding / escaping** (plus a strict Content Security Policy) so text displays literally as plain characters.

## Weak Passwords & MFA
- Short, reused passwords are easy to guess or reuse across breaches.
- **Defense:** Enforce 12+ character passphrases, store hashes (never plaintext), and enable **MFA**.

## Lab Goal
1. Read all three defensive review notes inside `~/cyber-ctf/day4/review/`.
2. Harden `auth-policy.conf` (`MFA_ENABLED=true`, `MIN_PASSWORD_LENGTH=12`, `STORE_PLAINTEXT=false`).
3. Answer the defensive fix questions with `cyberlab answer d4`, then run `cyberlab verify d4`.
