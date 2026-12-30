# Lab 01 — Who Can Read My Secret? (Confidentiality)

![Lab 01 File Manager](../assets/screenshots/lab-01-desktop.png)

## Lab Overview
Learn how file permissions control who can open, edit, or run your private files — no Linux experience required.

## Real-World Scenario
You share a classroom computer with another student named **Alex**. Your private file `secret.txt` sits in your home folder, and right now Alex can open and read it freely.

## Learning Objectives
- Explain what **Confidentiality** means in simple words.
- Distinguish **Owner**, **Group**, and **Others** plus **Read**, **Write**, and **Execute**.
- Lock down a confidential file so only its owner can read and write it.

## Estimated Time
5 minutes · Reward: 100 XP

## Prerequisites
None! Everything works with clicks in Visual Mode.

## Step-by-Step GUI Instructions
1. Ensure the account switcher says **Student** and click `secret.txt` to open it.
2. Switch the account toggle to **Alex** and click `secret.txt` again. Notice Alex can read it!
3. Switch back to **Student**.
4. Right-click `secret.txt` (or click its **Properties** button) and open the **Permissions** tab.
5. Keep **Owner → Read** and **Owner → Write** checked. Uncheck **all** boxes for **Group** and **Others** (mode `600`). Click **Save & Close**.
6. Switch back to **Alex** and click `secret.txt` again.
7. Click **Check My Work**, then complete the 3-question Quick Check.

## Optional Linux Commands (Simulated Terminal or Real Killercoda)
```bash
ls -l
cat secret.txt
chmod 600 secret.txt
```
- `ls -l`: Lists files in long format with permission letters (for example `-rw-r--r--`).
- `cat secret.txt`: Prints the file contents if your active account has Read access.
- `chmod 600 secret.txt`: Sets **Owner** to Read (4) + Write (2) = `6`, **Group** = `0`, **Others** = `0`.

Practice safely on Ubuntu/Killercoda with `bash killercoda/lab-01-permissions.sh`.

## Expected Results
- Before fix: Alex reads `secret.txt` (amber privacy leak warning).
- After fix: `secret.txt` shows `-rw------- (600)` and Alex sees a red **Access Denied** dialog.

## Common Mistakes
- Unchecking Owner Read/Write (you would lock yourself out!).
- Forgetting to uncheck **Group** Read alongside **Others** Read.
- Forgetting to switch back to Alex to verify **Access Denied**.

## Troubleshooting
- If **Properties** is disabled, switch the account bar back to **Student**.

## Knowledge Check
1. What does `6` represent in `chmod 600`? (*Answer: Read (4) + Write (2).*)
2. Why re-test as Alex after saving permissions? (*Answer: To verify unauthorized access is truly blocked.*)

## Key Takeaways
- Confidentiality keeps secrets visible only to authorized people.
- Always follow **Least Privilege** — grant the minimum access needed.

## Real-World Relevance
Cloud drives, shared laptops, and corporate servers routinely leak payroll or customer records due to overly open permissions.
