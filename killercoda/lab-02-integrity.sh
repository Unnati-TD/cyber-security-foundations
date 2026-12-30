#!/usr/bin/env bash
# Optional real-Linux companion setup for Lab 02 (Integrity).
# Operates strictly inside /tmp/cyber-lab-02.
set -euo pipefail

DIR="/tmp/cyber-lab-02"
rm -rf "$DIR"
mkdir -p "$DIR"

printf 'Account Balance: Rs. 5000\n' > "$DIR/balance.txt"
(cd "$DIR" && sha256sum balance.txt > checksum.txt)

echo "Ready in $DIR!"
echo "Try these safe commands:"
echo "  cd $DIR"
echo "  cat balance.txt"
echo "  sha256sum balance.txt"
echo "  sha256sum -c checksum.txt"
echo "  printf 'Account Balance: Rs. 50000\\n' > balance.txt"
echo "  sha256sum -c checksum.txt   # watch it FAIL!"
echo "  printf 'Account Balance: Rs. 5000\\n' > balance.txt"
echo "  sha256sum -c checksum.txt   # watch it return OK!"
echo "Cleanup when done: rm -rf $DIR"
