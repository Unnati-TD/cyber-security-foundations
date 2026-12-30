# Troubleshooting

## My progress disappeared after switching browsers or devices
Progress is stored privately inside **your browser's** `localStorage` — there is no cloud account or server database. Use **Progress → Export JSON** to back up your progress if you switch computers.

## Lab 02 hashing over plain HTTP / classroom LAN IP
Some browsers disable `window.crypto.subtle` on non-HTTPS URLs other than `localhost`. Cyber Foundations Lab automatically switches to its built-in pure-TypeScript SHA-256 implementation, so hashes stay identical everywhere.

## A button says disabled in Lab 01 or Lab 08
- **Lab 01**: You must switch back to **Student** (the file owner) to open **Properties** on `secret.txt`.
- **Lab 08**: Actions follow a safe incident-response order: Identify → Disconnect → Report → Locate Backup → Verify Backup → Restore → Verify Restored → Open all 4 files.

## Cannot find one of my emails in Lab 07
When you mark an email as **Report Phishing**, it moves from **Inbox** into **Reported**. Use the **All 5 Case Emails** quick jumper in the left sidebar to revisit any email anytime.

## Mobile screen feels cramped
Use the **Instructions | Lab Activity** toggle pill at the top of every lab workspace to switch cleanly between reading and interacting.

## Port 3000 is already in use locally
Run with another port:

```bash
PORT=3001 npx next start --port 3001
```
