#!/usr/bin/env bash
# Lab 04 — Spot the Security Risk (Threats & Vulnerabilities)
set -euo pipefail
# shellcheck disable=SC1091
source "$CYBERLAB_REPO_ROOT/Day1/lib/common.sh"

WS="$(lab_ws_dir 4)"
ACTION="${1:-brief}"
ANS_FILE="$WS/.solved"

brief() {
  printf "\n%s=== LAB 04: Spot the Security Risk (Threats & Vulnerabilities · 100 XP) ===%s\n\n" "$C_CYAN$C_BOLD" "$C_RESET"
  cat << EOF
Scenario:
  You are auditing the BrightDesk office logs before lunch! Eight everyday
  security mistakes are hiding across the text files in $WS/office-audit/.

Workspace: $WS/office-audit

Mission:
  1. Explore the office audit files:   ls $WS/office-audit && cat $WS/office-audit/*.txt
  2. Note the finding codes (e.g. R-STICKY, R-USB, ...) for at least 6 of 8 risks.
  3. Run the interactive check:        cyberlab answer 4
     (Identify >= 6 risk codes AND match Threat vs Vulnerability vs Risk!)
  4. Verify and claim flag:            cyberlab verify 4
EOF
}

start_lab() {
  rm -rf "$WS"
  mkdir -p "$WS/office-audit"
  cat << 'EOF' > "$WS/office-audit/01-front-desks.txt"
[ZONE: Left Desk & Center Desk]
- [R-STICKY] Yellow sticky note stuck to Monitor 1 reads: "PASS: Admin@123"
- [R-LOCKPC] Workstation #1 stays logged in & unlocked with email open; chair empty.
- [R-PAPERS] Confidential payroll printout left face-up on Center Desk overnight.
- [R-CLEAN]  Desk #4 properly locked and tidy (no issue).
EOF
  cat << 'EOF' > "$WS/office-audit/02-walkway-and-lounge.txt"
[ZONE: Office Walkway & Lounge Table]
- [R-USB]    Unlabeled red USB drive spotted on the floor between desks ("USB?").
- [R-LAPTOP] Open, unlocked company laptop sitting unattended on the lounge table.
- [R-PLANT]  Watered fern next to window (no issue).
EOF
  cat << 'EOF' > "$WS/office-audit/03-server-room-and-chat.txt"
[ZONE: Server Room & Coffee Break Area]
- [R-SERVER] Server room door propped open with a red rubber doorstop.
- [R-SHARE]  Slack/hallway log: "Use my Wi-Fi & portal pass: BlueSky99!"
- [R-BADGE]  Visitor walking toward restricted server rack wearing NO badge.
- [R-BACKUP] External backup vault locked in Manager cabinet (good control!).
EOF
  cat << 'EOF' > "$WS/office-audit/CODES_REFERENCE.txt"
Tip: All 8 risk codes hiding in the audit logs start with 'R-'.
Example distraction codes that are NOT security mistakes: R-CLEAN, R-PLANT, R-BACKUP.
Find at least 6 REAL mistakes, then run:  cyberlab answer 4
EOF
  ok "Created Lab 04 office audit logs at $WS/office-audit"
  brief
}

hint() {
  local lvl
  lvl="$(get_next_hint_level "lab04")"
  info "Lab 04 Hint (Level $lvl / 3):"
  case "$lvl" in
    1) printf "  Try: grep -rn 'R-' %s/office-audit/\n" "$WS" ;;
    2) printf "  Remember: Vulnerability = weakness, Threat = danger/attacker, Risk = chance + impact of harm.\n" ;;
    3) printf "  The 8 real codes are: R-STICKY R-LOCKPC R-PAPERS R-USB R-LAPTOP R-SERVER R-SHARE R-BADGE\n" ;;
  esac
}

answer_lab() {
  [[ -d "$WS/office-audit" ]] || { fail "Run 'cyberlab start 4' first."; exit 1; }
  local valid=" R-STICKY R-LOCKPC R-PAPERS R-USB R-LAPTOP R-SERVER R-SHARE R-BADGE "
  printf "\n  Enter at least 6 REAL risk codes separated by spaces\n"
  printf "  (e.g. R-STICKY R-USB ...): "
  local raw=""
  read -r raw
  raw="$(printf "%s" "$raw" | tr 'a-z,' 'A-Z ')"

  local seen=" " count=0 code
  for code in $raw; do
    if [[ "$valid" == *" $code "* && "$seen" != *" $code "* ]]; then
      seen="${seen}${code} "
      count=$((count + 1))
    fi
  done

  if [[ "$count" -lt 6 ]]; then
    fail "Found only $count valid real risk code(s) (need at least 6). Check the audit logs and retry!"
    exit 1
  fi
  ok "Nice spotting! Recognized $count / 8 real security risks."

  printf "\n  Now match each statement with [T]hreat, [V]ulnerability, or [R]isk:\n"
  printf "  1) An unlocked laptop left on a lounge table [T/V/R]: "
  read -r q1
  printf "  2) A thief or malicious visitor looking to steal data [T/V/R]: "
  read -r q2
  printf "  3) Chance & damage of customer data leaking from that unlocked laptop [T/V/R]: "
  read -r q3

  q1="$(printf "%s" "$q1" | tr 'a-z' 'A-Z' | cut -c1)"
  q2="$(printf "%s" "$q2" | tr 'a-z' 'A-Z' | cut -c1)"
  q3="$(printf "%s" "$q3" | tr 'a-z' 'A-Z' | cut -c1)"

  if [[ "$q1" == "V" && "$q2" == "T" && "$q3" == "R" ]]; then
    ok "All 3 Threat / Vulnerability / Risk matches correct!"
    printf "PASSED:%s\n" "$count" > "$ANS_FILE"
    cyberlab_next_hint="Run 'cyberlab verify 4' to claim your flag!"
    info "$cyberlab_next_hint"
  else
    fail "Matching mismatch (you gave: $q1/$q2/$q3). Hint: Weakness=V, Attacker=T, Chance+Impact=R. Retry 'cyberlab answer 4'!"
    exit 1
  fi
}

verify() {
  if [[ -f "$ANS_FILE" ]] && grep -q "^PASSED:" "$ANS_FILE"; then
    local c
    c="$(cut -d: -f2 "$ANS_FILE")"
    ok "Lab 04 verified ($c/8 risks found + Threat/Vulnerability/Risk matched)!"
    print_flag_banner "lab04"
    return 0
  fi
  fail "Lab 04 not completed yet. Inspect $WS/office-audit/ then run 'cyberlab answer 4'."
  exit 1
}

case "$ACTION" in
  start) start_lab ;;
  brief) brief ;;
  hint) hint ;;
  answer) answer_lab ;;
  verify) verify ;;
  *) err "Unsupported action '$ACTION' for Lab 04." ; exit 1 ;;
esac
