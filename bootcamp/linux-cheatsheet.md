# Linux Command Cheat Sheet — Participant Takeaway

Quick reference for the **Hack to Protect** bootcamp labs (pure Bash, works in Killercoda or any Linux terminal).

## Navigation & Reading Files

| Command | What It Does | Example |
| :--- | :--- | :--- |
| `pwd` | Print your current folder | `pwd` |
| `ls -la` | List all files, including hidden dotfiles (`.name`) and permissions | `ls -la` |
| `cd <dir>` | Move into a folder (`cd ..` goes up one level) | `cd ~/cyber-ctf/day2` |
| `cat <file>` | Print the contents of a text file | `cat notes.txt` |
| `find . -name ".*"` | Find hidden files in the current folder tree | `find . -maxdepth 3 -name ".*"` |

## Permissions & Ownership

| Command | What It Does | Example |
| :--- | :--- | :--- |
| `chmod 600 <file>` | Owner read/write only (`-rw-------`) | `chmod 600 secret.txt` |
| `chmod 644 <file>` | Owner read/write; group/others read-only | `chmod 644 readme.txt` |
| `chmod 755 <dir>` | Standard executable/directory permission | `chmod 755 scripts/` |

## Processes & Log Search

| Command | What It Does | Example |
| :--- | :--- | :--- |
| `ps aux` | Show running processes | `ps aux \| grep nginx` |
| `grep -i <word> <file>` | Search text (case-insensitive) | `grep -i "failed" auth.log` |
| `grep -rn <word> .` | Search recursively with line numbers | `grep -rn "ERROR" logs/` |
| `awk '{print $NF}'` | Print the last column of each line | `awk '{print $11}' auth.log` |
| `sort \| uniq -c \| sort -rn` | Count and rank repeated lines | `... \| sort \| uniq -c \| sort -rn` |

## Integrity & Safe Lab Workflow

| Command | What It Does | Example |
| :--- | :--- | :--- |
| `sha256sum <file>` | Generate a SHA-256 fingerprint | `sha256sum balance.txt` |
| `sha256sum -c <list>` | Verify files against saved hashes | `sha256sum -c checksum.txt` |
| `cyberlab days` | Show all 7 bootcamp modules & progress | `cyberlab days` |
| `cyberlab verify <id>` | Check your fix/answers and print your flag | `cyberlab verify d2` |
