#!/usr/bin/env bash
# End-to-end automated test suite for the pure-Bash Cyber Foundations CTF (Day 1).
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
TMP_ROOT="$(mktemp -d)"
trap 'rm -rf "$TMP_ROOT"' EXIT

export CYBERLAB_STATE_DIR="$TMP_ROOT/state"
export CYBERLAB_WORKSPACE="$TMP_ROOT/ws"
export CYBERLAB_REPO_ROOT="$REPO_ROOT"
export NO_COLOR=1
CLI="$REPO_ROOT/scripts/cyberlab"

PASS=0
assert_ok() {
  local label="$1"; shift
  if "$@"; then
    printf "  [PASS] %s\n" "$label"
    PASS=$((PASS + 1))
  else
    printf "  [FAIL] %s\n" "$label" >&2
    exit 1
  fi
}

assert_fail() {
  local label="$1"; shift
  if "$@" >/dev/null 2>&1; then
    printf "  [FAIL] expected failure: %s\n" "$label" >&2
    exit 1
  else
    printf "  [PASS] %s\n" "$label"
    PASS=$((PASS + 1))
  fi
}

extract_flag() {
  grep -oE 'FLAG\{[^}]+\}' | head -n 1
}

printf "\n=== Cyber Foundations CTF — Full Automated Test Suite ===\n\n"

