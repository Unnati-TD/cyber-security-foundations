# Linux Commands Cheat Sheet

| Command | What It Does | Used In |
| :--- | :--- | :--- |
| `ls -la` | List all files with permissions, owner, and size | Lab 01 |
| `cat file.txt` | Print a file's contents | All Labs |
| `chmod 600 secret.txt` | Owner Read+Write only (`-rw-------`); block Group & Others | Lab 01, Boss |
| `sha256sum file` | Generate 64-character SHA-256 digital fingerprint | Lab 02, 08 |
| `sha256sum -c list.sha256` | Verify files against saved trusted checksums | Lab 02, 08, Boss |
| `grep -rn 'R-' dir/` | Search text recursively with line numbers | Lab 04, 07 |
| `grep -E '^(From|Reply-To):' *.eml` | Filter key email headers fast | Lab 07 |
| `cp src dst` | Copy clean backup files to `Recovered/` | Lab 08, Boss |
| `cd ~/cyber-ctf/lab-01` | Enter your isolated sandbox folder | All Labs |
| `cyberlab hint 1` | Show progressive hint (Level 1 -> 2 -> 3) | All Labs |
| `cyberlab verify 1` | Verify real workspace state and print `FLAG{...}` | All Labs |
| `cyberlab submit 'FLAG{...}'` | Submit flag for XP & badges | All Labs |
