#!/usr/bin/env bash
# Lab 08 — Recover Your Locked Files (Ransomware & Backup Recovery)
set -euo pipefail
# shellcheck disable=SC1091
source "$CYBERLAB_REPO_ROOT/Day1/lib/common.sh"

WS="$(lab_ws_dir 8)"
ACTION="${1:-brief}"

brief() {
  printf "\n%s=== LAB 08: Recover Your Locked Files (Ransomware Recovery · 100 XP) ===%s\n\n" "$C_CYAN$C_BOLD" "$C_RESET"
  cat << EOF
Scenario:
  A HARMLESS fictional ransomware notice appeared inside $WS!
  Four practice files in Documents/ end in .locked. Your real files on this
  computer are NEVER touched. Stay calm — follow the 3-2-1 safe recovery order!

Workspace: $WS

Mission (strict safe sequence):
  1. cd $WS && ls Documents/
  2. Read the alert (do NOT pay!):   cat RANSOM_NOTE.txt
  3. Disconnect simulated network:   ./incident.sh disconnect
  4. Report incident to IT:          ./incident.sh report
  5. Verify clean backup checksums:  (cd CleanBackup && sha256sum -c backup.sha256)
  6. Restore files to Recovered/:    cp CleanBackup/resume.pdf CleanBackup/photo.jpg CleanBackup/project.txt CleanBackup/marksheet.pdf Recovered/
  7. Verify full recovery & flag:    cyberlab verify 8
EOF
}

start_lab() {
  rm -rf "$WS"
  mkdir -p "$WS/Documents" "$WS/CleanBackup" "$WS/Recovered"

  cat << 'EOF' > "$WS/RANSOM_NOTE.txt"
[HARMLESS EDUCATIONAL SIMULATION]
Your 4 virtual documents inside Documents/ look locked (.locked).
REAL LESSON: NEVER pay a ransom!
Follow proper containment -> IT cleanup -> verified clean backup recovery.
Remember the 3-2-1 Backup Rule:
  3 copies of data | 2 storage media types | 1 offline/offsite copy
EOF

  printf "LOCKED_PLACEHOLDER\n" > "$WS/Documents/resume.pdf.locked"
  printf "LOCKED_PLACEHOLDER\n" > "$WS/Documents/photo.jpg.locked"
  printf "LOCKED_PLACEHOLDER\n" > "$WS/Documents/project.txt.locked"
  printf "LOCKED_PLACEHOLDER\n" > "$WS/Documents/marksheet.pdf.locked"

  printf "Student Resume (Clean Copy) — Verified\n" > "$WS/CleanBackup/resume.pdf"
  printf "Clean Graduation Photo Placeholder — Intact\n" > "$WS/CleanBackup/photo.jpg"
  printf "Final Semester Project Notes — Complete\n" > "$WS/CleanBackup/project.txt"
  printf "Academic Marksheet (Clean Backup) — OK\n" > "$WS/CleanBackup/marksheet.pdf"
  (cd "$WS/CleanBackup" && sha256sum resume.pdf photo.jpg project.txt marksheet.pdf > backup.sha256)

  cat << 'EOF' > "$WS/incident.state"
NETWORK=connected
REPORTED=0
CLEANED=0
TICKET=none
EOF

  cat << 'EOF' > "$WS/incident.sh"
#!/usr/bin/env bash
set -euo pipefail
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ST="$DIR/incident.state"

set_kv() {
  local tmp
  tmp="$(mktemp)"
  awk -F= -v k="$1" -v v="$2" 'BEGIN{OFS="="} $1==k {$2=v} {print}' "$ST" > "$tmp"
  mv "$tmp" "$ST"
}
get_kv() { awk -F= -v k="$1" '$1==k {print $2; exit}' "$ST"; }

case "${1:-status}" in
  status)
    echo "Network : $(get_kv NETWORK)"
    echo "Reported: $(get_kv REPORTED)"
    echo "Cleaned : $(get_kv CLEANED) (ticket: $(get_kv TICKET))"
    ;;
  disconnect)
    set_kv NETWORK disconnected
    echo "[ok] Simulated device disconnected from Wi-Fi/Ethernet. Spread halted!"
    ;;
  report)
    if [[ "$(get_kv NETWORK)" != "disconnected" ]]; then
      echo "[warn] Disconnect from the network FIRST (./incident.sh disconnect) before reporting!" >&2
      exit 1
    fi
    ticket="IT-$((1000 + RANDOM % 9000))"
    set_kv REPORTED 1
    set_kv CLEANED 1
    set_kv TICKET "$ticket"
    echo "[ok] Incident reported to IT ($ticket)."
    echo "[ok] IT confirmed virtual environment is CLEANED and safe to restore from CleanBackup/."
    ;;
  *)
    echo "Usage: ./incident.sh {status|disconnect|report}"
    exit 1
    ;;
esac
EOF
  chmod +x "$WS/incident.sh"
  ok "Created Lab 08 safe recovery sandbox at $WS"
  brief
}

hint() {
  local lvl
  lvl="$(get_next_hint_level "lab08")"
  info "Lab 08 Hint (Level $lvl / 3):"
  case "$lvl" in
    1) printf "  Always run './incident.sh disconnect' FIRST, then './incident.sh report'.\n" ;;
    2) printf "  Verify clean hashes: (cd %s/CleanBackup && sha256sum -c backup.sha256)\n" "$WS" ;;
    3) printf "  Restore: cp %s/CleanBackup/{resume.pdf,photo.jpg,project.txt,marksheet.pdf} %s/Recovered/ && cyberlab verify 8\n" "$WS" "$WS" ;;
  esac
}

verify() {
  local st="$WS/incident.state"
  if [[ ! -f "$st" || ! -f "$WS/CleanBackup/backup.sha256" ]]; then
    fail "Lab 08 sandbox missing. Run 'cyberlab start 8'."
    exit 1
  fi
  get_kv() { awk -F= -v k="$1" '$1==k {print $2; exit}' "$st"; }
  local pass=1
  [[ "$(get_kv NETWORK)" == "disconnected" ]] && ok "Network disconnected." || { fail "Run './incident.sh disconnect' first."; pass=0; }
  [[ "$(get_kv CLEANED)" == "1" ]] && ok "Incident reported & environment cleaned." || { fail "Run './incident.sh report'."; pass=0; }

  local f exp act
  for f in resume.pdf photo.jpg project.txt marksheet.pdf; do
    if [[ ! -f "$WS/Recovered/$f" ]]; then
      fail "Missing Recovered/$f"
      pass=0
    else
      exp="$(sha256_file "$WS/CleanBackup/$f")"
      act="$(sha256_file "$WS/Recovered/$f")"
      if [[ "$exp" == "$act" ]]; then
        ok "Recovered/$f verified (SHA-256 matches CleanBackup)"
      else
        fail "Recovered/$f checksum mismatch!"
        pass=0
      fi
    fi
  done

  if [[ "$pass" -eq 1 ]]; then
    print_flag_banner "lab08"
    printf "  3-2-1 Rule: 3 copies | 2 storage types | 1 offline/offsite copy.\n\n"
    return 0
  fi
  exit 1
}

case "$ACTION" in
  start) start_lab ;;
  brief) brief ;;
  hint) hint ;;
  verify) verify ;;
  *) err "Unsupported action '$ACTION' for Lab 08." ; exit 1 ;;
esac
