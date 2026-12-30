#!/usr/bin/env bash
# Lab 05 — Which Risk Should We Fix First? (Risk Assessment)
set -euo pipefail
# shellcheck disable=SC1091
source "$CYBERLAB_REPO_ROOT/Day1/lib/common.sh"

WS="$(lab_ws_dir 5)"
ACTION="${1:-brief}"
ANS_FILE="$WS/.solved"

brief() {
  printf "\n%s=== LAB 05: Which Risk Should We Fix First? (Risk Assessment · 100 XP) ===%s\n\n" "$C_CYAN$C_BOLD" "$C_RESET"
  cat << EOF
Scenario:
  Five security issues landed on your desk today. Score each one using:
    Risk Score = Likelihood (1-5) x Impact (1-5)
    1-4 Low | 5-9 Medium | 10-16 High | 17-25 Critical

Workspace: $WS/risk-register

Mission:
  1. Read the matrix and all 5 dossiers:
       cat $WS/risk-register/RISK_MATRIX.txt
       cat $WS/risk-register/0*.txt
  2. Calculate each score, pick the best fix, and rank #1 -> #5!
  3. Submit interactively:  cyberlab answer 5
  4. Claim your flag:       cyberlab verify 5
EOF
}

start_lab() {
  rm -rf "$WS"
  mkdir -p "$WS/risk-register"
  cat << 'EOF' > "$WS/risk-register/RISK_MATRIX.txt"
         Impact ->     1        2        3        4        5
  Likelihood
     L5                5       10       15       20       25
     L4                4        8       12       16       20
     L3                3        6        9       12       15
     L2                2        4        6        8       10
     L1                1        2        3        4        5

Tiers: 1-4 Low | 5-9 Medium | 10-16 High | 17-25 Critical
EOF
  cat << 'EOF' > "$WS/risk-register/01-passwords.txt"
ID: PASS  |  Publicly exposed customer passwords
Context: Plain-text file containing live customer logins exposed in a public web folder.
Evidence: Likelihood = 5 (bots scan constantly) | Impact = 5 (severe breach & fines)
Control choices:
  [A] Remove file, rotate passwords, store hashed passwords
  [B] Rename the file inside the same public folder
EOF
  cat << 'EOF' > "$WS/risk-register/02-backups.txt"
ID: BACK  |  Missing database backups
Context: Order database has had zero working backups for 3 months.
Evidence: Likelihood = 3 (drive failure/ransomware happens) | Impact = 5 (halts business)
Control choices:
  [A] Put a "Handle Carefully" sticker on the server
  [B] Automate 3-2-1 backups and test restores regularly
EOF
  cat << 'EOF' > "$WS/risk-register/03-antivirus.txt"
ID: AVIR  |  Outdated antivirus on staff laptops
Context: 12 office laptops have not updated antivirus signatures in 6 weeks.
Evidence: Likelihood = 3 (weekly email attachments) | Impact = 4 (several laptops infected)
Control choices:
  [A] Enable automatic updates & central monitoring
  [B] Uninstall antivirus to stop update pop-ups
EOF
  cat << 'EOF' > "$WS/risk-register/04-workstation.txt"
ID: LOCK  |  Unlocked reception workstation
Context: Front-desk PC stays unlocked during short tea breaks.
Evidence: Likelihood = 3 (visitors pass occasionally) | Impact = 3 (moderate visitor log leak)
Control choices:
  [A] Hide the mouse inside a drawer
  [B] Enforce 2-minute auto-lock and lock screens when away
EOF
  cat << 'EOF' > "$WS/risk-register/05-printer.txt"
ID: PRNT  |  Nonessential lobby printer failure
Context: Extra color printer for flyers has a paper jam; staff can print upstairs.
Evidence: Likelihood = 2 | Impact = 2 (minor inconvenience)
Control choices:
  [A] Log a normal low-priority maintenance ticket
  [B] Shut down the entire company network right away
EOF
  ok "Created Lab 05 risk register at $WS/risk-register"
  brief
}

hint() {
  local lvl
  lvl="$(get_next_hint_level "lab05")"
  info "Lab 05 Hint (Level $lvl / 3):"
  case "$lvl" in
    1) printf "  Multiply the Evidence numbers in each file inside %s/risk-register/.\n" "$WS" ;;
    2) printf "  Scores: PASS=25, BACK=15, AVIR=12, LOCK=9, PRNT=4.\n" ;;
    3) printf "  Order: PASS BACK AVIR LOCK PRNT  |  Controls: A B A B A\n" ;;
  esac
}

answer_lab() {
  [[ -d "$WS/risk-register" ]] || { fail "Run 'cyberlab start 5' first."; exit 1; }
  printf "\n  Enter priority order (highest risk first) using IDs PASS BACK AVIR LOCK PRNT\n"
  printf "  Order: "
  read -r order_raw
  order_raw="$(printf "%s" "$order_raw" | tr 'a-z,' 'A-Z ' | awk '{$1=$1;print}')"

  printf "\n  Enter Risk Scores (L x I) for PASS, BACK, AVIR, LOCK, PRNT (5 numbers): "
  read -r s_pass s_back s_avir s_lock s_prnt

  printf "\n  Enter best control letter (A or B) for PASS BACK AVIR LOCK PRNT: "
  read -r c_pass c_back c_avir c_lock c_prnt
  c_pass="$(printf "%s" "$c_pass" | tr 'a-z' 'A-Z')"
  c_back="$(printf "%s" "$c_back" | tr 'a-z' 'A-Z')"
  c_avir="$(printf "%s" "$c_avir" | tr 'a-z' 'A-Z')"
  c_lock="$(printf "%s" "$c_lock" | tr 'a-z' 'A-Z')"
  c_prnt="$(printf "%s" "$c_prnt" | tr 'a-z' 'A-Z')"

  local ok_all=1
  [[ "$order_raw" == "PASS BACK AVIR LOCK PRNT" ]] && ok "Priority order matches (25 -> 15 -> 12 -> 9 -> 4)!" || { fail "Priority order incorrect (expected highest to lowest)."; ok_all=0; }
  if [[ "$s_pass" == "25" && "$s_back" == "15" && "$s_avir" == "12" && "$s_lock" == "9" && "$s_prnt" == "4" ]]; then
    ok "All 5 Risk Score calculations are exact!"
  else
    fail "One or more scores are off (check L x I inside each dossier)."
    ok_all=0
  fi
  if [[ "$c_pass" == "A" && "$c_back" == "B" && "$c_avir" == "A" && "$c_lock" == "B" && "$c_prnt" == "A" ]]; then
    ok "All 5 preventive controls are optimal!"
  else
    fail "One or more control choices do not reduce the root cause."
    ok_all=0
  fi

  if [[ "$ok_all" -eq 1 ]]; then
    echo "PASSED" > "$ANS_FILE"
    info "Run 'cyberlab verify 5' to claim your flag!"
  else
    exit 1
  fi
}

verify() {
  if [[ -f "$ANS_FILE" ]]; then
    ok "Lab 05 verified!"
    print_flag_banner "lab05"
    return 0
  fi
  fail "Lab 05 not completed yet. Run 'cyberlab answer 5' after reviewing $WS/risk-register/."
  exit 1
}

case "$ACTION" in
  start) start_lab ;;
  brief) brief ;;
  hint) hint ;;
  answer) answer_lab ;;
  verify) verify ;;
  *) err "Unsupported action '$ACTION' for Lab 05." ; exit 1 ;;
esac
