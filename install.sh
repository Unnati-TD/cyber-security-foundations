#!/usr/bin/env bash
# One-command installer for the global 'cyberlab' CTF CLI (pure Bash, zero Node/Python/Docker).
#   sudo bash install.sh                  -> installs to /usr/local/bin/cyberlab (on PATH everywhere)
#   sudo bash install.sh --bin-dir /bin   -> explicitly installs into /bin
#   bash install.sh                       -> uses sudo if available, else ~/.local/bin/cyberlab
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TOOL_SRC="$SCRIPT_DIR/scripts/cyberlab"

if [[ ! -f "$TOOL_SRC" ]]; then
  echo "Error: Could not find $TOOL_SRC" >&2
  exit 1
fi

chmod +x "$TOOL_SRC"
chmod +x "$SCRIPT_DIR"/Day1/lib/*.sh "$SCRIPT_DIR"/bootcamp/lib/*.sh "$SCRIPT_DIR"/Day*/challenges/*/challenge.sh 2>/dev/null || true
CYBERLAB_REPO_ROOT="$SCRIPT_DIR" exec bash "$TOOL_SRC" install-tool "$@"
