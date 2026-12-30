#!/usr/bin/env bash
# Shared pure-Bash helpers for Cyber Security Foundations CTF (zero Python/Node/Docker).

CYBERLAB_VERSION="2.0.0"
CYBERLAB_STATE_DIR="${CYBERLAB_STATE_DIR:-$HOME/.cyberlab}"
CYBERLAB_WORKSPACE="${CYBERLAB_WORKSPACE:-$HOME/cyber-ctf}"
PROGRESS_FILE="$CYBERLAB_STATE_DIR/progress.tsv"
BADGES_FILE="$CYBERLAB_STATE_DIR/badges.tsv"
HINTS_FILE="$CYBERLAB_STATE_DIR/hints.tsv"
HISTORY_FILE="$CYBERLAB_STATE_DIR/history.log"
SEED_FILE="$CYBERLAB_STATE_DIR/seed"
BOSS_BEST_FILE="$CYBERLAB_STATE_DIR/boss_best"

if [[ -t 1 && -z "${NO_COLOR:-}" ]]; then
  C_RESET=$'\033[0m'; C_BOLD=$'\033[1m'; C_DIM=$'\033[2m'
  C_BLUE=$'\033[34m'; C_CYAN=$'\033[36m'; C_GREEN=$'\033[32m'
  C_YELLOW=$'\033[33m'; C_RED=$'\033[31m'; C_MAGENTA=$'\033[35m'
else
  C_RESET=""; C_BOLD=""; C_DIM=""
  C_BLUE=""; C_CYAN=""; C_GREEN=""
  C_YELLOW=""; C_RED=""; C_MAGENTA=""
fi

ok()   { printf "  %s[OK]%s   %s\n" "$C_GREEN$C_BOLD" "$C_RESET" "$1"; }
warn() { printf "  %s[WARN]%s %s\n" "$C_YELLOW$C_BOLD" "$C_RESET" "$1"; }
fail() { printf "  %s[FAIL]%s %s\n" "$C_RED$C_BOLD" "$C_RESET" "$1"; }
info() { printf "%s==>%s %s\n" "$C_BLUE$C_BOLD" "$C_RESET" "$1"; }
err()  { printf "%sError:%s %s\n" "$C_RED$C_BOLD" "$C_RESET" "$1" >&2; }

sha256_text() {
  local input="$1"
  if command -v sha256sum >/dev/null 2>&1; then
    printf "%s" "$input" | sha256sum | awk '{print $1}'
  elif command -v shasum >/dev/null 2>&1; then
    printf "%s" "$input" | shasum -a 256 | awk '{print $1}'
  else
    err "Neither sha256sum nor shasum is installed."
    return 1
  fi
}

sha256_file() {
  local file="$1"
  if command -v sha256sum >/dev/null 2>&1; then
    sha256sum "$file" | awk '{print $1}'
  elif command -v shasum >/dev/null 2>&1; then
    shasum -a 256 "$file" | awk '{print $1}'
  else
    err "Neither sha256sum nor shasum is installed."
    return 1
  fi
}

file_mode_octal() {
  local target="$1"
  if stat -c '%a' "$target" >/dev/null 2>&1; then
    stat -c '%a' "$target"
  else
    stat -f '%Lp' "$target"
  fi
}

ensure_state() {
  mkdir -p "$CYBERLAB_STATE_DIR" "$CYBERLAB_WORKSPACE"
  chmod 700 "$CYBERLAB_STATE_DIR" 2>/dev/null || true
  if [[ ! -s "$SEED_FILE" ]]; then
    local raw
    if [[ -r /dev/urandom ]] && command -v od >/dev/null 2>&1; then
      raw="$(od -An -N16 -tx1 /dev/urandom | tr -d ' \n')"
    else
      raw="$(sha256_text "$$-$(date +%s)-$RANDOM-${USER:-learner}")"
    fi
    printf "%s\n" "$raw" > "$SEED_FILE"
    chmod 600 "$SEED_FILE" 2>/dev/null || true
  fi
  touch "$PROGRESS_FILE" "$BADGES_FILE" "$HINTS_FILE" "$HISTORY_FILE"
}

get_seed() {
  ensure_state
  head -n 1 "$SEED_FILE"
}

# Dynamic per-learner flag derivation (no plaintext flags sitting inside lab files!)
flag_for_lab() {
  local lab_key="$1" # lab01 .. lab08, boss
  local seed hash short
  seed="$(get_seed)"
  hash="$(sha256_text "CFL-CTF-V2::${seed}::${lab_key}")"
  short="${hash:0:10}"
  printf "FLAG{%s-%s}" "$lab_key" "$short"
}

