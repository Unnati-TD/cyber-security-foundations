#!/usr/bin/env bash
# Final Boss CTF — Junior Security Analyst Assessment (100 marks · 70% pass)
set -euo pipefail
# shellcheck disable=SC1091
source "$CYBERLAB_REPO_ROOT/Day1/lib/common.sh"

WS="$(lab_ws_dir boss)"
ACTION="${1:-brief}"
META="$WS/.boss.meta"
ANS="$WS/.boss.answers"

brief() {
  printf "\n%s=== FINAL BOSS CTF: Junior Security Analyst (100 Marks · 70%% to Pass) ===%s\n\n" "$C_MAGENTA$C_BOLD" "$C_RESET"
  cat << EOF
7 weighted challenges combining every Day 1 skill:
  Task 1 [15 marks]: Lock $WS/payroll.txt to chmod 600
  Task 2 [15 marks]: Inspect $WS/ledger.txt vs ledger.sha256 (tampered or clean?)
  Task 3 [15 marks]: Start & enable $WS/web.sh (run start + enable)
  Task 4 [15 marks]: Inspect $WS/mail.eml (phishing or legit + 1 red flag)
  Task 5 [10 marks]: Identify 2 malware incidents in $WS/malware.log
  Task 6 [10 marks]: Score risk scenario in $WS/risk.txt (L x I + tier)
  Task 7 [20 marks]: Disconnect, report ($WS/recover.sh), restore CleanBackup/ -> Recovered/

Start with:  cyberlab boss
Answer Qs:   cyberlab answer boss
Grade & get Certificate: cyberlab verify boss
EOF
}

start_lab() {
  rm -rf "$WS"
  mkdir -p "$WS/CleanBackup" "$WS/Recovered"

  # Task 1: Confidentiality
  printf "Fictional Payroll Sheet — Owner Only\n" > "$WS/payroll.txt"
  chmod 644 "$WS/payroll.txt"

  # Task 2: Integrity (randomized tampered vs clean)
  local tampered=$(( RANDOM % 2 ))
  printf "Transfer: Rs. 2500\n" | sha256sum | sed 's/-$/ledger.txt/' > "$WS/ledger.sha256"
  if [[ "$tampered" -eq 1 ]]; then
    printf "Transfer: Rs. 25000\n" > "$WS/ledger.txt"
  else
    printf "Transfer: Rs. 2500\n" > "$WS/ledger.txt"
  fi
  printf "TAMPERED=%s\n" "$tampered" > "$META"

  # Task 3: Availability
  printf "STATUS=stopped\nAUTOSTART=disabled\n" > "$WS/web.conf"
  cat << 'EOF' > "$WS/web.sh"
#!/usr/bin/env bash
set -euo pipefail
D="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
setv(){ local t; t="$(mktemp)"; awk -F= -v k="$1" -v v="$2" 'BEGIN{OFS="="} $1==k {$2=v} {print}' "$D/web.conf" > "$t"; mv "$t" "$D/web.conf"; }
case "${1:-status}" in
  start) setv STATUS running; echo "[ok] Web service started." ;;
  enable) setv AUTOSTART enabled; echo "[ok] Auto-start enabled." ;;
  *) cat "$D/web.conf" ;;
esac
EOF
  chmod +x "$WS/web.sh"

  # Task 4: Phishing
  cat << 'EOF' > "$WS/mail.eml"
From: "IT Desk" <urgent@reset-student-pass-now.example>
Reply-To: collect@fake-inbox.example
Authentication-Results: spf=fail
Subject: Account Deleted in 1 Hour — Enter Password & OTP Now

Click http://reset-student-pass-now.example/login to keep your account.
EOF

  # Task 5: Malware
  cat << 'EOF' > "$WS/malware.log"
[A] Disguised as a free calculator app, secretly opens a remote backdoor.
[B] Copies itself across campus Wi-Fi automatically with zero user clicks.
EOF

  # Task 6: Risk
  cat << 'EOF' > "$WS/risk.txt"
