#!/usr/bin/env bash
# Day 7 — Hack to Protect 5-Flag Beginner CTF (Phishing, Linux, Networks, Logs, Cloud)
set -euo pipefail
# shellcheck disable=SC1091
source "$CYBERLAB_REPO_ROOT/Day1/lib/common.sh"
# shellcheck disable=SC1091
source "$CYBERLAB_REPO_ROOT/bootcamp/lib/bootcamp-common.sh"

WS="$(bootcamp_ws_dir d7)"
ACTION="${1:-brief}"

brief() {
  printf "\n%s=== DAY 7: Hack to Protect — 5-Flag Beginner CTF ===%s\n\n" "$C_CYAN$C_BOLD" "$C_RESET"
  cat << EOF
Rules:
  - Use ONLY the files inside $WS/
  - Do NOT share flags with other participants.
  - Submit all 5 flags to unlock your participation certificate!

5 Challenges inside $WS/:
  01-phishing/sample-email.eml     -> Flag 1: hidden clue / spoofed sender domain
  02-linux/                        -> Flag 2: find a hidden dotfile and read it
  03-networks/sample-nmap.txt      -> Flag 3: identify the unexpected open service
  04-logs/auth.log                 -> Flag 4: IP address behind repeated failed logins
  05-cloud/storage-policy.json     -> Flag 5: CSPM misconfiguration field name

Commands:
  cyberlab answer d7    (validate each finding and print its unique FLAG{d7-fX-...})
  cyberlab submit 'FLAG{...}'
  cyberlab verify d7    (show how many of the 5 flags are submitted)
EOF
}

start_lab() {
  rm -rf "$WS"
  mkdir -p "$WS/01-phishing" "$WS/02-linux/notes/archive" "$WS/03-networks" "$WS/04-logs" "$WS/05-cloud"

  cat << 'EOF' > "$WS/01-phishing/sample-email.eml"
From: "Payroll Helpdesk" <alerts@payroll-verify-urgent.example>
Reply-To: claim-now@external-reset-desk.example
Authentication-Results: spf=fail
Subject: Action Required: Confirm Salary Account Today
X-Training-Clue: CHECK-REPLY-TO-DOMAIN

Hello Employee,
Your account will pause in 1 hour unless you reply with your OTP.
  Displayed link: https://payroll.company.example/update
  Actual link:    http://payroll-verify-urgent.example/login
EOF

  printf "Nothing secret here — keep looking with ls -la or find!\n" > "$WS/02-linux/notes/readme.txt"
  printf "LINUX_HIDDEN_CODE=DOTFILE-FOUND-07\n" > "$WS/02-linux/notes/archive/.secret-note"

  cat << 'EOF' > "$WS/03-networks/sample-nmap.txt"
# Safe offline scan report (RFC 5737 TEST-NET-2)
Nmap scan report for app.bootcamp.example (198.51.100.42)
PORT     STATE    SERVICE
22/tcp   closed   ssh
80/tcp   open     http
443/tcp  open     https
3306/tcp open     mysql
EOF

  cat << 'EOF' > "$WS/04-logs/auth.log"
Jan 01 10:00:01 htp-box sshd[3001]: Accepted password for attendee from 198.51.100.10 port 49100 ssh2
Jan 01 10:01:02 htp-box sshd[3002]: Failed password for admin from 203.0.113.91 port 41101 ssh2
Jan 01 10:01:05 htp-box sshd[3003]: Failed password for root from 203.0.113.91 port 41102 ssh2
Jan 01 10:01:09 htp-box sshd[3004]: Failed password for admin from 203.0.113.91 port 41103 ssh2
Jan 01 10:01:12 htp-box sshd[3005]: Failed password for guest from 203.0.113.91 port 41104 ssh2
Jan 01 10:01:16 htp-box sshd[3006]: Failed password for root from 203.0.113.91 port 41105 ssh2
Jan 01 10:02:10 htp-box sshd[3010]: Failed password for demo from 198.51.100.33 port 50012 ssh2
EOF

  cat << 'EOF' > "$WS/05-cloud/storage-policy.json"
{
  "bucket": "htp-public-demo",
  "versioning": true,
  "encryption": "enabled",
  "public_access": "allowed"
}
EOF
  ok "Created Day 7 5-Flag CTF workspace at $WS"
  brief
}