# Verify submitted flag against all lab keys without leaking any other flag
match_submitted_flag() {
  local submitted="$1"
  local key expected
  for key in lab01 lab02 lab03 lab04 lab05 lab06 lab07 lab08 boss; do
    expected="$(flag_for_lab "$key")"
    if [[ "$submitted" == "$expected" ]]; then
      printf "%s" "$key"
      return 0
    fi
  done
  return 1
}

normalize_lab_num() {
  local raw="$1"
  raw="${raw#lab}"
  raw="${raw#lab-}"
  raw="${raw#0}"
  case "$raw" in
    1|2|3|4|5|6|7|8) printf "%s" "$raw" ;;
    boss|final|exam) printf "boss" ;;
    *) return 1 ;;
  esac
}

lab_key_from_num() {
  local n="$1"
  if [[ "$n" == "boss" ]]; then
    printf "boss"
  else
    printf "lab0%s" "$n"
  fi
}

lab_title() {
  case "$1" in
    1|lab01) printf "Who Can Read My Secret? (Confidentiality)" ;;
    2|lab02) printf "Has My File Been Changed? (Integrity)" ;;
    3|lab03) printf "Why Is My Website Down? (Availability)" ;;
    4|lab04) printf "Spot the Security Risk (Threats & Vulnerabilities)" ;;
    5|lab05) printf "Which Risk Should We Fix First? (Risk Assessment)" ;;
    6|lab06) printf "Guess the Malware (Malware Awareness)" ;;
    7|lab07) printf "Can You Spot the Fake Email? (Phishing)" ;;
    8|lab08) printf "Recover Your Locked Files (Ransomware Recovery)" ;;
    boss)    printf "Junior Security Analyst — Final Boss CTF" ;;
  esac
}

lab_slug() {
  case "$1" in
    1|lab01) printf "01-confidentiality" ;;
    2|lab02) printf "02-integrity" ;;
    3|lab03) printf "03-availability" ;;
    4|lab04) printf "04-office-risks" ;;
    5|lab05) printf "05-risk-matrix" ;;
    6|lab06) printf "06-malware" ;;
    7|lab07) printf "07-phishing" ;;
    8|lab08) printf "08-ransomware-recovery" ;;
    boss)    printf "boss-assessment" ;;
  esac
}

lab_ws_dir() {
  local n="$1"
  if [[ "$n" == "boss" ]]; then
    printf "%s/boss" "$CYBERLAB_WORKSPACE"
  else
    printf "%s/lab-0%s" "$CYBERLAB_WORKSPACE" "$n"
  fi
}

is_lab_solved() {
  local key="$1"
  ensure_state
  grep -q "^${key}"$'\t' "$PROGRESS_FILE" 2>/dev/null
}

total_xp() {
  ensure_state
  awk -F'\t' '{s+=$2} END {print s+0}' "$PROGRESS_FILE"
}

solved_lab_count() {
  ensure_state
  awk -F'\t' '$1 ~ /^lab0[1-8]$/ {c++} END {print c+0}' "$PROGRESS_FILE"
}

record_history() {
  local msg="$1"
  ensure_state
  printf "%s\t%s\n" "$(date '+%Y-%m-%d %H:%M:%S')" "$msg" >> "$HISTORY_FILE"
}

unlock_badge() {
  local id="$1" title="$2"
  ensure_state
  if ! grep -q "^${id}"$'\t' "$BADGES_FILE" 2>/dev/null; then
    printf "%s\t%s\t%s\n" "$id" "$title" "$(date '+%Y-%m-%d')" >> "$BADGES_FILE"
    printf "  %s★ Badge Unlocked:%s %s\n" "$C_YELLOW$C_BOLD" "$C_RESET" "$title"
    record_history "Badge unlocked: $title"
  fi
}

evaluate_badges() {
  local count
  count="$(solved_lab_count)"
  [[ "$count" -ge 1 ]] && unlock_badge "first-step" "First Step"
  is_lab_solved "lab01" && unlock_badge "privacy-protector" "Privacy Protector"
  is_lab_solved "lab02" && unlock_badge "integrity-inspector" "Integrity Inspector"
  is_lab_solved "lab03" && unlock_badge "availability-hero" "Availability Hero"
  if is_lab_solved "lab04" && is_lab_solved "lab05"; then
    unlock_badge "risk-detective" "Risk Detective"
  fi
  is_lab_solved "lab06" && unlock_badge "malware-investigator" "Malware Investigator"
  is_lab_solved "lab07" && unlock_badge "phishing-detective" "Phishing Detective"
  is_lab_solved "lab08" && unlock_badge "recovery-specialist" "Recovery Specialist"
  if is_lab_solved "lab01" && is_lab_solved "lab02" && is_lab_solved "lab03"; then
    unlock_badge "cia-triad-master" "CIA Triad Master"
  fi
  if is_lab_solved "boss"; then
    unlock_badge "graduate" "Cyber Security Foundations Graduate"
  fi
}

