#!/usr/bin/env bash
# Stop and remove the Day 2 Live Wireshark & Nmap Docker lab containers and network.
set -euo pipefail

docker rm -f day2-nmap day2-wireshark day2-target >/dev/null 2>&1 || true
docker network rm htp-day2-net >/dev/null 2>&1 || true
echo "Stopped and cleaned up Day 2 network lab."
