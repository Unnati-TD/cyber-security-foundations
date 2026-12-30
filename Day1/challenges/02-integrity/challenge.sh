#!/usr/bin/env bash
# Lab 02 — Has My File Been Changed? (Integrity)
set -euo pipefail
# shellcheck disable=SC1091
source "$CYBERLAB_REPO_ROOT/Day1/lib/common.sh"

WS="$(lab_ws_dir 2)"
ACTION="${1:-brief}"

brief() {
  printf "\n%s=== LAB 02: Has My File Been Changed? (Integrity · 100 XP) ===%s\n\n" "$C_CYAN$C_BOLD" "$C_RESET"
  cat << EOF
Scenario:
  A club stores its bank ledger inside $WS/balance.txt alongside a
  trusted SHA-256 baseline checksum (checksum.sha256). Someone silently
  added an extra zero to the balance!

Workspace: $WS

Mission:
  1. cd $WS
  2. Read the incident note:           cat incident-ticket.txt
  3. Spot the tamper using SHA-256:    sha256sum -c checksum.sha256
  4. Compare the live file content:    cat balance.txt
  5. Restore the original balance:     Rs. 5000 (matching incident-ticket.txt)
  6. Re-verify integrity:              sha256sum -c checksum.sha256
  7. Claim your flag:                  cyberlab verify 2

Note: A checksum detects THAT a file changed — not WHO changed it!
EOF
}

start_lab() {
  rm -rf "$WS"
  mkdir -p "$WS"
  local orig="Account Balance: Rs. 5000"
  local orig_hash
  orig_hash="$(sha256_text "$orig"$'\n')"

  printf "%s\n" "$orig_hash  balance.txt" > "$WS/checksum.sha256"
  printf "Account Balance: Rs. 50000\n" > "$WS/balance.txt"
  cat << 'EOF' > "$WS/incident-ticket.txt"
TICKET #INT-204 — Bank Ledger Integrity Check
---------------------------------------------
Confirmed original line from yesterday's signed receipt:
  Account Balance: Rs. 5000

Suspected tampering: someone modified balance.txt after checksum.sha256
was created. Verify with `sha256sum -c checksum.sha256`, restore the
exact original line, and re-run `sha256sum -c checksum.sha256`!
EOF
  ok "Created Lab 02 sandbox at $WS"
  brief
}

hint() {
  local lvl
  lvl="$(get_next_hint_level "lab02")"
  info "Lab 02 Hint (Level $lvl / 3):"
  case "$lvl" in
    1) printf "  Run: cd %s && sha256sum -c checksum.sha256\n" "$WS" ;;
    2) printf "  Notice balance.txt says Rs. 50000 instead of Rs. 5000 (one extra zero scrambled the whole hash!).\n" ;;
    3) printf "  Exact fix: printf 'Account Balance: Rs. 5000\\n' > %s/balance.txt && cyberlab verify 2\n" "$WS" ;;
  esac
}

verify() {
  if [[ ! -f "$WS/balance.txt" || ! -f "$WS/checksum.sha256" ]]; then
    fail "Lab 02 files missing. Run 'cyberlab start 2'."
    exit 1
  fi
  local expected current
  expected="$(awk '{print $1}' "$WS/checksum.sha256")"
  current="$(sha256_file "$WS/balance.txt")"

  printf "\n  Trusted baseline : %s\n" "$expected"
  printf "  Current SHA-256  : %s\n\n" "$current"

  if [[ "$current" == "$expected" ]]; then
    ok "balance.txt matches the trusted SHA-256 baseline byte-for-byte!"
    print_flag_banner "lab02"
    printf "  Takeaway: Even a 1-digit edit completely changes SHA-256 (Avalanche Effect).\n"
    printf "  Remember: A checksum detects change, not who made it.\n\n"
    return 0
  else
    fail "Integrity failure! Checksums do NOT match."
    printf "     Current content: %s\n" "$(cat "$WS/balance.txt")"
    printf "     Restore original content from incident-ticket.txt and re-run 'cyberlab verify 2'.\n"
    exit 1
  fi
}

case "$ACTION" in
  start) start_lab ;;
  brief) brief ;;
  hint) hint ;;
  verify) verify ;;
  *) err "Unsupported action '$ACTION' for Lab 02." ; exit 1 ;;
esac
