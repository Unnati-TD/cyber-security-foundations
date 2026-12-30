#!/usr/bin/env bash
# Optional real-Linux companion setup for Lab 01 (Confidentiality).
# Operates strictly inside /tmp/cyber-lab-01.
set -euo pipefail

DIR="/tmp/cyber-lab-01"
rm -rf "$DIR"
mkdir -p "$DIR/documents"

cat << 'EOF' > "$DIR/secret.txt"
CONFIDENTIAL NOTE (Fictional)
Project Demo PIN: 4829-LOCAL
EOF
cat << 'EOF' > "$DIR/salary.txt"
Intern Stipend: Rs. 12,000 / month
EOF
cat << 'EOF' > "$DIR/notes.txt"
CIA Triad: Confidentiality, Integrity, Availability
EOF

chmod 644 "$DIR/secret.txt"
chmod 600 "$DIR/salary.txt"
chmod 644 "$DIR/notes.txt"

echo "Ready in $DIR!"
echo "Try these safe commands:"
echo "  cd $DIR"
echo "  ls -l"
echo "  cat secret.txt"
echo "  chmod 600 secret.txt"
echo "  ls -l secret.txt"
echo "Cleanup when done: rm -rf $DIR"