# 1. Syntax checks
assert_ok "bash -n all scripts" bash -n "$REPO_ROOT/install.sh" "$CLI" "$REPO_ROOT/Day1/lib/common.sh" "$REPO_ROOT"/Day1/challenges/*/challenge.sh

# 2. Global install simulation into temp bin dir
mkdir -p "$TMP_ROOT/bin" "$TMP_ROOT/cfg"
assert_ok "install.sh works into custom --bin-dir" env XDG_CONFIG_HOME="$TMP_ROOT/cfg" bash "$REPO_ROOT/install.sh" --bin-dir "$TMP_ROOT/bin" >/dev/null
BIN="$TMP_ROOT/bin/cyberlab"
assert_ok "cyberlab check passes from /tmp" bash -c "cd /tmp && XDG_CONFIG_HOME='$TMP_ROOT/cfg' '$BIN' check >/dev/null"

# 3. Wrong flag rejected
assert_fail "rejects invalid flag" "$CLI" submit "FLAG{not-a-real-flag}"

# 4. Lab 01
"$CLI" start 1 >/dev/null
assert_fail "Lab 01 fails initially" "$CLI" verify 1
chmod 600 "$CYBERLAB_WORKSPACE/lab-01/secret.txt"
F1="$("$CLI" verify 1 | extract_flag)"
assert_ok "Lab 01 emits valid flag & awards 100 XP" "$CLI" submit "$F1" >/dev/null
# Duplicate XP prevention
"$CLI" submit "$F1" >/dev/null
XP_AFTER_DUP="$(awk -F'\t' '{s+=$2} END {print s+0}' "$CYBERLAB_STATE_DIR/progress.tsv")"
assert_ok "Lab 01 duplicate submit keeps XP=100" test "$XP_AFTER_DUP" -eq 100

# 5. Lab 02
"$CLI" start 2 >/dev/null
assert_fail "Lab 02 fails while tampered" "$CLI" verify 2
printf "Account Balance: Rs. 5000\n" > "$CYBERLAB_WORKSPACE/lab-02/balance.txt"
F2="$("$CLI" verify 2 | extract_flag)"
assert_ok "Lab 02 solved & submitted" "$CLI" submit "$F2" >/dev/null

# 6. Lab 03
"$CLI" start 3 >/dev/null
assert_fail "Lab 03 fails while stopped" "$CLI" verify 3
(cd "$CYBERLAB_WORKSPACE/lab-03" && ./service.sh start >/dev/null && ./service.sh enable >/dev/null && ./service.sh restart >/dev/null && ./service.sh check >/dev/null)
F3="$("$CLI" verify 3 | extract_flag)"
assert_ok "Lab 03 solved & submitted" "$CLI" submit "$F3" >/dev/null

# 7. Lab 04
"$CLI" start 4 >/dev/null
assert_fail "Lab 04 fails before answering" "$CLI" verify 4
printf "R-STICKY R-LOCKPC R-PAPERS R-USB R-LAPTOP R-SERVER\nV\nT\nR\n" | "$CLI" answer 4 >/dev/null
F4="$("$CLI" verify 4 | extract_flag)"
assert_ok "Lab 04 solved (6/8 + TVR)" "$CLI" submit "$F4" >/dev/null

# 8. Lab 05
"$CLI" start 5 >/dev/null
assert_fail "Lab 05 fails before answering" "$CLI" verify 5
printf "PASS BACK AVIR LOCK PRNT\n25 15 12 9 4\nA B A B A\n" | "$CLI" answer 5 >/dev/null
F5="$("$CLI" verify 5 | extract_flag)"
assert_ok "Lab 05 solved (order+scores+controls)" "$CLI" submit "$F5" >/dev/null

# 9. Lab 06
"$CLI" start 6 >/dev/null
assert_fail "Lab 06 fails before answering" "$CLI" verify 6
printf "Ransomware\nTrojan\nAdware\nVirus\nKeylogger\nWorm\nSpyware\n" | "$CLI" answer 6 >/dev/null
F6="$("$CLI" verify 6 | extract_flag)"
assert_ok "Lab 06 solved (7/7 malware)" "$CLI" submit "$F6" >/dev/null

# 10. Lab 07
"$CLI" start 7 >/dev/null
assert_fail "Lab 07 fails before answering" "$CLI" verify 7
printf "P\nL\nP\nP\nL\nurgency domain spf\n" | "$CLI" answer 7 >/dev/null
F7="$("$CLI" verify 7 | extract_flag)"
assert_ok "Lab 07 solved (phishing + red flags)" "$CLI" submit "$F7" >/dev/null

# 11. Lab 08
"$CLI" start 8 >/dev/null
assert_fail "Lab 08 fails before containment" "$CLI" verify 8
(cd "$CYBERLAB_WORKSPACE/lab-08" && ./incident.sh disconnect >/dev/null && ./incident.sh report >/dev/null && cp CleanBackup/resume.pdf CleanBackup/photo.jpg CleanBackup/project.txt CleanBackup/marksheet.pdf Recovered/)
F8="$("$CLI" verify 8 | extract_flag)"
assert_ok "Lab 08 solved (containment + SHA-256 restore)" "$CLI" submit "$F8" >/dev/null

# Confirm 800 XP
XP_TOTAL="$(awk -F'\t' '{s+=$2} END {print s+0}' "$CYBERLAB_STATE_DIR/progress.tsv")"
assert_ok "Total lab XP equals 800" test "$XP_TOTAL" -eq 800

# 12. Final Boss CTF
"$CLI" boss >/dev/null
chmod 600 "$CYBERLAB_WORKSPACE/boss/payroll.txt"
(cd "$CYBERLAB_WORKSPACE/boss" && ./web.sh start >/dev/null && ./web.sh enable >/dev/null && ./recover.sh disconnect >/dev/null && ./recover.sh report >/dev/null && cp CleanBackup/report.pdf Recovered/)
TAMPERED="$(awk -F= '$1=="TAMPERED"{print $2}' "$CYBERLAB_WORKSPACE/boss/.boss.meta")"
INT_ANS="C"; [[ "$TAMPERED" == "1" ]] && INT_ANS="T"
printf "%s\nP\nurgency\ntrojan\nworm\n15\nhigh\n" "$INT_ANS" | "$CLI" answer boss >/dev/null
FB="$("$CLI" verify boss </dev/null | extract_flag)"
assert_ok "Boss CTF solved (100/100) & submitted" "$CLI" submit "$FB" >/dev/null

BADGES="$(wc -l < "$CYBERLAB_STATE_DIR/badges.tsv" | tr -d ' ')"
assert_ok "All 10 achievement badges unlocked" test "$BADGES" -eq 10

# 13. Export, Docs, Hints, Reset
"$CLI" export json >/dev/null
assert_ok "progress.json exported with 800 XP" grep -q '"totalXp": 800' "$CYBERLAB_WORKSPACE/progress.json"
"$CLI" export csv >/dev/null
assert_ok "progress.csv exported" grep -q '"LAB-01","Yes"' "$CYBERLAB_WORKSPACE/progress.csv"
assert_ok "cyberlab docs cheatsheet works" bash -c "'$CLI' docs cheatsheet | grep -q 'chmod 600'"
assert_ok "cyberlab hint 1 works" bash -c "'$CLI' hint 1 | grep -q 'Hint'"

"$CLI" reset 1 >/dev/null
XP_KEEP="$(awk -F'\t' '{s+=$2} END {print s+0}' "$CYBERLAB_STATE_DIR/progress.tsv")"
assert_ok "reset 1 preserves earned XP (800)" test "$XP_KEEP" -eq 800

"$CLI" reset all -y >/dev/null
XP_ZERO="$(awk -F'\t' '{s+=$2} END {print s+0}' "$CYBERLAB_STATE_DIR/progress.tsv")"
assert_ok "reset all -y clears progress to 0" test "$XP_ZERO" -eq 0

printf "\n=== ALL %d ASSERTIONS PASSED! ===\n\n" "$PASS"
