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
| **`day2-target`** | Request Inspector dashboard (`/`, `/api/echo`, `/api/requests`, `/healthz`), secondary HTTP service, and raw TCP banner socket | `8082` (dashboard), `8080` (alt HTTP), `8090` (TCP banner) |
| **`day2-wireshark`** | Browser-accessible Wireshark GUI (`lscr.io/linuxserver/wireshark`) sharing `day2-target`'s network interface (`eth0`) | `3000` (HTTP), `3001` (HTTPS, self-signed) |
| **`day2-nmap`** | Isolated Alpine toolbox with `nmap`, `nmap-scripts`, `curl`, `dig`, and `nc` | Internal to `htp-day2-net` |

## Quick Start (Recommended on Killercoda & Ubuntu)

```bash
cd Day2/network-lab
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
DASHBOARD_PORT=8083 WIRESHARK_HTTP_PORT=3002 WIRESHARK_HTTPS_PORT=3003 bash start.sh
```

## Live Demo Walkthrough

1. Open the **Request Inspector Dashboard**: **http://localhost:8082**
2. Open **Wireshark GUI**: **http://localhost:3000** (or **https://localhost:3001** — accept the self-signed certificate).
3. In Wireshark, double-click **`eth0`** to start capturing live packets.
4. Paste this display filter into Wireshark's filter bar and press Enter:
   ```text
   http || tcp.port == 8080 || tcp.port == 8082 || tcp.port == 8090
   ```
5. Click the buttons on the Request Inspector dashboard (`GET /api/echo`, `GET /status-check`, `POST /api/echo`) — watch the live TCP 3-way handshake (`SYN`, `SYN-ACK`, `ACK`), HTTP request, JSON response, and live request feed update together.
6. Run live commands from the `day2-nmap` container against `day2-target`:
   ```bash
   # Scan open and closed ports with version detection
   docker exec -it day2-nmap nmap -p 8080,8082,8090,9999 -sV day2-target

   # Send a verbose HTTP request with headers
   docker exec -it day2-nmap curl -v "http://day2-target:8082/api/echo?from=nmap-box"

   # Query Docker's internal DNS resolver
   docker exec -it day2-nmap dig +short day2-target

   # Hit the secondary HTTP service on port 8080
   docker exec -it day2-nmap curl -s http://day2-target:8080/

   # Grab the raw TCP banner on port 8090
   docker exec -it day2-nmap nc day2-target 8090
   ```
7. Inspect any HTTP packet in Wireshark -> right-click -> **Follow -> HTTP Stream** (or **TCP Stream**) to see the full request and response exchange.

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
