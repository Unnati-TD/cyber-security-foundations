# Security Policy

Cyber Foundations Lab is designed specifically as a safe, browser-contained educational sandbox.

## Built-In Safety Guarantees

- **No host shell execution**: The simulated terminal (`src/engine/terminal-interpreter.ts`) is a strict allowlist state reducer operating purely on in-memory React objects.
- **No arbitrary code execution**: No `eval`, `new Function`, or server-side command spawning.
- **No real malware or encryption**: Lab 06 and Lab 08 operate solely on harmless text strings and virtual file entries.
- **No credential collection**: Phishing simulations use reserved `.example` domains and never submit forms or store real passwords/OTPs.
- **No external network dependencies**: Student progress lives solely in browser `localStorage`, and PDF certificates are generated locally via `pdf-lib`.
- **CSV formula-injection protection**: Exported CSV cells escape leading `=`, `+`, `-`, `@`, tab, and CR characters.
- **Security headers**: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, and `Permissions-Policy` enabled in `next.config.ts`.
- **Instructor guide isolation**: `docs/instructor-guide/` is strictly allowlisted out of `/docs` with path-traversal protection verified by automated tests.

## Reporting a Vulnerability

If you discover a security vulnerability in this repository:

1. Do **not** open a public issue containing exploit details.
2. Report it privately through GitHub Security Advisories or contact the repository maintainers directly.
3. Include clear reproduction steps and suggested remediation where possible.

We aim to acknowledge reports within 72 hours.
