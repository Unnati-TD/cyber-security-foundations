#!/usr/bin/env bash
# Launch the Day 2 Live Wireshark & Nmap Docker lab using plain Docker CLI
# (reliable on Ubuntu/Killercoda even when legacy docker-compose 1.29.2 is installed).
set -euo pipefail

LAB_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
NET_NAME="htp-day2-net"
DASH_PORT="${DASHBOARD_PORT:-8082}"
PORTAL_PORT="${PORTAL_PORT:-8081}"
WS_HTTP="${WIRESHARK_HTTP_PORT:-3000}"
WS_HTTPS="${WIRESHARK_HTTPS_PORT:-3001}"

echo "==> Removing any previous Day 2 lab containers..."
docker rm -f day2-nmap day2-wireshark day2-target >/dev/null 2>&1 || true

echo "==> Ensuring isolated Docker network '$NET_NAME'..."
docker network inspect "$NET_NAME" >/dev/null 2>&1 || docker network create "$NET_NAME" >/dev/null

echo "==> Building day2-target and day2-nmap images..."
docker build -t htp-day2-target:local "$LAB_DIR/target"
docker build -t htp-day2-nmap:local "$LAB_DIR/nmap-box"

echo "==> Starting day2-target (publishes dashboard + Wireshark GUI ports)..."
docker run -d \
  --name day2-target \
  --network "$NET_NAME" \
  -p "${PORTAL_PORT}:8081" \
  -p "${DASH_PORT}:8082" \
  -p "${WS_HTTP}:3000" \
  -p "${WS_HTTPS}:3001" \
  --restart unless-stopped \
  htp-day2-target:local >/dev/null

echo "==> Starting day2-wireshark (attached to day2-target eth0)..."
docker run -d \
  --name day2-wireshark \
  --network "container:day2-target" \
  --cap-add=NET_ADMIN \
  --cap-add=NET_RAW \
  --security-opt seccomp=unconfined \
  -e PUID=1000 \
  -e PGID=1000 \
  -e TZ=Etc/UTC \
  --restart unless-stopped \
  lscr.io/linuxserver/wireshark:latest >/dev/null

echo "==> Starting day2-nmap toolbox..."
docker run -d \
  --name day2-nmap \
  --network "$NET_NAME" \
  --restart unless-stopped \
  htp-day2-nmap:local >/dev/null

echo "==> Waiting for Request Inspector health check..."
for _ in $(seq 1 15); do
  if curl -fsS "http://127.0.0.1:${DASH_PORT}/healthz" >/dev/null 2>&1; then
    break
  fi
  sleep 1
done

cat << EOF

Day 2 Network Lab is running!

  Student Portal App (HTTP)   : http://localhost:${PORTAL_PORT}  (share with students!)
  Request Inspector Dashboard : http://localhost:${DASH_PORT}
  Wireshark GUI (HTTP)        : http://localhost:${WS_HTTP}
  Wireshark GUI (HTTPS)       : https://localhost:${WS_HTTPS} (self-signed cert)

Wireshark filter for ONLY student app traffic (no dashboard polling noise):
  http && tcp.port == 8081

Quick commands to generate traffic visible on eth0 in Wireshark:
  docker exec -it day2-nmap nmap -p 8080,8082,8090,9999 -sV day2-target
  docker exec -it day2-nmap curl -v "http://day2-target:8082/api/echo?from=nmap-box"
  docker exec -it day2-nmap dig +short day2-target
  docker exec -it day2-nmap nc day2-target 8090

Stop & clean up:
  bash Day2/network-lab/stop.sh
EOF
