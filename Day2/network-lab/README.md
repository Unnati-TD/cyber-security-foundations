<div align="center">
  <img src="target/static/assets/hack-to-protect.png" alt="Hack to Protect — Free Ethical Hacking Bootcamp" height="84" />
  &nbsp;&nbsp;&nbsp;
  <img src="target/static/assets/indian-opensource-community.png" alt="Indian Open Source Community" height="58" />
  &nbsp;&nbsp;&nbsp;
  <img src="target/static/assets/unnati.png" alt="Unnati Development and Training Centre Pvt. Ltd." height="58" />
</div>

<br />

# Day 2 — Live Wireshark & Nmap Network Lab (Docker)

A three-container Docker lab on an isolated bridge network (`htp-day2-net`) for watching real network traffic, TCP handshakes, HTTP requests, DNS lookups, and Nmap scans arrive live inside **Wireshark GUI** in your browser.

## Architecture

| Container | Role | Ports |
| :--- | :--- | :--- |
| **`day2-target`** | **Student Check-In Portal** (demo login, search & message wall over HTTP), Request Inspector dashboard (`/`, `/api/echo`, `/api/requests`, `/healthz`), secondary HTTP service, and raw TCP banner socket | `8081` (student portal), `8082` (dashboard), `8080` (alt HTTP), `8090` (TCP banner) |
| **`day2-wireshark`** | Browser-accessible Wireshark GUI (`lscr.io/linuxserver/wireshark`) sharing `day2-target`'s network interface (`eth0`) | `3000` (HTTP), `3001` (HTTPS, self-signed) |
| **`day2-nmap`** | Isolated Alpine toolbox with `nmap`, `nmap-scripts`, `curl`, `dig`, and `nc` | Internal to `htp-day2-net` |

## Quick Start (Recommended on Killercoda & Ubuntu)

If you have not cloned the repository or installed `cyberlab` yet:

```bash
git clone https://github.com/Unnati-TD/cyber-security-foundations.git
cd cyber-security-foundations
sudo bash install.sh
```

Then move into this folder and start the lab:

```bash
cd ~/cyber-security-foundations/Day2/network-lab   # adjust path if cloned elsewhere
bash start.sh
```

*(Uses plain `docker network`, `docker build`, and `docker run` commands so it runs cleanly even on hosts with legacy `docker-compose` 1.29.2.)*

Or with Docker Compose v2:

```bash
cd Day2/network-lab
docker compose up -d --build
```

To override published ports:

```bash
PORTAL_PORT=8085 DASHBOARD_PORT=8083 WIRESHARK_HTTP_PORT=3002 WIRESHARK_HTTPS_PORT=3003 bash start.sh
```

## Live Demo Walkthrough

1. Open the **Student Check-In Portal** (share this URL with students on the classroom LAN or forwarded Killercoda port): **http://localhost:8081**
   - Students try **Demo Sign In** (`POST /login` with a **fake** demo nickname/passcode), **Search** (`GET /search?q=...`), and **Classroom Check-In Wall** (`POST /messages`).
2. Open the **Request Inspector Dashboard**: **http://localhost:8082**
3. Open **Wireshark GUI**: **http://localhost:3000** (or **https://localhost:3001** — accept the self-signed certificate).
4. In Wireshark, double-click **`eth0`** to start capturing live packets.
5. Paste this clean display filter to show **only student connections** (zero dashboard polling noise):
   ```text
   http && tcp.port == 8081
   ```
   Or watch every lab port together:
   ```text
   http || tcp.port == 8080 || tcp.port == 8081 || tcp.port == 8082 || tcp.port == 8090
   ```
6. As students sign in, search, or post messages on **`:8081`**, right-click any `POST /login` or `POST /messages` packet in Wireshark -> **Follow -> HTTP Stream** to show the class how plain HTTP sends form fields, cookies (`htp_session`), and search queries in cleartext!
7. Click the buttons on the Request Inspector dashboard (`GET /api/echo`, `GET /status-check`, `POST /api/echo`) or run live commands from the `day2-nmap` container against `day2-target`:
   ```bash
   # Scan open and closed ports with version detection
   docker exec -it day2-nmap nmap -p 8080,8081,8082,8090,9999 -sV day2-target

   # Send a verbose HTTP request with headers
   docker exec -it day2-nmap curl -v "http://day2-target:8082/api/echo?from=nmap-box"

   # Query Docker's internal DNS resolver
   docker exec -it day2-nmap dig +short day2-target

   # Hit the secondary HTTP service on port 8080
   docker exec -it day2-nmap curl -s http://day2-target:8080/

   # Grab the raw TCP banner on port 8090
   docker exec -it day2-nmap nc day2-target 8090
   ```
8. Remind students why **HTTPS / TLS** encrypts those exact form fields, cookies, and messages in real-world web apps.

## Stop & Clean Up

```bash
bash Day2/network-lab/stop.sh
```

*(Or `docker compose down` if started with Compose v2.)*

## Safety Notes

- Target scanning only `day2-target` inside the isolated `htp-day2-net` bridge network — never scan external systems without written permission.
- Only `day2-wireshark` requests `NET_ADMIN` / `NET_RAW` capabilities (required to capture on `eth0`). `day2-target` and `day2-nmap` run as non-root `labuser`.
- If publishing Wireshark on a shared network, pass `-e CUSTOM_USER=<user> -e PASSWORD=<pass>` to enable HTTP Basic Auth.

## Verify Offline

```bash
bash Day2/network-lab/tests/verify-lab.sh
```
