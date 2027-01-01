#!/usr/bin/env bash
# Day 3 — Networks and Scanning (offline Nmap, packet summary, firewall review)
set -euo pipefail
# shellcheck disable=SC1091
source "$CYBERLAB_REPO_ROOT/Day1/lib/common.sh"
# shellcheck disable=SC1091
source "$CYBERLAB_REPO_ROOT/bootcamp/lib/bootcamp-common.sh"

WS="$(bootcamp_ws_dir d3)"
ACTION="${1:-brief}"
ANS_FILE="$WS/.answered"

brief() {
  printf "\n%s=== DAY 3: Networks and Scanning (Offline Safe Lab) ===%s\n\n" "$C_CYAN$C_BOLD" "$C_RESET"
  cat << EOF
Scenario:
  You received a static scan summary (sample-nmap.txt), a plain-text
  packet summary (sample-traffic.txt), and a mock firewall file
  (firewall.conf) for an isolated training host (198.51.100.10).
  No active network scanning happens in this lab!

Workspace: $WS

Mission:
  1. Read sample-nmap.txt to find open ports and services
  2. Read sample-traffic.txt to see which protocol resolved the domain name
  3. Edit firewall.conf so port 23/tcp (telnet) is set to DENY
  4. Submit findings:      cyberlab answer d3
  5. Verify & claim flag:  cyberlab verify d3

Commands: cyberlab hint d3  |  cyberlab answer d3  |  cyberlab verify d3
EOF
}

start_lab() {
  rm -rf "$WS"
  mkdir -p "$WS"
  cat << 'EOF' > "$WS/sample-nmap.txt"
# Safe offline sample output (RFC 5737 TEST-NET-2 documentation IP)
Starting Nmap (offline sample report)
Nmap scan report for lab-web.college.example (198.51.100.10)
Host is up (0.004s latency).

PORT     STATE    SERVICE  VERSION
22/tcp   filtered ssh      (restricted to admin subnet)
23/tcp   open     telnet   legacy-unencrypted-demo
80/tcp   open     http     nginx
443/tcp  open     https    nginx TLS
EOF
  cat << 'EOF' > "$WS/sample-traffic.txt"
No.  Time     Source          Destination     Proto  Info
1    0.001    198.51.100.55   198.51.100.2    DNS    Standard query A lab-web.college.example
2    0.012    198.51.100.2    198.51.100.55   DNS    Response A 198.51.100.10
3    0.025    198.51.100.55   198.51.100.10   TCP    51024 -> 443 [SYN]
4    0.041    198.51.100.55   198.51.100.10   TLS    Client Hello (SNI=lab-web.college.example)
5    1.120    203.0.113.44    198.51.100.10   TCP    49210 -> 23 [SYN] (legacy telnet probe)
EOF
  cat << 'EOF' > "$WS/firewall.conf"
# Mock inbound firewall rules (change ALLOW to DENY for risky legacy port 23)
RULE_22=DENY_PUBLIC
RULE_23=ALLOW
RULE_80=ALLOW
RULE_443=ALLOW
EOF
  ok "Created Day 3 offline network sandbox at $WS"
  brief
}

hint() {
  local lvl
  lvl="$(get_next_hint_level "d3")"
  info "Day 3 Hint (Level $lvl / 3):"
  case "$lvl" in
    1) printf "  Open %s/sample-nmap.txt and look for the unencrypted legacy service on port 23.\n" "$WS" ;;
    2) printf "  In sample-traffic.txt, look at Frame 1 and 2 to see which protocol maps domain -> IP.\n" "$WS" ;;
    3) printf "  Change RULE_23=ALLOW to RULE_23=DENY in %s/firewall.conf (e.g., sed -i 's/RULE_23=ALLOW/RULE_23=DENY/' ...).\n" "$WS" ;;
  esac
}

answer_lab() {
  [[ -f "$WS/sample-nmap.txt" ]] || { fail "Run 'cyberlab start d3' first."; exit 1; }
  local legacy_svc proto
  printf "\n  1) Name the risky unencrypted service open on port 23/tcp: "
  read -r legacy_svc
  printf "  2) Which protocol translated lab-web.college.example to 198.51.100.10? "
  read -r proto

  local ok1=0 ok2=0
  [[ "$(printf "%s" "$legacy_svc" | tr 'A-Z' 'a-z' | tr -d '[:space:]')" == "telnet" ]] && ok1=1
  [[ "$(printf "%s" "$proto" | tr 'A-Z' 'a-z' | tr -d '[:space:]')" == "dns" ]] && ok2=1

  if [[ "$ok1" -eq 1 && "$ok2" -eq 1 ]]; then
    ok "Network scan & packet summary answers correct!"
    printf "PASSED\n" > "$ANS_FILE"
    info "Ensure RULE_23=DENY in firewall.conf, then run 'cyberlab verify d3'."
  else
    [[ "$ok1" -eq 0 ]] && fail "Check the SERVICE column for port 23/tcp in sample-nmap.txt."
    [[ "$ok2" -eq 0 ]] && fail "Check Frames 1-2 in sample-traffic.txt."
    exit 1
  fi
}

verify() {
  [[ -f "$WS/firewall.conf" ]] || { fail "Sandbox missing. Run 'cyberlab start d3'."; exit 1; }
  local pass=1
  printf "\n  Checking Day 3...\n"
  if grep -q '^RULE_23=DENY$' "$WS/firewall.conf"; then
    ok "Port 23/tcp (telnet) is blocked in firewall.conf."
  else
    fail "RULE_23 is not set to DENY in $WS/firewall.conf."
    pass=0
  fi
  if grep -q '^RULE_443=ALLOW$' "$WS/firewall.conf"; then
    ok "HTTPS (443/tcp) remains allowed."
  else
    fail "Keep RULE_443=ALLOW so secure web traffic keeps working."
    pass=0
  fi
  if [[ -f "$ANS_FILE" ]]; then
    ok "Scan & DNS traffic analysis verified."
  else
    fail "Run 'cyberlab answer d3' first."
    pass=0
  fi
  if [[ "$pass" -eq 1 ]]; then
    bootcamp_print_flag_banner "d3"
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
  *) err "Unsupported action '$ACTION' for Day 3." ; exit 1 ;;
esac
