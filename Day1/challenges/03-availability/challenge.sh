#!/usr/bin/env bash
# Lab 03 — Why Is My Website Down? (Availability)
set -euo pipefail
# shellcheck disable=SC1091
source "$CYBERLAB_REPO_ROOT/Day1/lib/common.sh"

WS="$(lab_ws_dir 3)"
ACTION="${1:-brief}"

brief() {
  printf "\n%s=== LAB 03: Why Is My Website Down? (Availability · 100 XP) ===%s\n\n" "$C_CYAN$C_BOLD" "$C_RESET"
  cat << EOF
Scenario:
  Students report that the BrightDesk portal (company.local) is down!
  The server machine itself is ON — diagnose the stopped web service
  inside this safe, unprivileged sandbox (no sudo or port 80 required!).

Workspace: $WS

Mission:
  1. cd $WS
  2. Read the outage log:            cat logs/error.log
  3. Test the site (should FAIL):    ./service.sh check
  4. Check service status:           ./service.sh status
  5. Start the web service:          ./service.sh start
  6. Enable start-at-boot:           ./service.sh enable
  7. Simulate a server reboot:       ./service.sh restart
  8. Test HTTP 200 OK after reboot:  ./service.sh check
  9. Claim your flag:                cyberlab verify 3

(Bonus real-Linux note: if nginx is installed on this host, the same concepts
map directly to: systemctl status nginx | start nginx | enable nginx | curl localhost)
EOF
}

start_lab() {
  rm -rf "$WS"
  mkdir -p "$WS/logs" "$WS/www"
  cat << 'EOF' > "$WS/service.conf"
SERVER_HOST=company.local
SERVICE_NAME=nginx
SERVICE_STATUS=stopped
AUTOSTART=disabled
CHECKED_DOWN=0
RESTART_TESTED=0
VERIFIED_AFTER_RESTART=0
EOF
  printf "<h1>BrightDesk Company Portal — Online! (HTTP 200 OK)</h1>\n" > "$WS/www/index.html"
  cat << 'EOF' > "$WS/logs/error.log"
[09:10:02] WARN  Host server powered ON (uptime 14m)
[09:10:04] ERROR nginx.service is inactive (dead) — port 80 refused connections
[09:10:04] WARN  autostart symlink missing (systemctl enable nginx was never run)
[09:10:05] ALERT Monitor probe to http://company.local failed: ERR_CONNECTION_REFUSED
EOF

  cat << 'EOF' > "$WS/service.sh"
#!/usr/bin/env bash
set -euo pipefail
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CONF="$DIR/service.conf"

set_kv() {
  local key="$1" val="$2"
  local tmp
  tmp="$(mktemp)"
  awk -F= -v k="$key" -v v="$val" 'BEGIN{OFS="="} $1==k {$2=v} {print}' "$CONF" > "$tmp"
  mv "$tmp" "$CONF"
}

get_kv() {
  awk -F= -v k="$1" '$1==k {print $2; exit}' "$CONF"
}

cmd="${1:-status}"
case "$cmd" in
  status)
    echo "● $(get_kv SERVICE_NAME).service - High performance web server (sandbox)"
    echo "   Loaded: loaded (autostart: $(get_kv AUTOSTART))"
    echo "   Active: $(get_kv SERVICE_STATUS)"
    ;;
  start)
    set_kv SERVICE_STATUS running
    echo "[ok] Started $(get_kv SERVICE_NAME).service — listening on port 80 (simulated)."
    ;;
  stop)
    set_kv SERVICE_STATUS stopped
    echo "[ok] Stopped $(get_kv SERVICE_NAME).service."
    ;;
  enable)
    set_kv AUTOSTART enabled
    echo "[ok] Enabled auto-start on boot for $(get_kv SERVICE_NAME).service."
    ;;
  disable)
    set_kv AUTOSTART disabled
    echo "[ok] Disabled auto-start on boot."
    ;;
  restart)
    echo "Simulating full server reboot..."
    if [[ "$(get_kv AUTOSTART)" == "enabled" ]]; then
      set_kv SERVICE_STATUS running
      echo "[ok] Server booted — auto-start launched $(get_kv SERVICE_NAME).service automatically!"
    else
      set_kv SERVICE_STATUS stopped
      echo "[warn] Server booted — $(get_kv SERVICE_NAME).service stayed STOPPED because AUTOSTART is disabled!"
    fi
    set_kv RESTART_TESTED 1
    ;;
  check)
    if [[ "$(get_kv SERVICE_STATUS)" == "running" ]]; then
      echo "HTTP/1.1 200 OK"
      echo "Server: $(get_kv SERVICE_NAME)"
      echo ""
      cat "$DIR/www/index.html"
      if [[ "$(get_kv RESTART_TESTED)" == "1" ]]; then
        set_kv VERIFIED_AFTER_RESTART 1
      fi
    else
      echo "curl: (7) Failed to connect to $(get_kv SERVER_HOST) port 80: Connection refused" >&2
      set_kv CHECKED_DOWN 1
      exit 1
    fi
    ;;
  *)
    echo "Usage: ./service.sh {status|start|stop|enable|disable|restart|check}"
    exit 1
    ;;
esac
EOF
  chmod +x "$WS/service.sh"
  ok "Created Lab 03 sandbox at $WS"
  brief
}

hint() {
  local lvl
  lvl="$(get_next_hint_level "lab03")"
  info "Lab 03 Hint (Level $lvl / 3):"
  case "$lvl" in
    1) printf "  Start inside %s and run './service.sh status' to inspect both Active and Loaded state.\n" "$WS" ;;
    2) printf "  You must BOTH start the service AND enable auto-start BEFORE running './service.sh restart'.\n" ;;
    3) printf "  Exact sequence: cd %s && ./service.sh start && ./service.sh enable && ./service.sh restart && ./service.sh check && cyberlab verify 3\n" "$WS" ;;
  esac
}

verify() {
  local conf="$WS/service.conf"
  if [[ ! -f "$conf" ]]; then
    fail "Lab 03 sandbox missing. Run 'cyberlab start 3'."
    exit 1
  fi
  getv() { awk -F= -v k="$1" '$1==k {print $2; exit}' "$conf"; }
  local status auto restarted verified
  status="$(getv SERVICE_STATUS)"
  auto="$(getv AUTOSTART)"
  restarted="$(getv RESTART_TESTED)"
  verified="$(getv VERIFIED_AFTER_RESTART)"

  local pass=1
  [[ "$status" == "running" ]] && ok "Web service is running." || { fail "Web service is '$status' (expected running)."; pass=0; }
  [[ "$auto" == "enabled" ]] && ok "Auto-start on boot is enabled." || { fail "Auto-start is '$auto' (run ./service.sh enable)."; pass=0; }
  [[ "$restarted" == "1" ]] && ok "Server restart resilience tested." || { fail "Run './service.sh restart' to prove auto-start works."; pass=0; }
  [[ "$verified" == "1" ]] && ok "Verified HTTP 200 OK after reboot." || { fail "Run './service.sh check' after restarting the server."; pass=0; }

  if [[ "$pass" -eq 1 ]]; then
    print_flag_banner "lab03"
    printf "  Takeaway: Starting a service fixes today; enabling auto-start prevents tomorrow's outage.\n\n"
    return 0
  fi
  exit 1
}

case "$ACTION" in
  start) start_lab ;;
  brief) brief ;;
  hint) hint ;;
  verify) verify ;;
  *) err "Unsupported action '$ACTION' for Lab 03." ; exit 1 ;;
esac
