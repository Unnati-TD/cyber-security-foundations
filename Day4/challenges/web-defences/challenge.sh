#!/usr/bin/env bash
# Day 4 — Web Attacks and Defences (defensive pseudocode review & auth policy hardening)
set -euo pipefail
# shellcheck disable=SC1091
source "$CYBERLAB_REPO_ROOT/Day1/lib/common.sh"
# shellcheck disable=SC1091
source "$CYBERLAB_REPO_ROOT/bootcamp/lib/bootcamp-common.sh"

WS="$(bootcamp_ws_dir d4)"
ACTION="${1:-brief}"
ANS_FILE="$WS/.answered"

brief() {
  printf "\n%s=== DAY 4: Web Attacks and Defences (Defensive Review) ===%s\n\n" "$C_CYAN$C_BOLD" "$C_RESET"
  cat << EOF
Scenario:
  You are reviewing a fictional student web app before launch.
  Three safe conceptual snippets sit in review/ and one mock policy
  file (auth-policy.conf) still has weak starter settings.
  Zero real web targets or exploit payloads are used!

Workspace: $WS

Mission:
  1. Read review/01-query.txt, review/02-render.txt, review/03-auth.txt
  2. Harden auth-policy.conf:
       MFA_ENABLED=true
       MIN_PASSWORD_LENGTH=12   (12 or higher)
       STORE_PLAINTEXT=false
  3. Match the defensive fixes:  cyberlab answer d4
  4. Verify & claim flag:        cyberlab verify d4

Commands: cyberlab hint d4  |  cyberlab answer d4  |  cyberlab verify d4
EOF
}

start_lab() {
  rm -rf "$WS"
  mkdir -p "$WS/review"
  cat << 'EOF' > "$WS/review/01-query.txt"
[Snippet 1 — Database Lookup (Conceptual Comparison)]
RISK PATTERN : Building a query by concatenating raw user text into SQL syntax.
FIX PATTERN  : Parameterized query (prepared statement) binding user input as data.
EOF
  cat << 'EOF' > "$WS/review/02-render.txt"
[Snippet 2 — Profile Greeting (Conceptual Comparison)]
RISK PATTERN : Inserting unescaped user text directly into page HTML markup.
FIX PATTERN  : Output encoding / escaping so text renders strictly as plain text.
EOF
  cat << 'EOF' > "$WS/review/03-auth.txt"
[Snippet 3 — Login Policy (Conceptual Comparison)]
RISK PATTERN : Short password rule, plaintext storage, and single-factor login only.
FIX PATTERN  : Long passphrases (12+), salted slow hashing, and Multi-Factor Auth (MFA).
EOF
  cat << 'EOF' > "$WS/auth-policy.conf"
MFA_ENABLED=false
MIN_PASSWORD_LENGTH=6
STORE_PLAINTEXT=true
EOF
  ok "Created Day 4 defensive review sandbox at $WS"
  brief
}

hint() {
  local lvl
  lvl="$(get_next_hint_level "d4")"
  info "Day 4 Hint (Level $lvl / 3):"
  case "$lvl" in
    1) printf "  Read all three files in %s/review/ to see the conceptual flaw-vs-fix pairs.\n" "$WS" ;;
    2) printf "  SQLi defense = parameterized queries. XSS defense = output encoding/escaping.\n" ;;
    3) printf "  Update auth-policy.conf to MFA_ENABLED=true, MIN_PASSWORD_LENGTH=12, STORE_PLAINTEXT=false.\n" "$WS" ;;
  esac
}

answer_lab() {
  [[ -d "$WS/review" ]] || { fail "Run 'cyberlab start d4' first."; exit 1; }
  local q1 q2 q3
  printf "\n  Choose the BEST fix letter for each question:\n"
  printf "  1) SQL Injection defense: [A] Hide button  [B] Parameterized queries  [C] Rename table : "
  read -r q1
  printf "  2) XSS defense:           [A] Output encoding/escaping  [B] Bigger font  [C] Allow inline HTML : "
  read -r q2
  printf "  3) Strongest extra login layer: [A] Reuse password  [B] MFA  [C] Share login : "
  read -r q3

  q1="$(printf "%s" "$q1" | tr 'a-z' 'A-Z' | cut -c1)"
  q2="$(printf "%s" "$q2" | tr 'a-z' 'A-Z' | cut -c1)"
  q3="$(printf "%s" "$q3" | tr 'a-z' 'A-Z' | cut -c1)"

  if [[ "$q1" == "B" && "$q2" == "A" && "$q3" == "B" ]]; then
    ok "All 3 web defence concepts verified!"
    printf "PASSED\n" > "$ANS_FILE"
    info "Ensure auth-policy.conf is hardened, then run 'cyberlab verify d4'."
  else
    fail "Review $WS/review/*.txt and try again (expected B, A, B)."
    exit 1
  fi
}

verify() {
  [[ -f "$WS/auth-policy.conf" ]] || { fail "Sandbox missing. Run 'cyberlab start d4'."; exit 1; }
  local pass=1 min_len
  min_len="$(awk -F= '$1=="MIN_PASSWORD_LENGTH"{print $2}' "$WS/auth-policy.conf" | tr -d '[:space:]')"
  printf "\n  Checking Day 4...\n"
  if grep -q '^MFA_ENABLED=true$' "$WS/auth-policy.conf"; then
    ok "MFA is enabled."
  else
    fail "Set MFA_ENABLED=true in $WS/auth-policy.conf."
    pass=0
  fi
  if [[ "$min_len" =~ ^[0-9]+$ && "$min_len" -ge 12 ]]; then
    ok "MIN_PASSWORD_LENGTH is $min_len (>= 12)."
  else
    fail "Set MIN_PASSWORD_LENGTH=12 (or higher) in $WS/auth-policy.conf."
    pass=0
  fi
  if grep -q '^STORE_PLAINTEXT=false$' "$WS/auth-policy.conf"; then
    ok "Plaintext password storage disabled."
  else
    fail "Set STORE_PLAINTEXT=false in $WS/auth-policy.conf."
    pass=0
  fi
  if [[ -f "$ANS_FILE" ]]; then
    ok "Defensive code-review quiz passed."
  else
    fail "Run 'cyberlab answer d4' first."
    pass=0
  fi
  if [[ "$pass" -eq 1 ]]; then
    bootcamp_print_flag_banner "d4"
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
  *) err "Unsupported action '$ACTION' for Day 4." ; exit 1 ;;
esac
