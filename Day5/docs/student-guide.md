# Day 5 Student Guide — Detect and Respond

## What a SOC Does
A **Security Operations Centre (SOC)** monitors alerts, investigates suspicious logs, responds to incidents, and improves defenses continuously.

## The 5 Incident Response Phases
1. **Prepare:** Build playbooks, backups, monitoring, and team contacts before anything happens.
2. **Detect:** Spot unusual activity in logs or alerts.
3. **Contain:** Stop the problem from spreading (e.g., isolate an account or host).
4. **Recover:** Restore clean systems and confirm normal service.
5. **Learn:** Document lessons learned to prevent a repeat.

## Hunting Failed Logins in a Sample Log
```bash
cd ~/cyber-ctf/day5
grep "Failed password" auth.log
grep "Failed password" auth.log | awk '{print $11}' | sort | uniq -c | sort -rn
```
Notice how RFC 5737 documentation IPs (`203.0.113.x`, `198.51.100.x`) make it safe to practice log triage without touching live systems.

## Lab Goal
Find the IP address with repeated failed logins, count how many failures it generated, and confirm the correct order of the 5 IR phases using `cyberlab answer d5` and `cyberlab verify d5`.