Scenario: Missing database backups (Likelihood=3, Impact=5).
What is Score (L x I) and Tier (Low/Medium/High/Critical)?
EOF

  # Task 7: Recovery
  printf "Final Boss Report — Clean Copy\n" > "$WS/CleanBackup/report.pdf"
  printf "NETWORK=connected\nREPORTED=0\n" > "$WS/recover.state"
  cat << 'EOF' > "$WS/recover.sh"
#!/usr/bin/env bash
set -euo pipefail
D="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
setv(){ local t; t="$(mktemp)"; awk -F= -v k="$1" -v v="$2" 'BEGIN{OFS="="} $1==k {$2=v} {print}' "$D/recover.state" > "$t"; mv "$t" "$D/recover.state"; }
case "${1:-status}" in
  disconnect) setv NETWORK disconnected; echo "[ok] Network disconnected." ;;
  report) setv REPORTED 1; echo "[ok] Reported to IT — clean backup ready!" ;;
  *) cat "$D/recover.state" ;;
esac
EOF
  chmod +x "$WS/recover.sh"

  printf "START_EPOCH=%s\n" "$(date +%s)" >> "$META"
  ok "Final Boss CTF workspace created at $WS"
  brief
}

hint() {
  info "Boss CTF Tips:"
  printf "  1) chmod 600 %s/payroll.txt\n" "$WS"
  printf "  2) sha256sum -c %s/ledger.sha256\n" "$WS"
  printf "  3) %s/web.sh start && %s/web.sh enable\n" "$WS" "$WS"
  printf "  4) %s/recover.sh disconnect && %s/recover.sh report && cp %s/CleanBackup/report.pdf %s/Recovered/\n" "$WS" "$WS" "$WS" "$WS"
  printf "  5) Then run: cyberlab answer boss && cyberlab verify boss\n"
}

answer_lab() {
  [[ -f "$META" ]] || { fail "Run 'cyberlab boss' first."; exit 1; }
  printf "\n  Task 2 — Is ledger.txt [T]ampered or [C]lean? "
  read -r q_int
  printf "  Task 4 — Is mail.eml [P]hishing or [L]egitimate? "
  read -r q_phish
  printf "  Task 4 — One warning sign (e.g. urgency, domain, otp, spf, link): "
  read -r q_flag
  printf "  Task 5A — Malware [A] category: "
  read -r q_ma
  printf "  Task 5B — Malware [B] category: "
  read -r q_mb
  printf "  Task 6 — Risk score (number): "
  read -r q_rscore
  printf "  Task 6 — Risk tier (Low/Medium/High/Critical): "
  read -r q_rtier

  cat << EOF > "$ANS"
INT=$(printf "%s" "$q_int" | tr 'a-z' 'A-Z' | cut -c1)
PHISH=$(printf "%s" "$q_phish" | tr 'a-z' 'A-Z' | cut -c1)
PFLAG=$(printf "%s" "$q_flag" | tr 'A-Z' 'a-z' | tr -d '[:space:]')
MA=$(printf "%s" "$q_ma" | tr 'A-Z' 'a-z' | tr -d '[:space:]')
MB=$(printf "%s" "$q_mb" | tr 'A-Z' 'a-z' | tr -d '[:space:]')
RSCORE=$(printf "%s" "$q_rscore" | tr -d '[:space:]')
RTIER=$(printf "%s" "$q_rtier" | tr 'A-Z' 'a-z' | tr -d '[:space:]')
EOF
  ok "Saved Boss answers. Run 'cyberlab verify boss' to grade!"
}

