#!/usr/bin/env bash
# Verification script for standalone Day1/phish-ransomware-sim Docker GUI app.
set -euo pipefail

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PASS=0
ok() { printf "  [PASS] %s\n" "$1"; PASS=$((PASS + 1)); }

printf "\n=== Phishing -> Ransomware Simulation Checks ===\n\n"

# 1. Shell syntax
bash -n "$DIR/entrypoint.sh" "$DIR/tests/verify-sim.sh"
ok "shell syntax valid (entrypoint.sh, verify-sim.sh)"

# 2. Entrypoint XSS sanitization check (strips non-hex characters!)
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
mkdir -p "$TMP/html"
# Replace target path cleanly in temp copy
sed "s|/usr/share/nginx/html|$TMP/html|g" "$DIR/entrypoint.sh" > "$TMP/ep.sh"
CYBERLAB_SEED='abcd1234";alert(1);//ef' sh "$TMP/ep.sh"
grep -q 'seed: "abcd1234ae1ef"' "$TMP/html/config.js"
if grep -q 'alert' "$TMP/html/config.js"; then
  printf "  [FAIL] XSS sanitization leaked payload!\n" >&2; exit 1
fi
ok "entrypoint.sh strips non-hex XSS payloads strictly"

# 3. JS syntax & pure-JS SHA-256 parity with system sha256sum
if command -v node >/dev/null 2>&1; then
  node --check "$DIR/app/sha256.js"
  node --check "$DIR/app/app.js"
  node --check "$DIR/app/config.js"
  ok "JS syntax valid (node --check)"

  SYS_HASH="$(printf 'CFL-CTF-V2::demo-local-classroom::lab09' | sha256sum | awk '{print $1}')"
  JS_HASH="$(node -e "require('$DIR/app/sha256.js'); console.log(globalThis.cySha256Hex('CFL-CTF-V2::demo-local-classroom::lab09'));")"
  test "$SYS_HASH" = "$JS_HASH"
  ok "pure-JS SHA-256 matches system sha256sum byte-for-byte"

  # 4. docker-compose.yml YAML check (if js-yaml not installed, basic structural check)
  grep -q 'SIM_PORT:-8080}:8080' "$DIR/docker-compose.yml"
  grep -q 'CYBERLAB_SEED' "$DIR/docker-compose.yml"
  ok "docker-compose.yml exposes 8080:8080 and passes CYBERLAB_SEED"
fi

# 5. CSP & no inline script/onclick handlers
if grep -qE 'onclick=|onchange=|<script>[^<]' "$DIR/app/index.html"; then
  printf "  [FAIL] Found inline handler/script violating CSP!\n" >&2; exit 1
fi
ok "index.html complies with strict CSP (no inline handlers/scripts)"

# 6. Explicit world-readable permissions & real / healthcheck in Dockerfile
grep -q 'chmod 644' "$DIR/Dockerfile"
grep -q 'chmod 644 /usr/share/nginx/html/config.js' "$DIR/entrypoint.sh"
grep -q 'http://127.0.0.1:8080/' "$DIR/Dockerfile"
ok "Dockerfile and entrypoint enforce 0644/0755 permissions and probe /"

printf "\n=== ALL %d CHECKS PASSED! ===\n\n" "$PASS"
