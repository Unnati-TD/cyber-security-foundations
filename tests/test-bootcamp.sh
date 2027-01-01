#!/usr/bin/env bash
# End-to-end automated test suite for Hack to Protect Bootcamp modules (Days 2-7).
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TMP_ROOT="$(mktemp -d)"
trap 'rm -rf "$TMP_ROOT"' EXIT

export CYBERLAB_STATE_DIR="$TMP_ROOT/state"
export CYBERLAB_WORKSPACE="$TMP_ROOT/ws"
export CYBERLAB_REPO_ROOT="$REPO_ROOT"
export CYBERLAB_NO_PROMPT=1
export CYBERLAB_PARTICIPANT_NAME="Test Learner"
export NO_COLOR=1
CLI="$REPO_ROOT/scripts/cyberlab"

PASS=0
assert_ok() {
  local label="$1"; shift
  if "$@" >/dev/null 2>&1; then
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

printf "\n=== Hack to Protect Bootcamp (Days 2-7) — Automated Test Suite ===\n\n"

# 1. Syntax checks across Days 2-7 and bootcamp helpers
assert_ok "bash -n Days 2-7 + bootcamp scripts" bash -n \
  "$CLI" \
  "$REPO_ROOT/install.sh" \
  "$REPO_ROOT/bootcamp/lib/bootcamp-common.sh" \
  "$REPO_ROOT"/Day2/challenges/*/challenge.sh \
  "$REPO_ROOT"/Day3/challenges/*/challenge.sh \
  "$REPO_ROOT"/Day4/challenges/*/challenge.sh \
  "$REPO_ROOT"/Day5/challenges/*/challenge.sh \
  "$REPO_ROOT"/Day6/challenges/*/challenge.sh \
  "$REPO_ROOT"/Day7/challenges/*/challenge.sh

# 2. Day 2 — Linux for Security
"$CLI" start d2 >/dev/null
assert_fail "Day 2 fails before fix" "$CLI" verify d2
chmod 600 "$CYBERLAB_WORKSPACE/day2/secrets/api-demo.conf"
printf "SHELL-SAFE-02\n4412\n" | "$CLI" answer d2 >/dev/null
FD2="$("$CLI" verify d2 | extract_flag)"
assert_ok "Day 2 flag accepted" "$CLI" submit "$FD2"

# 3. Day 3 — Networks and Scanning
"$CLI" start d3 >/dev/null
assert_fail "Day 3 fails before firewall fix" "$CLI" verify d3
sed 's/RULE_23=ALLOW/RULE_23=DENY/' "$CYBERLAB_WORKSPACE/day3/firewall.conf" > "$TMP_ROOT/fw.tmp"
mv "$TMP_ROOT/fw.tmp" "$CYBERLAB_WORKSPACE/day3/firewall.conf"
printf "telnet\ndns\n" | "$CLI" answer d3 >/dev/null
FD3="$("$CLI" verify d3 | extract_flag)"
assert_ok "Day 3 flag accepted" "$CLI" submit "$FD3"

# 4. Day 4 — Web Attacks and Defences
"$CLI" start d4 >/dev/null
assert_fail "Day 4 fails before policy hardening" "$CLI" verify d4
cat << 'EOF' > "$CYBERLAB_WORKSPACE/day4/auth-policy.conf"
MFA_ENABLED=true
MIN_PASSWORD_LENGTH=12
STORE_PLAINTEXT=false
EOF
printf "B\nA\nB\n" | "$CLI" answer d4 >/dev/null
FD4="$("$CLI" verify d4 | extract_flag)"
assert_ok "Day 4 flag accepted" "$CLI" submit "$FD4"

# 5. Day 5 — Detect and Respond
"$CLI" start d5 >/dev/null
assert_fail "Day 5 fails before log analysis" "$CLI" verify d5
printf "203.0.113.77\n6\nprepare detect contain recover learn\n" | "$CLI" answer d5 >/dev/null
FD5="$("$CLI" verify d5 | extract_flag)"
assert_ok "Day 5 flag accepted" "$CLI" submit "$FD5"

# 6. Day 6 — Cloud Security: CNAPP vs CSPM
"$CLI" start d6 >/dev/null
assert_fail "Day 6 fails before config fix" "$CLI" verify d6
cat << 'EOF' > "$CYBERLAB_WORKSPACE/day6/cloud-config.json"
{
  "account": "bootcamp-demo.example",
  "storage_bucket": "student-records-demo",
  "public_read": false,
  "open_admin_port_to_internet": false,
  "audit_logging": true
}
EOF
printf "CSPM\nCNAPP\nCNAPP\nCSPM\nCNAPP\nCNAPP\n" | "$CLI" answer d6 >/dev/null
FD6="$("$CLI" verify d6 | extract_flag)"
assert_ok "Day 6 flag accepted" "$CLI" submit "$FD6"

# 7. Day 7 — 5-Flag CTF + Certificate Generation
"$CLI" start d7 >/dev/null
assert_fail "Day 7 fails before flags submitted" "$CLI" verify d7
D7_OUT="$(printf "CHECK-REPLY-TO-DOMAIN\nDOTFILE-FOUND-07\nmysql\n203.0.113.91\npublic_access\n" | "$CLI" answer d7)"
COUNT_FLAGS=0
while IFS= read -r fl; do
  [[ -z "$fl" ]] && continue
  assert_ok "Day 7 submits $fl" "$CLI" submit "$fl"
  COUNT_FLAGS=$((COUNT_FLAGS + 1))
done < <(printf "%s\n" "$D7_OUT" | grep -oE 'FLAG\{d7-f[1-5]-[^}]+\}')
assert_ok "Day 7 emitted all 5 distinct flags" test "$COUNT_FLAGS" -eq 5
assert_ok "Day 7 verify passes after 5/5 flags" "$CLI" verify d7
assert_ok "Day 7 generated participation certificate" bash -c "ls '$CYBERLAB_WORKSPACE'/htp-certificate-*.txt >/dev/null 2>&1"

# 8. CLI navigation, docs, duplicate handling, and reset
assert_ok "cyberlab days lists Day 1 through Day 7" bash -c "'$CLI' days | grep -q 'Day 7'"
assert_ok "cyberlab docs day6 works" bash -c "'$CLI' docs day6 | grep -q 'CNAPP'"
assert_ok "cyberlab docs security-checklist works" bash -c "'$CLI' docs security-checklist | grep -q '3-2-1'"
assert_ok "cyberlab reset d2 removes sandbox" bash -c "'$CLI' reset d2 && test ! -d '$CYBERLAB_WORKSPACE/day2'"

# Duplicate submit does not add extra rows
BEFORE_LINES="$(wc -l < "$CYBERLAB_STATE_DIR/bootcamp_progress.tsv" | tr -d ' ')"
"$CLI" submit "$FD2" >/dev/null
AFTER_LINES="$(wc -l < "$CYBERLAB_STATE_DIR/bootcamp_progress.tsv" | tr -d ' ')"
assert_ok "duplicate Day 2 submit ignored" test "$BEFORE_LINES" -eq "$AFTER_LINES"

printf "\n=== ALL %d BOOTCAMP ASSERTIONS PASSED! ===\n\n" "$PASS"