# Prevents duplicate XP; never deducts XP.
record_solve() {
  local key="$1"
  local xp="${2:-100}"
  ensure_state
  if is_lab_solved "$key"; then
    warn "$key already solved! Zero duplicate XP added (current XP: $(total_xp))."
    return 0
  fi
  local title
  title="$(lab_title "$key")"
  printf "%s\t%s\t%s\t%s\n" "$key" "$xp" "$(date '+%Y-%m-%d %H:%M:%S')" "$title" >> "$PROGRESS_FILE"
  record_history "Solved $key (+$xp XP): $title"
  printf "\n  %s✓ ACCEPTED!%s %s\n" "$C_GREEN$C_BOLD" "$C_RESET" "$title"
  if [[ "$xp" -gt 0 ]]; then
    printf "  %s+%s XP%s earned! Total Lab XP: %s%s / 800%s\n" \
      "$C_YELLOW$C_BOLD" "$xp" "$C_RESET" "$C_BOLD" "$(total_xp)" "$C_RESET"
  fi
  evaluate_badges
  printf "\n"
}

draw_bar() {
  local current="$1" max="$2" width="${3:-24}"
  local filled=0 empty i bar=""
  if [[ "$max" -gt 0 ]]; then
    filled=$(( (current * width) / max ))
  fi
  [[ "$filled" -gt "$width" ]] && filled="$width"
  empty=$(( width - filled ))
  for ((i=0; i<filled; i++)); do bar="${bar}#"; done
  for ((i=0; i<empty; i++)); do bar="${bar}-"; done
  printf "[%s]" "$bar"
}

get_next_hint_level() {
  local key="$1"
  ensure_state
  local cur
  cur="$(awk -F'\t' -v k="$key" '$1==k {v=$2} END {print v+0}' "$HINTS_FILE")"
  local next=$(( cur + 1 ))
  [[ "$next" -gt 3 ]] && next=3
  # Update hints.tsv cleanly
  local tmp
  tmp="$(mktemp)"
  awk -F'\t' -v k="$key" '$1!=k' "$HINTS_FILE" > "$tmp" || true
  printf "%s\t%s\n" "$key" "$next" >> "$tmp"
  mv "$tmp" "$HINTS_FILE"
  printf "%s" "$next"
}

print_flag_banner() {
  local key="$1"
  local flag
  flag="$(flag_for_lab "$key")"
  printf "\n  %s+----------------------------------------------------+%s\n" "$C_GREEN" "$C_RESET"
  printf "  %s|  CHALLENGE SOLVED! YOUR UNIQUE CTF FLAG:           |%s\n" "$C_GREEN$C_BOLD" "$C_RESET"
  printf "  %s|  %-50s|%s\n" "$C_YELLOW$C_BOLD" "$flag" "$C_RESET"
  printf "  %s+----------------------------------------------------+%s\n" "$C_GREEN" "$C_RESET"
  printf "  Submit it now:  %scyberlab submit '%s'%s\n\n" "$C_CYAN$C_BOLD" "$flag" "$C_RESET"
}

json_escape() {
  local s="$1"
  s="${s//\\/\\\\}"
  s="${s//\"/\\\"}"
  s="${s//$'\n'/\\n}"
  s="${s//$'\r'/}"
  s="${s//$'\t'/ }"
  printf "%s" "$s"
}

csv_escape() {
  local s="$1"
  # Neutralize spreadsheet formula injection
  case "$s" in
    =*|+*|-*|@*|$'\t'*|$'\r'*) s="'$s" ;;
  esac
  s="${s//\"/\"\"}"
  printf '"%s"' "$s"
}

generate_cert_id() {
  local raw
  raw="$(sha256_text "$(get_seed)::$(date +%s)::$RANDOM" | tr 'a-f' 'A-F')"
  printf "CFL-%s-%s-%s" "$(date +%Y)" "${raw:0:4}" "${raw:4:4}"
}

print_and_save_certificate() {
  local student_name="$1"
  local score="$2"
  local cert_id="$3"
  local date_str
  date_str="$(date '+%Y-%m-%d')"
  local out_file="$CYBERLAB_WORKSPACE/certificate-${cert_id}.txt"
  cat << EOF > "$out_file"
========================================================================
               CERTIFICATE OF COMPLETION - CYBER SECURITY
                            FOUNDATIONS (DAY 1)
========================================================================

                      Awarded by: Cyber Foundations CTF

     This certifies that:

                        $student_name

     has successfully completed the hands-on shell-based
     Cyber Security Foundations (Day 1) Final Boss Assessment.

     Assessment Score : $score / 100  (Passing: 70%)
     Completion Date  : $date_str
     Completion ID    : $cert_id

     NOTE: This locally generated certificate records course
     completion and is not an accredited professional certification.
========================================================================
EOF
  printf "\n"
  cat "$out_file"
  ok "Saved certificate to: $out_file"
}
