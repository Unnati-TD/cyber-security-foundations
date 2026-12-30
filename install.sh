#!/usr/bin/env bash
# Installer for the global 'cyberlab' command (installs to /usr/local/bin/cyberlab by default).
# Usage:
#   sudo bash install.sh                  # System-wide (/usr/local/bin/cyberlab — on PATH for all users)
#   sudo bash install.sh --bin-dir /bin   # Explicitly place in /bin
#   bash install.sh                       # Uses sudo if available, else ~/.local/bin/cyberlab
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TOOL_SRC="$SCRIPT_DIR/scripts/cyberlab"

if [[ ! -f "$TOOL_SRC" ]]; then
  echo "Error: Could not find $TOOL_SRC" >&2
  exit 1
fi

chmod +x "$TOOL_SRC"
CYBERLAB_REPO_ROOT="$SCRIPT_DIR" exec bash "$TOOL_SRC" install-tool "$@"
