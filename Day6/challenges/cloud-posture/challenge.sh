#!/usr/bin/env bash
# Day 6 — Cloud Security: Shared Responsibility, CSPM vs CNAPP sorting & config fix
set -euo pipefail
# shellcheck disable=SC1091
source "$CYBERLAB_REPO_ROOT/Day1/lib/common.sh"
# shellcheck disable=SC1091
source "$CYBERLAB_REPO_ROOT/bootcamp/lib/bootcamp-common.sh"

WS="$(bootcamp_ws_dir d6)"
ACTION="${1:-brief}"
ANS_FILE="$WS/.answered"

brief() {
  printf "\n%s=== DAY 6: Cloud Security (CNAPP vs CSPM) ===%s\n\n" "$C_CYAN$C_BOLD" "$C_RESET"
  cat << EOF
Scenario:
  You are auditing a mock cloud environment (cloud-config.json) and
  sorting 6 sample risks into "CSPM can find it" vs "needs wider
  CNAPP features" (CWPP, CIEM, IaC/container scanning).

Workspace: $WS

Mission:
  1. Inspect risk-scenarios.txt and cloud-config.json
  2. Fix the two mock misconfigurations in cloud-config.json:
       "public_read": false
       "open_admin_port_to_internet": false
  3. Sort all 6 risks:      cyberlab answer d6
  4. Verify & claim flag:   cyberlab verify d6
EOF
}

start_lab() {
  rm -rf "$WS"
  mkdir -p "$WS"
  cat << 'EOF' > "$WS/cloud-config.json"
{
  "account": "bootcamp-demo.example",
  "storage_bucket": "student-records-demo",
  "public_read": true,
  "open_admin_port_to_internet": true,
  "audit_logging": true
}
EOF
  cat << 'EOF' > "$WS/risk-scenarios.txt"
Sort each scenario into CSPM (account misconfig/compliance) or CNAPP (CWPP/CIEM/IaC/container):

  R1. Storage bucket accidentally allows public read access.
  R2. Vulnerable library inside a container image before deployment.
  R3. Over-privileged cloud IAM role granting unused admin permissions across services.
  R4. Security group opens management port 22 to 0.0.0.0/0.
  R5. Unexpected process spawned inside a running container workload (runtime threat).
  R6. Hardcoded mistake in a Terraform Infrastructure-as-Code (IaC) template.
EOF
  ok "Created Day 6 cloud posture sandbox at $WS"
  brief
}

hint() {
  local lvl
  lvl="$(get_next_hint_level "d6")"
  info "Day 6 Hint (Level $lvl / 3):"
  case "$lvl" in
    1) printf "  CSPM asks: 'Is the cloud set up safely?' (storage visibility, open ports).\n" ;;
    2) printf "  CNAPP adds: container/IaC scanning, CIEM (IAM permissions), and CWPP (runtime workloads).\n" ;;
    3) printf "  Fix both true -> false flags in %s/cloud-config.json, then run 'cyberlab answer d6'.\n" "$WS" ;;
  esac
}

answer_lab() {
  [[ -f "$WS/risk-scenarios.txt" ]] || { fail "Run 'cyberlab start d6' first."; exit 1; }
  local -a prompts=(
    "R1 (Public storage bucket)              [CSPM/CNAPP]: "
    "R2 (Container image scanning)           [CSPM/CNAPP]: "
    "R3 (Over-privileged IAM / CIEM)         [CSPM/CNAPP]: "
    "R4 (Open port 22 to 0.0.0.0/0)          [CSPM/CNAPP]: "
    "R5 (Running container runtime alert)    [CSPM/CNAPP]: "
    "R6 (IaC / Terraform template check)     [CSPM/CNAPP]: "
  )
  local -a truth=("CSPM" "CNAPP" "CNAPP" "CSPM" "CNAPP" "CNAPP")
  local i ans score=0
  printf "\n  Sort each scenario (remember: CNAPP includes CSPM, so pick the narrowest fit):\n"
  for i in 0 1 2 3 4 5; do
    printf "  %s" "${prompts[$i]}"
    read -r ans
    ans="$(printf "%s" "$ans" | tr 'a-z' 'A-Z' | tr -d '[:space:]')"
    if [[ "$ans" == "${truth[$i]}" ]]; then
      ok "R$((i + 1)) -> ${truth[$i]}"
      score=$((score + 1))
    else
      fail "R$((i + 1)) best fits ${truth[$i]}."
    fi
  done

  if [[ "$score" -eq 6 ]]; then
    ok "All 6 cloud risk scenarios sorted correctly!"
    printf "PASSED\n" > "$ANS_FILE"
    info "Ensure cloud-config.json has both risky flags set to false, then run 'cyberlab verify d6'."
  else
    fail "Got $score/6. Review 'cyberlab docs day6' and retry 'cyberlab answer d6'."
    exit 1
  fi
}

verify() {
  [[ -f "$WS/cloud-config.json" ]] || { fail "Sandbox missing. Run 'cyberlab start d6'."; exit 1; }
  local pass=1
  printf "\n  Checking Day 6...\n"
  if grep -q '"public_read"[[:space:]]*:[[:space:]]*false' "$WS/cloud-config.json"; then
    ok "Storage bucket public_read is disabled (false)."
  else
    fail "Set \"public_read\": false in $WS/cloud-config.json."
    pass=0
  fi
  if grep -q '"open_admin_port_to_internet"[[:space:]]*:[[:space:]]*false' "$WS/cloud-config.json"; then
    ok "open_admin_port_to_internet is disabled (false)."
  else
    fail "Set \"open_admin_port_to_internet\": false in $WS/cloud-config.json."
    pass=0
  fi
  if [[ -f "$ANS_FILE" ]]; then
    ok "CSPM vs CNAPP sorting activity passed."
  else
    fail "Run 'cyberlab answer d6' first."
    pass=0
  fi
  if [[ "$pass" -eq 1 ]]; then
    bootcamp_print_flag_banner "d6"
    return 0
  fi
  exit 1
}

case "$ACTION" in
  start) start_lab ;;
  brief) brief ;;
  hint) hint ;;
  answer) answer_lab ;;
  verify) verify ;;
  *) err "Unsupported action '$ACTION' for Day 6." ; exit 1 ;;
esac
