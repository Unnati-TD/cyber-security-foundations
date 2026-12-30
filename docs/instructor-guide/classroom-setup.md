# Classroom Setup

## Option A — Single Shared Classroom Server (Easiest)
1. Run `docker compose up -d --build` (or `npm ci && npm run build && npm start`) on one laptop/server on the classroom Wi-Fi.
2. Share `http://<server-lan-ip>:3000` with students.
3. Because progress is saved locally in each student's browser `localStorage`, everyone works independently with zero accounts!
4. Plain `http://` LAN URLs work fully — Lab 02 automatically uses the pure-TypeScript SHA-256 fallback.

## Option B — Restricted / Offline Wi-Fi
All fonts, SVGs, and PDF assets are bundled locally inside the Docker image / Next.js build. Once built, zero external internet access is required.

## Option C — Killercoda / Real Linux Terminal Lab
Share the repository's `killercoda/` scripts after students finish Labs 01–03 in Visual Mode. Every script stays strictly inside `/tmp/cyber-lab-*`.

## Collecting Completion Evidence
At the end of class, ask students to open `/dashboard → Export CSV` or download their local PDF certificate from `/assessment`.
