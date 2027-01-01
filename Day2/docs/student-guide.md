# Day 2 Student Guide — Linux for Security

## Why Security Professionals Use Linux
- Open-source transparency and fine-grained permission controls
- Lightweight terminal tooling for logs, networking, and automation
- Powers most cloud servers, containers, and security appliances

## Core Concepts
1. **File system:** Directories form a tree starting at `/`. Hidden files begin with a dot (e.g., `.service-note`).
2. **Users & permissions:** Every file has an **Owner**, **Group**, and **Others** with Read (`4`), Write (`2`), and Execute (`1`) permissions.
3. **Processes:** Running programs appear in process listings (`ps`).
4. **Text search:** `grep` filters logs and configs quickly without opening large files.

## Practice Commands
```bash
cd ~/cyber-ctf/day2
ls -la                  # list all files including hidden dotfiles and modes
cat public/welcome.txt  # read a file
chmod 600 secrets/api-demo.conf  # owner read/write only
grep -n "WARN" logs/system.log   # locate warning lines
cat snapshots/ps-output.txt | grep "backup-worker"
```

## Lab Goal
1. Restrict the exposed config file in `secrets/` so only the owner has read/write access (`600`).
2. Find the hidden note in `configs/`, inspect the mock process snapshot `snapshots/ps-output.txt`, and search `logs/system.log` for the warning tag.
3. Submit your findings via `cyberlab answer d2`, then run `cyberlab verify d2`.
