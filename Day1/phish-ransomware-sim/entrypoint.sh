#!/bin/sh
# Safely passes optional hex CYBERLAB_SEED into /usr/share/nginx/html/config.js
# Strictly strips everything except [a-fA-F0-9] (max 64 chars) to prevent XSS.
set -eu

RAW_SEED="${CYBERLAB_SEED:-}"
SAFE_SEED="$(printf '%s' "$RAW_SEED" | tr -cd 'a-fA-F0-9' | cut -c1-64)"

cat << EOF > /usr/share/nginx/html/config.js
window.__CYBERLAB_SIM__ = {
  seed: "${SAFE_SEED}",
  version: "1.0.0"
};
EOF
chmod 644 /usr/share/nginx/html/config.js
