<div align="center">
  <img src="app/assets/hack-to-protect.png" alt="Hack to Protect — Free Ethical Hacking Bootcamp" height="84" />
  &nbsp;&nbsp;&nbsp;
  <img src="app/assets/unnati.png" alt="Unnati Development & Training Centre Pvt Ltd" height="58" />
  &nbsp;&nbsp;&nbsp;
  <img src="app/assets/indian-opensource-community.png" alt="Indian OpenSource Community" height="58" />
</div>

<br />

# Phishing &rarr; Ransomware GUI Simulation (Standalone Docker Container)

A lightweight (~50 MB `nginx:alpine`), **100% offline** visual browser simulation demonstrating the complete **Phishing Email &rarr; Fake `.pdf.exe` Attachment &rarr; Simulated Ransomware Outbreak &rarr; IOC Trace &amp; Containment &rarr; Clean 3-2-1 Backup Recovery** chain.

The base Linux machine stays **100% shell-only** — only Docker runs this visual container.

## Quick Start (Killercoda or Local Docker)

If you have not cloned the repository or installed `cyberlab` yet:

```bash
git clone https://github.com/Unnati-TD/cyber-security-foundations.git
cd cyber-security-foundations
sudo bash install.sh
```

Then move into this folder and start the container:

```bash
cd ~/cyber-security-foundations/Day1/phish-ransomware-sim   # adjust path if cloned elsewhere
docker build -t cyber-foundations-phish-ransomware:local .
docker run -d --name phish-ransomware-sim -p 8080:8080 \
  -e CYBERLAB_SEED="$(cat ~/.cyberlab/seed 2>/dev/null || echo '')" \
  --restart unless-stopped \
  cyber-foundations-phish-ransomware:local
sleep 2 && curl -I http://localhost:8080
```

*(Recommended on Killercoda/Ubuntu — avoids the `KeyError: 'ContainerConfig'` recreate bug in legacy `docker-compose` 1.29.2. If re-running, remove the existing container first with `docker rm -f phish-ransomware-sim`.)*

Or with Docker Compose v2:

```bash
export CYBERLAB_SEED="$(cat ~/.cyberlab/seed 2>/dev/null || echo '')"
docker compose up -d --build
```

Open **http://localhost:8080** (or port **8080** in Killercoda's Traffic/Ports tab).

To use another port:

```bash
SIM_PORT=8081 docker compose up -d --build
```

Stop and clean up:

```bash
docker compose down
```

## CTF Flag Bridge (No Edits to `cyberlab` CLI)

When `CYBERLAB_SEED` is passed via `docker compose` (or `?seed=<hex>` in the URL), the final screen generates the exact per-learner flag using the same SHA-256 formula as Day 1:

```bash
# Instructor/learner check:
printf "CFL-CTF-V2::%s::lab09" "$(cat ~/.cyberlab/seed)" | sha256sum | cut -c1-10
```

## Safety Guarantees

- Zero real malware, executables, or encryption code.
- File locking is strictly visual placeholder state (`[SIMULATED_LOCKED]`) inside browser memory.
- Uses reserved `.example` domains and RFC 5737 TEST-NET IP (`203.0.113.42`).
- Strict Content Security Policy (`script-src 'self'`), no external CDNs, and hex-only sanitization of `CYBERLAB_SEED` in `entrypoint.sh` to prevent XSS.
- Includes pure-JS `sha256.js` so hashing works identically on plain HTTP and HTTPS.

## Automated Checks

```bash
bash tests/verify-sim.sh
```
