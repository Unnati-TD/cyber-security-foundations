#!/usr/bin/env bash
# Offline verification checks for Day 2 Live Wireshark & Nmap Docker lab.
set -euo pipefail

LAB_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PASS=0

pass() {
  printf "  [PASS] %s\n" "$1"
  PASS=$((PASS + 1))
}

fail() {
  printf "  [FAIL] %s\n" "$1" >&2
  exit 1
}

printf "\n=== Day 2 Live Wireshark & Nmap Lab Verification ===\n\n"

# 1. Shell syntax checks
bash -n "$LAB_DIR/start.sh" "$LAB_DIR/stop.sh" "$LAB_DIR/tests/verify-lab.sh" \
  && pass "shell syntax valid (start.sh, stop.sh, verify-lab.sh)" \
  || fail "shell syntax error"

# 2. Python syntax check
python3 -m py_compile "$LAB_DIR/target/server.py" \
  && pass "Python syntax valid (target/server.py)" \
  || fail "Python syntax error"

# 3. JS syntax check
if command -v node >/dev/null 2>&1; then
  node --check "$LAB_DIR/target/static/app.js" \
    && pass "JS syntax valid (target/static/app.js)" \
    || fail "JS syntax error"
else
  printf "  [INFO] node not installed; skipping JS syntax check\n"
fi

# 4. Functional HTTP / TCP / CSP / XSS safety test on ephemeral localhost ports
TMP_OUT="$(mktemp)"
SERVER_PID=""
cleanup() {
  [[ -n "$SERVER_PID" ]] && kill "$SERVER_PID" >/dev/null 2>&1 || true
  rm -f "$TMP_OUT"
  rm -rf "$LAB_DIR/target/__pycache__"
}
trap cleanup EXIT

PORTS="$(python3 -c '
import socket
socks = []
for _ in range(4):
    s = socket.socket()
    s.bind(("127.0.0.1", 0))
    socks.append(s)
print(" ".join(str(s.getsockname()[1]) for s in socks))
for s in socks:
    s.close()
')"
read -r DPORT PPORT APORT BPORT <<< "$PORTS"

BIND_HOST="127.0.0.1" DASHBOARD_PORT="$DPORT" PORTAL_PORT="$PPORT" ALT_HTTP_PORT="$APORT" BANNER_PORT="$BPORT" \
  python3 "$LAB_DIR/target/server.py" >"$TMP_OUT" 2>&1 &
SERVER_PID=$!

for _ in $(seq 1 20); do
  if curl -fsS "http://127.0.0.1:${DPORT}/healthz" >/dev/null 2>&1; then
    break
  fi
  sleep 0.1
done

HEALTH="$(curl -fsS "http://127.0.0.1:${DPORT}/healthz")"
[[ "$HEALTH" == "ok" ]] && pass "/healthz returns ok" || fail "/healthz unexpected response: $HEALTH"

HEADERS="$(curl -sSI "http://127.0.0.1:${DPORT}/")"
printf "%s" "$HEADERS" | grep -qi "Content-Security-Policy: default-src 'self'" \
  && pass "strict CSP header present" \
  || fail "missing strict CSP header"

ECHO="$(curl -fsS -H "User-Agent: HTP-Test/<script>alert(1)</script>" "http://127.0.0.1:${DPORT}/api/echo?from=verify")"
printf "%s" "$ECHO" | grep -q "Request received by day2-target" \
  && pass "/api/echo returns live request metadata" \
  || fail "/api/echo failed"

# Ensure static HTML/JS never uses innerHTML
if grep -rn "innerHTML" "$LAB_DIR/target/static/"; then
  fail "unsafe innerHTML found in static assets"
else
  pass "static JS uses safe DOM textContent (no innerHTML)"
fi

# Verify Student Portal app (:8081) — GET, Search, Login Cookie, Message Wall & XSS escaping
PORTAL_HOME="$(curl -fsS "http://127.0.0.1:${PPORT}/")"
printf "%s" "$PORTAL_HOME" | grep -q "Classroom Check-In" \
  && pass "student portal homepage renders on dedicated port" \
  || fail "student portal homepage failed"