verify() {
  [[ -f "$META" ]] || { fail "Run 'cyberlab boss' first."; exit 1; }
  get_kv() { [[ -f "$1" ]] && awk -F= -v k="$2" '$1==k {print $2; exit}' "$1" || true; }

  local tampered total=0
  tampered="$(get_kv "$META" TAMPERED)"

  # Task 1 (15)
  local m s1=0
  m="$(file_mode_octal "$WS/payroll.txt")"
  [[ "$m" == "600" ]] && s1=15
  printf "  Task 1 (Confidentiality) : %2d / 15  (mode=%s)\n" "$s1" "$m"

  # Task 2 (15)
  local exp_int="C" got_int s2=0
  [[ "$tampered" == "1" ]] && exp_int="T"
  got_int="$(get_kv "$ANS" INT)"
  [[ "$got_int" == "$exp_int" ]] && s2=15
  printf "  Task 2 (Integrity)       : %2d / 15\n" "$s2"

  # Task 3 (15)
  local s3=0
  [[ "$(get_kv "$WS/web.conf" STATUS)" == "running" ]] && s3=$((s3 + 10))
  [[ "$(get_kv "$WS/web.conf" AUTOSTART)" == "enabled" ]] && s3=$((s3 + 5))
  printf "  Task 3 (Availability)    : %2d / 15\n" "$s3"

  # Task 4 (15)
  local s4=0 pf
  [[ "$(get_kv "$ANS" PHISH)" == "P" ]] && s4=$((s4 + 10))
  pf="$(get_kv "$ANS" PFLAG)"
  case "$pf" in urgency|domain|otp|password|spf|link|url|sender|reply-to|mismatch) s4=$((s4 + 5)) ;; esac
  printf "  Task 4 (Phishing)        : %2d / 15\n" "$s4"

  # Task 5 (10)
  local s5=0
  [[ "$(get_kv "$ANS" MA)" == "trojan" ]] && s5=$((s5 + 5))
  [[ "$(get_kv "$ANS" MB)" == "worm" ]] && s5=$((s5 + 5))
  printf "  Task 5 (Malware)         : %2d / 10\n" "$s5"

  # Task 6 (10)
  local s6=0
  [[ "$(get_kv "$ANS" RSCORE)" == "15" ]] && s6=$((s6 + 6))
  [[ "$(get_kv "$ANS" RTIER)" == "high" ]] && s6=$((s6 + 4))
  printf "  Task 6 (Risk Matrix)     : %2d / 10\n" "$s6"

  # Task 7 (20)
  local s7=0
  [[ "$(get_kv "$WS/recover.state" NETWORK)" == "disconnected" ]] && s7=$((s7 + 5))
  [[ "$(get_kv "$WS/recover.state" REPORTED)" == "1" ]] && s7=$((s7 + 5))
  if [[ -f "$WS/Recovered/report.pdf" ]]; then
    if [[ "$(sha256_file "$WS/Recovered/report.pdf")" == "$(sha256_file "$WS/CleanBackup/report.pdf")" ]]; then
      s7=$((s7 + 10))
    fi
  fi
  printf "  Task 7 (Recovery)        : %2d / 20\n" "$s7"

  total=$((s1 + s2 + s3 + s4 + s5 + s6 + s7))
  printf "\n  TOTAL SCORE: %s%d / 100%s (Passing: 70)\n" "$C_BOLD" "$total" "$C_RESET"

  local prev_best=0
  [[ -s "$BOSS_BEST_FILE" ]] && prev_best="$(head -n 1 "$BOSS_BEST_FILE")"
  if [[ "$total" -gt "$prev_best" ]]; then
    printf "%s\n" "$total" > "$BOSS_BEST_FILE"
  fi

  if [[ "$total" -ge 70 ]]; then
    print_flag_banner "boss"
    local cert_name=""
    if [[ -t 0 && -t 1 && "${CYBERLAB_NO_PROMPT:-0}" != "1" ]]; then
      printf "  Enter your name for your local Completion Certificate (Enter to skip): "
      read -r cert_name || true
    fi
    if [[ -n "$cert_name" ]]; then
      print_and_save_certificate "$cert_name" "$total" "$(generate_cert_id)"
    else
      info "Tip: Re-run 'cyberlab verify boss' interactively anytime to print your certificate."
    fi
    return 0
  else
    fail "Score below 70%. Retry any incomplete tasks and run 'cyberlab verify boss' again!"
    exit 1
  fi
}

case "$ACTION" in
  start) start_lab ;;
  brief) brief ;;
  hint) hint ;;
  answer) answer_lab ;;
  verify) verify ;;
  *) err "Unsupported action '$ACTION' for Boss CTF." ; exit 1 ;;
esac
