#!/usr/bin/env bash
# Day 5 — Detect and Respond (SOC, IR phases, Linux auth.log triage)
set -euo pipefail
# shellcheck disable=SC1091
source "$CYBERLAB_REPO_ROOT/Day1/lib/common.sh"
# shellcheck disable=SC1091
source "$CYBERLAB_REPO_ROOT/bootcamp/lib/bootcamp-common.sh"

WS="$(bootcamp_ws_dir d5)"
ACTION="${1:-brief}"
ANS_FILE="$WS/.answered"

brief() {
  printf "\n%s=== DAY 5: Detect and Respond (SOC & Log Triage) ===%s\n\n" "$C_CYAN$C_BOLD" "$C_RESET"
  cat << EOF
Scenario:
  A training server recorded SSH login attempts in auth.log (using
  safe RFC 5737 documentation IPs). Find which source IP caused
  repeated failed logins, how many failed attempts it made, and
  confirm the 5 Incident Response phases in order.

Workspace: $WS

Mission:
  1. cd $WS
  2. Filter failed logins:
       grep "Failed password" auth.log
  3. Group & count source IPs (optional pipeline):
       grep "Failed password" auth.log | awk '{print \$11}' | sort | uniq -c | sort -rn
  4. Submit findings:      cyberlab answer d5
  5. Verify & claim flag:  cyberlab verify d5
EOF
}

start_lab() {
  rm -rf "$WS"
  mkdir -p "$WS"
  cat << 'EOF' > "$WS/auth.log"
Jan 01 09:10:02 lab-srv sshd[2101]: Accepted password for student from 198.51.100.12 port 51200 ssh2
Jan 01 09:11:10 lab-srv sshd[2104]: Failed password for admin from 203.0.113.77 port 44101 ssh2
Jan 01 09:11:12 lab-srv sshd[2105]: Failed password for admin from 203.0.113.77 port 44102 ssh2
Jan 01 09:11:15 lab-srv sshd[2106]: Failed password for root from 203.0.113.77 port 44103 ssh2
Jan 01 09:12:00 lab-srv sshd[2109]: Failed password for guest from 198.51.100.25 port 50911 ssh2
Jan 01 09:12:04 lab-srv sshd[2112]: Failed password for root from 203.0.113.77 port 44104 ssh2
Jan 01 09:12:08 lab-srv sshd[2113]: Failed password for admin from 203.0.113.77 port 44105 ssh2
Jan 01 09:12:11 lab-srv sshd[2114]: Failed password for deploy from 203.0.113.77 port 44106 ssh2
Jan 01 09:13:45 lab-srv sshd[2120]: Accepted password for mentor from 198.51.100.15 port 52310 ssh2
EOF
  cat << 'EOF' > "$WS/ir-phases.txt"
Incident Response Phases (scrambled — order them in cyberlab answer d5):
  - Recover
  - Learn
  - Prepare
  - Contain
  - Detect
EOF
  ok "Created Day 5 SOC log triage sandbox at $WS"
  brief
}

hint() {
  local lvl
  lvl="$(get_next_hint_level "d5")"
  info "Day 5 Hint (Level $lvl / 3):"
  case "$lvl" in
    1) printf "  Run 'grep \"Failed password\" %s/auth.log' and note which IP repeats most.\n" "$WS" ;;
    2) printf "  Count matches per IP with: awk '{print \$11}' | sort | uniq -c | sort -rn\n" ;;
    3) printf "  IR order: prepare detect contain recover learn\n" ;;
  esac
}

answer_lab() {
  [[ -f "$WS/auth.log" ]] || { fail "Run 'cyberlab start d5' first."; exit 1; }
  local ip count order
  printf "\n  1) Source IP behind repeated failed logins: "
  read -r ip
  printf "  2) Total 'Failed password' lines from that IP: "
  read -r count
  printf "  3) Enter the 5 IR phases in order (space-separated): "
  read -r order

  ip="$(printf "%s" "$ip" | tr -d '[:space:]')"
  count="$(printf "%s" "$count" | tr -d '[:space:]')"
  order="$(printf "%s" "$order" | tr 'A-Z,' 'a-z ' | awk '{$1=$1; print}')"

  local pass=1
  if [[ "$ip" != "203.0.113.77" ]]; then fail "IP did not match the noisy source in auth.log."; pass=0; fi
  if [[ "$count" != "6" ]]; then fail "Count did not match (re-count lines for 203.0.113.77)."; pass=0; fi
  if [[ "$order" != "prepare detect contain recover learn" ]]; then
    fail "IR order should be: prepare detect contain recover learn"
    pass=0
  fi

  if [[ "$pass" -eq 1 ]]; then
    ok "SOC log analysis and IR workflow passed!"
    printf "PASSED\n" > "$ANS_FILE"
    info "Run 'cyberlab verify d5' to claim your flag."
  else
    exit 1
  fi
}

verify() {
  if [[ -f "$ANS_FILE" ]]; then
    ok "Day 5 SOC log triage verified!"
    bootcamp_print_flag_banner "d5"
    return 0
  fi
  fail "Day 5 not completed yet. Inspect $WS/auth.log then run 'cyberlab answer d5'."
  exit 1
}

case "$ACTION" in
  start) start_lab ;;
  brief) brief ;;
  hint) hint ;;
  answer) answer_lab ;;
  verify) verify ;;
  *) err "Unsupported action '$ACTION' for Day 5." ; exit 1 ;;
esac