PORTAL_SEARCH="$(curl -fsS "http://127.0.0.1:${PPORT}/search?q=Pune")"
printf "%s" "$PORTAL_SEARCH" | grep -q "Aarav (Demo)" \
  && pass "student portal GET /search?q= works" \
  || fail "student portal search failed"

COOKIE_HDR="$(curl -sSD - -o /dev/null -X POST -d "username=alex-demo&demo_passcode=fake-123" "http://127.0.0.1:${PPORT}/login")"
printf "%s" "$COOKIE_HDR" | grep -qi "Set-Cookie: htp_session=demo-" \
  && pass "student portal POST /login sets demo session cookie" \
  || fail "student portal login cookie missing"

curl -sS -L -X POST --data-urlencode "author=<b>alex</b>" --data-urlencode "message=<script>alert(1)</script>" "http://127.0.0.1:${PPORT}/messages" >/dev/null
WALL="$(curl -fsS "http://127.0.0.1:${PPORT}/")"
if printf "%s" "$WALL" | grep -q "<script>alert(1)</script>"; then
  fail "student portal failed to HTML-escape message body"
else
  printf "%s" "$WALL" | grep -q "&lt;script&gt;alert(1)&lt;/script&gt;" \
    && pass "student portal POST /messages records & HTML-escapes entries safely" \
    || fail "student portal message missing from wall"
fi

# Verify alt HTTP port and TCP banner socket
ALT="$(curl -fsS "http://127.0.0.1:${APORT}/")"
printf "%s" "$ALT" | grep -q "day2-alt-http" \
  && pass "secondary HTTP port responds cleanly" \
  || fail "secondary HTTP port failed"

BANNER="$(python3 -c "import socket; s=socket.create_connection(('127.0.0.1', ${BPORT}), timeout=2); print(s.recv(128).decode('utf-8', 'replace').strip()); s.close()")"
printf "%s" "$BANNER" | grep -q "HTP-Day2-Banner-Service" \
  && pass "raw TCP banner socket responds cleanly" \
  || fail "banner socket failed: $BANNER"

# Verify request feed recorded our calls
FEED="$(curl -fsS "http://127.0.0.1:${DPORT}/api/requests")"
printf "%s" "$FEED" | grep -q "tcp-banner" \
  && pass "/api/requests records HTTP and TCP traffic" \
  || fail "/api/requests missing expected entries"

# 5. Compose & Dockerfile checks
grep -q 'network_mode: "service:day2-target"' "$LAB_DIR/docker-compose.yml" \
  && grep -q 'NET_ADMIN' "$LAB_DIR/docker-compose.yml" \
  && grep -q 'NET_RAW' "$LAB_DIR/docker-compose.yml" \
  && grep -q 'PORTAL_PORT:-8081}:8081' "$LAB_DIR/docker-compose.yml" \
  && grep -q 'lscr.io/linuxserver/wireshark:latest' "$LAB_DIR/docker-compose.yml" \
  && pass "docker-compose.yml configures portal 8081, shared eth0 Wireshark capture and NET_ADMIN/NET_RAW" \
  || fail "docker-compose.yml missing required Wireshark/portal config"

# 6. Logo assets copied
test -f "$LAB_DIR/target/static/assets/hack-to-protect.png" \
  && test -f "$LAB_DIR/target/static/assets/indian-opensource-community.png" \
  && test -f "$LAB_DIR/target/static/assets/unnati.png" \
  && pass "all 3 branding logo PNGs bundled locally" \
  || fail "missing bundled branding logo PNG"

# 7. Ensure clean wording across lab files
if grep -rniE --exclude="verify-lab.sh" "not a sim|non-simulated|no simulation" "$LAB_DIR/"; then
  fail "found disallowed phrasing in Day2/network-lab/"
else
  pass "clean lab wording verified"
fi

printf "\n=== ALL %d DAY 2 NETWORK LAB CHECKS PASSED! ===\n\n" "$PASS"
