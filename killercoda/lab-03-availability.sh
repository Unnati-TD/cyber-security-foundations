#!/usr/bin/env bash
# Optional real-Linux companion guide for Lab 03 (Availability).
# Checks nginx safely without modifying system config automatically.
set -euo pipefail

echo "=== Lab 03 Real Linux Companion ==="
if command -v nginx >/dev/null 2>&1; then
  echo "nginx is installed."
  echo "Inspect status:   systemctl status nginx"
  echo "Test endpoint:    curl -I http://localhost"
  echo "Start if stopped: sudo systemctl start nginx"
  echo "Enable at boot:   sudo systemctl enable nginx"
else
  echo "nginx is not installed on this machine."
  echo "On Ubuntu/Killercoda you can install it with:"
  echo "  sudo apt-get update && sudo apt-get install -y nginx"
  echo "Or practice immediately with zero setup inside Cyber Foundations Lab at http://localhost:3000/labs/lab-03"
fi
