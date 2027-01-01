#!/usr/bin/env bash
# Day 2 — Linux for Security (ls, cd, chmod, ps snapshot, grep)
set -euo pipefail
# shellcheck disable=SC1091
source "$CYBERLAB_REPO_ROOT/Day1/lib/common.sh"
# shellcheck disable=SC1091
source "$CYBERLAB_REPO_ROOT/bootcamp/lib/bootcamp-common.sh"

WS="$(bootcamp_ws_dir d2)"
ACTION="${1:-brief}"
ANS_FILE="$WS/.answered"

brief() {
  printf "\n%s=== DAY 2: Linux for Security (ls, cd, chmod, ps, grep) ===%s\n\n" "$C_CYAN$C_BOLD" "$C_RESET"
  cat << EOF
Scenario:
  You inherited a small Linux sandbox directory. One secret config is
  world-readable, a hidden file sits inside configs/, a process snapshot
  records a stray test worker, and logs/system.log contains a warning.

Workspace: $WS

Mission:
  1. cd $WS
  2. Inspect everything (including hidden files):  ls -la configs public secrets logs snapshots
  3. Lock down secrets/api-demo.conf to owner R+W only (chmod 600)
  4. Check logs/system.log with grep and snapshots/ps-output.txt for the demo worker
  5. Submit your findings:  cyberlab answer d2
  6. Verify and claim flag: cyberlab verify d2

Commands: cyberlab hint d2  |  cyberlab answer d2  |  cyberlab verify d2
EOF
}

start_lab() {
  rm -rf "$WS"
  mkdir -p "$WS/public" "$WS/secrets" "$WS/configs" "$WS/logs" "$WS/snapshots"
  printf "Welcome to Day 2 Linux Practice! Use ls -la, cd, chmod, ps, and grep.\n" > "$WS/public/welcome.txt"
  cat << 'EOF' > "$WS/secrets/api-demo.conf"
# Fictional classroom config (placeholder only)
DEMO_SERVICE=inventory-sandbox
DEMO_TOKEN=PLACEHOLDER_NOT_A_REAL_KEY
EOF
  chmod 644 "$WS/secrets/api-demo.conf"
  printf "AUDIT_CODE=SHELL-SAFE-02\nNote: Dotfiles start with '.' and stay hidden from plain ls.\n" > "$WS/configs/.audit-note"
  cat << 'EOF' > "$WS/logs/system.log"
2027-01-01 09:00:01 INFO startup complete
2027-01-01 09:01:14 INFO user student logged in
2027-01-01 09:02:40 WARN high_cpu_demo_worker pid=4412 owner=labuser
2027-01-01 09:03:00 INFO scheduled backup idle
EOF
  cat << 'EOF' > "$WS/snapshots/ps-output.txt"
USER       PID %CPU %MEM COMMAND
root         1  0.0  0.1 /sbin/init
www-data   822  0.2  0.4 nginx: worker process
labuser   4412 18.4  1.2 demo-worker --mode=training
student   4890  0.1  0.1 -bash
EOF
  ok "Created Day 2 sandbox at $WS"
  brief
}

hint() {
  local lvl
  lvl="$(get_next_hint_level "d2")"
  info "Day 2 Hint (Level $lvl / 3):"
  case "$lvl" in
    1) printf "  Run 'ls -la %s/configs' to reveal the dotfile and check permissions in secrets/.\n" "$WS" ;;
    2) printf "  Use 'grep WARN %s/logs/system.log' and 'grep demo-worker %s/snapshots/ps-output.txt'.\n" "$WS" "$WS" ;;
    3) printf "  Lock permissions with 'chmod 600 %s/secrets/api-demo.conf', then run 'cyberlab answer d2'.\n" "$WS" ;;
  esac
}

answer_lab() {
  [[ -d "$WS" ]] || { fail "Run 'cyberlab start d2' first."; exit 1; }
  local code pid
  printf "\n  1) Enter AUDIT_CODE found in the hidden file inside configs/: "
  read -r code
  printf "  2) Enter the PID of demo-worker from snapshots/ps-output.txt: "
  read -r pid

  local ok_code=0 ok_pid=0
  [[ "$(printf "%s" "$code" | tr -d '[:space:]')" == "SHELL-SAFE-02" ]] && ok_code=1
  [[ "$(printf "%s" "$pid" | tr -d '[:space:]')" == "4412" ]] && ok_pid=1

  if [[ "$ok_code" -eq 1 && "$ok_pid" -eq 1 ]]; then
    ok "Both Linux inspection checks matched!"
    printf "PASSED\n" > "$ANS_FILE"
    info "Make sure secrets/api-demo.conf is chmod 600, then run 'cyberlab verify d2'."
  else
    [[ "$ok_code" -eq 0 ]] && fail "Audit code did not match. Check 'cat $WS/configs/.audit-note'."
    [[ "$ok_pid" -eq 0 ]] && fail "PID did not match. Check 'grep demo-worker $WS/snapshots/ps-output.txt'."
    exit 1
  fi
}

verify() {
  [[ -f "$WS/secrets/api-demo.conf" ]] || { fail "Sandbox missing. Run 'cyberlab start d2'."; exit 1; }
  local mode
  mode="$(file_mode_octal "$WS/secrets/api-demo.conf")"
  local pass=1
  printf "\n  Checking Day 2...\n"
  if [[ "$mode" == "600" ]]; then
    ok "secrets/api-demo.conf mode is 600 (owner R+W only)."
  else
    fail "secrets/api-demo.conf mode is '$mode' (expected '600')."
    pass=0
  fi
  if [[ -f "$ANS_FILE" ]]; then
    ok "Hidden dotfile & process snapshot checks verified."
  else
    fail "Run 'cyberlab answer d2' after inspecting configs/.audit-note and snapshots/ps-output.txt."
    pass=0
  fi
  if [[ "$pass" -eq 1 ]]; then
    bootcamp_print_flag_banner "d2"
    return 0
  fi
  exit 1
}

case "$ACTION" in
  start) start_lab ;;
  brief) brief ;;
  hint) hint ;;
  answer) answer_lab ;;
  verify) verify ;;
  *) err "Unsupported action '$ACTION' for Day 2." ; exit 1 ;;
esac
