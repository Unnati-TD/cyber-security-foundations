#!/usr/bin/env bash
# Lab 01 — Who Can Read My Secret? (Confidentiality)
set -euo pipefail
# shellcheck disable=SC1091
source "$CYBERLAB_REPO_ROOT/Day1/lib/common.sh"

WS="$(lab_ws_dir 1)"
ACTION="${1:-brief}"

brief() {
  printf "\n%s=== LAB 01: Who Can Read My Secret? (Confidentiality · 100 XP) ===%s\n\n" "$C_CYAN$C_BOLD" "$C_RESET"
  cat << EOF
Scenario:
  You share a classroom Linux machine with another user named Alex.
  Your private file 'secret.txt' is currently world-readable (644),
  so ANY user logged in can peek at it! (Simulated shared folder.)

Workspace: $WS

Mission:
  1. cd $WS
  2. Inspect file permissions:   ls -la
  3. Read your private file:     cat secret.txt
  4. Lock it to owner R+W only:  chmod 600 secret.txt
  5. Confirm permission change:  ls -la secret.txt
  6. Verify and claim flag:      cyberlab verify 1

Commands: cyberlab hint 1  |  cyberlab verify 1  |  cyberlab reset 1
EOF
}

start_lab() {
  rm -rf "$WS"
  mkdir -p "$WS/documents"
  cat << 'EOF' > "$WS/secret.txt"
CONFIDENTIAL NOTE (Student Only)
--------------------------------
Project Demo PIN: 4829-LOCAL (fictional)
Private Draft: Final review Friday morning.

Only the owner should be able to read or write this file!
EOF
  cat << 'EOF' > "$WS/salary.txt"
Fictional Stipend Summary
-------------------------
Intern Stipend: Rs. 12,000 / month
EOF
  cat << 'EOF' > "$WS/notes.txt"
CIA Triad Quick Notes (Public)
------------------------------
- Confidentiality: Only authorized people can read private data.
- Integrity: Detect unauthorized edits.
- Availability: Keep systems online when needed.
EOF
  printf "Syllabus outline (fictional)\n" > "$WS/documents/syllabus.txt"

  chmod 644 "$WS/secret.txt"
  chmod 600 "$WS/salary.txt"
  chmod 644 "$WS/notes.txt"
  chmod 755 "$WS/documents"
  ok "Created Lab 01 sandbox at $WS"
  brief
}

hint() {
  local lvl
  lvl="$(get_next_hint_level "lab01")"
  info "Lab 01 Hint (Level $lvl / 3):"
  case "$lvl" in
    1) printf "  Run 'ls -la %s' and look at the letters next to secret.txt (-rw-r--r--).\n" "$WS" ;;
    2) printf "  In octal permissions: Read=4, Write=2, Execute=1. Owner R+W = 6; Group=0; Others=0.\n" ;;
    3) printf "  Exact command:  cd %s && chmod 600 secret.txt && cyberlab verify 1\n" "$WS" ;;
  esac
}

verify() {
  if [[ ! -f "$WS/secret.txt" ]]; then
    fail "secret.txt is missing! Run 'cyberlab start 1' to recreate the sandbox."
    exit 1
  fi
  local mode
  mode="$(file_mode_octal "$WS/secret.txt")"
  local content_ok=0
  grep -q "CONFIDENTIAL NOTE" "$WS/secret.txt" && content_ok=1

  printf "\n  Checking Lab 01...\n"
  if [[ "$mode" == "600" ]]; then
    ok "secret.txt is 600 (-rw-------): Owner R+W only; others blocked."
  else
    fail "secret.txt permissions are currently '$mode' (expected '600')."
    printf "     Try: chmod 600 %s/secret.txt\n" "$WS"
  fi
  if [[ "$content_ok" -eq 1 ]]; then
    ok "secret.txt contents are intact."
  else
    fail "secret.txt contents were altered! Run 'cyberlab reset 1 && cyberlab start 1'."
  fi

  if [[ "$mode" == "600" && "$content_ok" -eq 1 ]]; then
    print_flag_banner "lab01"
    printf "  Takeaway: Confidentiality protects secrets via Least Privilege (chmod 600).\n\n"
    return 0
  fi
  exit 1
}

case "$ACTION" in
  start) start_lab ;;
  brief) brief ;;
  hint) hint ;;
  verify) verify ;;
  *) err "Unsupported action '$ACTION' for Lab 01." ; exit 1 ;;
esac
