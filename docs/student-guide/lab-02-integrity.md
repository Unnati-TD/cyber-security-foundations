# Lab 02 — Has My File Been Changed? (Integrity)

![Lab 02 Checksum Verifier](../assets/screenshots/lab-02-desktop.png)

## Lab Overview
Use a real **SHA-256 digital fingerprint** to spot a tiny secret edit to a financial record and verify a clean restore.

## Real-World Scenario
`balance.txt` stores `Account Balance: Rs. 5000`. Imagine someone silently adds a zero to make it `Rs. 50000`!

## Learning Objectives
- Understand **Integrity** using the digital fingerprint analogy.
- Record a trusted baseline checksum before changes happen.
- Recognize the **Avalanche Effect** when even one character changes.
- Remember that a checksum detects *change*, not *who* made it.

## Estimated Time
5 minutes · Reward: 100 XP

## Prerequisites
None.

## Step-by-Step GUI Instructions
1. Inspect `balance.txt` showing `Account Balance: Rs. 5000`.
2. Click **Save Trusted Baseline** to record its 64-character SHA-256 fingerprint.
3. Edit `5000` to `50000` and click **Save Changes**.
4. Click **Verify Integrity** and notice the red **Integrity Failure** banner with highlighted diff characters.
5. Click **Restore Original File**, then click **Verify Integrity** once more until you see green **Integrity Verified**.
6. Click **Check My Work** and finish the Quick Check.

## Optional Linux Commands
```bash
sha256sum balance.txt
sha256sum -c checksum.txt
```
- `sha256sum balance.txt`: Prints the real 64-character SHA-256 fingerprint.
- `sha256sum -c checksum.txt`: Compares the file against the saved baseline (`OK` or `FAILED`).

Practice safely on Ubuntu/Killercoda with `bash killercoda/lab-02-integrity.sh`.

## Expected Results
- Adding one digit changes nearly all 64 hex characters.
- Restoring `Rs. 5000` reproduces the exact original fingerprint byte-for-byte.

## Common Mistakes
- Editing the text without clicking **Save Changes** before verifying.
- Forgetting to click **Verify Integrity** again *after* restoring.

## Troubleshooting
- Works identically over `http://` LAN/Killercoda URLs thanks to the built-in pure-TypeScript SHA-256 fallback.

## Knowledge Check
1. Does SHA-256 identify *who* changed a file? (*No — it only proves it changed.*)
2. Why save a baseline *before* an incident? (*So you have a trusted copy to compare against.*)

## Key Takeaways
- Integrity ensures data remains accurate and untampered.
- Tiny edits completely scramble cryptographic hashes.

## Real-World Relevance
Software installers, bank audit logs, and medical records rely on checksums to catch tampering and download corruption.
