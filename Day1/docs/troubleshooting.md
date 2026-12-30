# Troubleshooting

- **`cyberlab: command not found`**: Run `sudo bash install.sh` from the repo root (or add `~/.local/bin` to `PATH` if installed without sudo).
- **`Cannot locate Day1/challenges`**: Re-run `sudo bash install.sh` from inside the cloned repo folder so `/etc/cyberlab.conf` points to the right `REPO_ROOT`.
- **Lab 08 says disconnect first**: Always run `./incident.sh disconnect` before `./incident.sh report`.
- **Reset one broken sandbox**: Run `cyberlab reset <N> && cyberlab start <N>` (earned XP stays safe!).
- **Missing `sha256sum` / `curl` / `stat`**: Run `cyberlab setup -y`.
