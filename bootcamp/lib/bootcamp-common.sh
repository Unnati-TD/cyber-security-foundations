#!/usr/bin/env bash
# Shared pure-Bash helpers for Hack to Protect Bootcamp modules (Days 2-7).
# Sources Day1/lib/common.sh without altering Day 1 XP or badge state.

BOOTCAMP_PROGRESS_FILE="$CYBERLAB_STATE_DIR/bootcamp_progress.tsv"
BOOTCAMP_KEYS="d2 d3 d4 d5 d6 d7-f1 d7-f2 d7-f3 d7-f4 d7-f5"

ensure_bootcamp_state() {
  ensure_state
  touch "$BOOTCAMP_PROGRESS_FILE"
}

bootcamp_flag_for() {
  local key="$1"
  local seed hash
  seed="$(get_seed)"
  hash="$(sha256_text "HTP-BOOTCAMP-V1::${seed}::${key}")"
  printf "FLAG{%s-%s}" "$key" "${hash:0:10}"
}

bootcamp_match_flag() {
  local submitted="$1"
  local key expected
  for key in $BOOTCAMP_KEYS; do
    expected="$(bootcamp_flag_for "$key")"
    if [[ "$submitted" == "$expected" ]]; then
      printf "%s" "$key"
      return 0
    fi
  done
  return 1
}

bootcamp_title() {
  case "$1" in
    d2)    printf "Day 2: Linux for Security" ;;
    d3)    printf "Day 3: Networks and Scanning" ;;
    d4)    printf "Day 4: Web Attacks and Defences" ;;
    d5)    printf "Day 5: Detect and Respond (SOC & IR)" ;;
    d6)    printf "Day 6: Cloud Security (CNAPP vs CSPM)" ;;
    d7-f1) printf "Day 7 Flag 1: Phishing Email Clue" ;;
    d7-f2) printf "Day 7 Flag 2: Linux Hidden File" ;;
    d7-f3) printf "Day 7 Flag 3: Network Scan Service" ;;
    d7-f4) printf "Day 7 Flag 4: Auth Log Suspicious IP" ;;
    d7-f5) printf "Day 7 Flag 5: Cloud CSPM Misconfig" ;;
    d7)    printf "Day 7: CTF Challenge, Careers & Q&A" ;;
    *)     printf "%s" "$1" ;;
  esac
}

bootcamp_is_solved() {
  local key="$1"
  ensure_bootcamp_state
  grep -q "^${key}"$'\t' "$BOOTCAMP_PROGRESS_FILE" 2>/dev/null
}

bootcamp_d7_solved_count() {
  ensure_bootcamp_state
  awk -F'\t' '$1 ~ /^d7-f[1-5]$/ {c++} END {print c+0}' "$BOOTCAMP_PROGRESS_FILE"
}

bootcamp_record_solve() {
  local key="$1"
  ensure_bootcamp_state
  if bootcamp_is_solved "$key"; then
    warn "$key already recorded! Duplicate entry ignored."
    return 0
  fi
  local title
  title="$(bootcamp_title "$key")"
  printf "%s\t%s\t%s\n" "$key" "$(date '+%Y-%m-%d %H:%M:%S')" "$title" >> "$BOOTCAMP_PROGRESS_FILE"
  record_history "Completed bootcamp item $key: $title"
  printf "\n  %s✓ ACCEPTED!%s %s\n" "$C_GREEN$C_BOLD" "$C_RESET" "$title"
  if [[ "$key" == d7-f* ]]; then
    local c
    c="$(bootcamp_d7_solved_count)"
    printf "  Day 7 CTF Progress: %s%s / 5 flags%s\n" "$C_YELLOW$C_BOLD" "$c" "$C_RESET"
    if [[ "$c" -eq 5 ]]; then
      bootcamp_print_certificate
    fi
  fi
  printf "\n"
}

bootcamp_print_flag_banner() {
  local key="$1"
  local flag
  flag="$(bootcamp_flag_for "$key")"
  printf "\n  %s+----------------------------------------------------+%s\n" "$C_GREEN" "$C_RESET"
  printf "  %s|  MODULE CHECK PASSED! YOUR UNIQUE CTF FLAG:        |%s\n" "$C_GREEN$C_BOLD" "$C_RESET"
  printf "  %s|  %-50s|%s\n" "$C_YELLOW$C_BOLD" "$flag" "$C_RESET"
  printf "  %s+----------------------------------------------------+%s\n" "$C_GREEN" "$C_RESET"
  printf "  Submit it now:  %scyberlab submit '%s'%s\n\n" "$C_CYAN$C_BOLD" "$flag" "$C_RESET"
}

bootcamp_print_certificate() {
  local student_name="${CYBERLAB_PARTICIPANT_NAME:-Bootcamp Participant}"
  local raw cert_id date_str out_file
  if [[ -t 0 && -t 1 && "${CYBERLAB_NO_PROMPT:-0}" != "1" && -z "${CYBERLAB_PARTICIPANT_NAME:-}" ]]; then
    printf "  All 5 CTF flags solved! Enter your name for the participation certificate: "
    read -r student_name || true
    [[ -z "$student_name" ]] && student_name="Bootcamp Participant"
  fi
  raw="$(sha256_text "$(get_seed)::HTP-CERT::$(date +%s)" | tr 'a-f' 'A-F')"
  cert_id="HTP-$(date +%Y)-${raw:0:4}-${raw:4:4}"
  date_str="$(date '+%Y-%m-%d')"
  out_file="$CYBERLAB_WORKSPACE/htp-certificate-${cert_id}.txt"
  cat << EOF > "$out_file"
========================================================================
                       CERTIFICATE OF PARTICIPATION
              Hack to Protect: Free Ethical Hacking Bootcamp
========================================================================

       Organised by : Indian Open Source Community
       Sponsored by : Unnati Development and Training Centre Pvt. Ltd.

       This certifies that:

                          $student_name

       successfully completed the hands-on beginner CTF challenge
       (all 5 flags verified) during the Hack to Protect live bootcamp.

       Completion Date : $date_str
       Completion ID   : $cert_id

       NOTE: This locally generated certificate records bootcamp
       participation and is not an accredited professional certification.
========================================================================
EOF
  printf "\n"
  cat "$out_file"
  ok "Saved participation certificate to: $out_file"
}

bootcamp_ws_dir() {
  local key="$1"
  case "$key" in
    d2) printf "%s/day2" "$CYBERLAB_WORKSPACE" ;;
    d3) printf "%s/day3" "$CYBERLAB_WORKSPACE" ;;
    d4) printf "%s/day4" "$CYBERLAB_WORKSPACE" ;;
    d5) printf "%s/day5" "$CYBERLAB_WORKSPACE" ;;
    d6) printf "%s/day6" "$CYBERLAB_WORKSPACE" ;;
    d7) printf "%s/day7" "$CYBERLAB_WORKSPACE" ;;
  esac
}