hint() {
  local lvl
  lvl="$(get_next_hint_level "d7")"
  info "Day 7 Hint (Level $lvl / 3):"
  case "$lvl" in
    1) printf "  Flag 1: check X-Training-Clue header. Flag 2: use 'find %s/02-linux -name \".*\"'.\n" "$WS" ;;
    2) printf "  Flag 3: look past http/https in sample-nmap.txt. Flag 4: grep 'Failed password' auth.log.\n" ;;
    3) printf "  Flag 5: inspect %s/05-cloud/storage-policy.json for the unsafe access setting.\n" "$WS" ;;
  esac
}

check_one() {
  local key="$1" val="$2" expected="$3" label="$4"
  if [[ "$val" == "$expected" ]]; then
    ok "$label -> $(bootcamp_flag_for "$key")"
    return 0
  else
    fail "$label did not match yet."
    return 1
  fi
}

answer_lab() {
  [[ -d "$WS/01-phishing" ]] || { fail "Run 'cyberlab start d7' first."; exit 1; }
  local a1 a2 a3 a4 a5 hits=0
  printf "\n  Enter your 5 CTF findings (flags print for each correct answer):\n"
  printf "  1) Flag 1 (Phishing) — X-Training-Clue value in sample-email.eml: "
  read -r a1
  printf "  2) Flag 2 (Linux)    — LINUX_HIDDEN_CODE from the hidden file: "
  read -r a2
  printf "  3) Flag 3 (Networks) — Unexpected database SERVICE open on port 3306: "
  read -r a3
  printf "  4) Flag 4 (Logs)     — IP address behind repeated failed logins: "
  read -r a4
  printf "  5) Flag 5 (Cloud)    — Misconfigured JSON field in storage-policy.json: "
  read -r a5

  a1="$(printf "%s" "$a1" | tr 'a-z' 'A-Z' | tr -d '[:space:]')"
  a2="$(printf "%s" "$a2" | tr 'a-z' 'A-Z' | tr -d '[:space:]')"
  a3="$(printf "%s" "$a3" | tr 'A-Z' 'a-z' | tr -d '[:space:]')"
  a4="$(printf "%s" "$a4" | tr -d '[:space:]')"
  a5="$(printf "%s" "$a5" | tr 'A-Z' 'a-z' | tr -d '[:space:]')"

  printf "\n"
  check_one "d7-f1" "$a1" "CHECK-REPLY-TO-DOMAIN" "Flag 1 (Phishing)" && hits=$((hits + 1)) || true
  check_one "d7-f2" "$a2" "DOTFILE-FOUND-07"      "Flag 2 (Linux)"    && hits=$((hits + 1)) || true
  check_one "d7-f3" "$a3" "mysql"                 "Flag 3 (Networks)" && hits=$((hits + 1)) || true
  check_one "d7-f4" "$a4" "203.0.113.91"          "Flag 4 (Logs)"     && hits=$((hits + 1)) || true
  check_one "d7-f5" "$a5" "public_access"         "Flag 5 (Cloud)"    && hits=$((hits + 1)) || true

  printf "\n  Verified %d / 5 flags. Submit each printed FLAG{...} using: cyberlab submit 'FLAG{...}'\n\n" "$hits"
  [[ "$hits" -eq 5 ]] || exit 1
}

verify() {
  ensure_bootcamp_state
  local c
  c="$(bootcamp_d7_solved_count)"
  printf "\n  Day 7 CTF submitted flags: %s / 5\n" "$c"
  if [[ "$c" -eq 5 ]]; then
    ok "All 5 Hack to Protect CTF flags completed!"
    return 0
  fi
  warn "Run 'cyberlab answer d7' to check findings and submit all 5 FLAG{d7-fX-...} values."
  exit 1
}

case "$ACTION" in
  start) start_lab ;;
  brief) brief ;;
  hint) hint ;;
  answer) answer_lab ;;
  verify) verify ;;
  *) err "Unsupported action '$ACTION' for Day 7." ; exit 1 ;;
esac
