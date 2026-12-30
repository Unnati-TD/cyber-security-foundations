#!/usr/bin/env bash
# Lab 07 — Can You Spot the Fake Email? (Phishing & Social Engineering)
set -euo pipefail
# shellcheck disable=SC1091
source "$CYBERLAB_REPO_ROOT/Day1/lib/common.sh"

WS="$(lab_ws_dir 7)"
ACTION="${1:-brief}"
ANS_FILE="$WS/.solved"

brief() {
  printf "\n%s=== LAB 07: Can You Spot the Fake Email? (Phishing · 100 XP) ===%s\n\n" "$C_CYAN$C_BOLD" "$C_RESET"
  cat << EOF
Scenario:
  Five raw .eml emails sit in $WS/inbox/ (3 phishing traps + 2 legitimate
  messages). All domains strictly use reserved .example addresses — zero live
  links, zero credential collection, safe offline inspection!

Workspace: $WS/inbox

Mission:
  1. Inspect email headers quickly:
       grep -E '^(From|Reply-To|Authentication-Results|Subject):' $WS/inbox/*.eml
  2. Read every email carefully:
       cat $WS/inbox/email-01.eml   (through email-05.eml)
  3. Classify each email & name warning signs:
       cyberlab answer 7
  4. Claim your flag:
       cyberlab verify 7
EOF
}

start_lab() {
  rm -rf "$WS"
  mkdir -p "$WS/inbox"
  cat << 'EOF' > "$WS/inbox/email-01.eml"
From: "PayEase Rewards Team" <bonus-claims@payease-cashback-win.example>
Reply-To: collect-prize@quick-payout-hub.example
Return-Path: mailer@bulk-sender-99.example
Authentication-Results: spf=fail
Subject: CONGRATS! Claim Rs. 15,000 Instant Cashback Today!

Dear Lucky Winner,
You won Rs. 15,000 student cashback! This link expires in 45 minutes.
Verify your banking PIN and one-time OTP here:
  Displayed text: https://rewards.payease.example/claim
  Actual URL:     http://steal-otp.payease-cashback-win.example/form
EOF
  cat << 'EOF' > "$WS/inbox/email-02.eml"
From: "Student Affairs Office" <notices@college.example>
Reply-To: notices@college.example
Return-Path: notices@college.example
Authentication-Results: spf=pass
Subject: Reminder: Friday Science & Safety Fair Schedule

Hello Everyone,
Our annual Science & Cyber Safety Fair takes place Friday 10 AM - 3 PM
in the Main Auditorium. No login or payment is required.
  Official link: https://events.college.example/safety-fair
EOF
  cat << 'EOF' > "$WS/inbox/email-03.eml"
From: "Campus Email Security" <security-alert@campus-verify-now.example>
Reply-To: admin-help@external-mail-reset.example
Return-Path: bounce@unknown-relay.example
Authentication-Results: spf=fail
Subject: URGENT: Account Suspended in 2 Hours — Verify Now

Immediate Action Required,
Your student inbox will be permanently deleted in 2 hours unless you
re-enter your current password using the link below:
  Displayed text: https://college.example/verify-account
  Actual URL:     http://campus-verify-now.example/fake-login
EOF
  cat << 'EOF' > "$WS/inbox/email-04.eml"
From: "Global Billing Dept" <accounts@billing-docs-pay.example>
Reply-To: support@fast-invoice-portal.example
Return-Path: robot@billing-docs-pay.example
Authentication-Results: spf=softfail
Subject: Overdue Invoice #INV-88421 — Rs. 24,999 Due Immediately
Attachment-Placeholder: Invoice_88421.pdf.zip (412 KB, harmless visual metadata)

Hello,
Late penalty fees apply TODAY. Open the attached archive Invoice_88421.pdf.zip
immediately and confirm your card details.
EOF
  cat << 'EOF' > "$WS/inbox/email-05.eml"
From: "Meera Nair (Team Lead)" <meera.nair@brightdesk.example>
Reply-To: meera.nair@brightdesk.example
Return-Path: meera.nair@brightdesk.example
Authentication-Results: spf=pass
Subject: Weekly Project Check-in — Wednesday 3:00 PM
Attachment-Placeholder: Wednesday_Agenda.pdf (84 KB, expected meeting note)

Hi Team,
Sharing our regular Wednesday 3 PM check-in agenda for Room B2.
No reply needed unless you want to add a topic.
EOF
  ok "Created Lab 07 mail spool (5 .eml files) at $WS/inbox"
  brief
}

hint() {
  local lvl
  lvl="$(get_next_hint_level "lab07")"
  info "Lab 07 Hint (Level $lvl / 3):"
  case "$lvl" in
    1) printf "  Compare From, Reply-To, and spf=pass vs spf=fail using grep!\n" ;;
    2) printf "  Watch for fake cashback, 2-hour suspension threats, .pdf.zip attachments, and misleading URLs.\n" ;;
    3) printf "  Verdicts (01..05): P L P P L  |  Red flag keywords: domain, urgency, reward, attachment, otp, link\n" ;;
  esac
}

answer_lab() {
  [[ -d "$WS/inbox" ]] || { fail "Run 'cyberlab start 7' first."; exit 1; }
  local -a truth=("P" "L" "P" "P" "L")
  local -a explain=(
    "email-01: PHISHING — fake cashback reward, spf=fail, OTP request, misleading link."
    "email-02: LEGITIMATE — matching official college.example headers, spf=pass, calm tone."
    "email-03: PHISHING — 2-hour deletion panic, Reply-To mismatch, fake college login URL."
    "email-04: PHISHING — overdue invoice scare, spf=softfail, double-extension .pdf.zip."
    "email-05: LEGITIMATE — known colleague domain, spf=pass, routine meeting agenda."
  )
  local correct=0 i ans
  printf "\n  Classify each email as [P]hishing or [L]egitimate:\n"
  for i in 0 1 2 3 4; do
    printf "  email-0%d.eml [P/L]: " "$((i + 1))"
    read -r ans
    ans="$(printf "%s" "$ans" | tr 'a-z' 'A-Z' | cut -c1)"
    if [[ "$ans" == "${truth[$i]}" ]]; then
      ok "${explain[$i]}"
      correct=$((correct + 1))
    else
      fail "Missed ${explain[$i]}"
    fi
  done

  printf "\n  Name at least 2 warning signs you noticed (e.g. urgency domain reward otp link attachment spf): "
  read -r flags_raw
  flags_raw="$(printf "%s" "$flags_raw" | tr 'A-Z,' 'a-z ')"
  local flag_hits=0 word seen=" "
  for word in $flags_raw; do
    case "$word" in
      urgency|domain|reward|cashback|otp|password|pin|link|url|attachment|zip|spf|sender|reply-to|mismatch)
        if [[ "$seen" != *" $word "* ]]; then
          seen="${seen}${word} "
          flag_hits=$((flag_hits + 1))
        fi
        ;;
    esac
  done

  if [[ "$correct" -ge 4 && "$flag_hits" -ge 2 ]]; then
    ok "Investigation Report Passed ($correct/5 accurate, $flag_hits warning signs caught)!"
    printf "PASSED:%s\n" "$correct" > "$ANS_FILE"
    info "Run 'cyberlab verify 7' to claim your flag!"
  else
    fail "Need >= 4/5 accurate (got $correct/5) AND >= 2 valid warning signs (got $flag_hits). Retry 'cyberlab answer 7'!"
    exit 1
  fi
}

verify() {
  if [[ -f "$ANS_FILE" ]]; then
    ok "Lab 07 phishing investigation verified!"
    print_flag_banner "lab07"
    return 0
  fi
  fail "Lab 07 not completed yet. Inspect $WS/inbox/*.eml then run 'cyberlab answer 7'."
  exit 1
}

case "$ACTION" in
  start) start_lab ;;
  brief) brief ;;
  hint) hint ;;
  answer) answer_lab ;;
  verify) verify ;;
  *) err "Unsupported action '$ACTION' for Lab 07." ; exit 1 ;;
esac
