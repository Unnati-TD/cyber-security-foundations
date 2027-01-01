# Trainer Checklist — Hack to Protect Bootcamp

Complete these checks before going live on Google Meet:

- [ ] Set up Kali Linux and DVWA on an **isolated virtual network** (host-only / internal network, zero internet exposure).
- [ ] Test a browser-based Linux terminal (e.g., Killercoda Playground) for participants.
- [ ] Prepare the sample phishing email, Linux `auth.log`, and cloud risk examples (`Day7/` sandboxes).
- [ ] Create the registration, short quiz, and feedback forms.
- [ ] Build and test the 5 CTF flags (`bash tests/test-bootcamp.sh`), and set up a form to collect answers.
- [ ] Prepare the certificate template (`bootcamp/certificate-template.txt`) and verify CTF results before sending certificates.
- [ ] Check the Google Meet participant and time limits for your account.
- [ ] Record a backup video of each live demo (Nmap/Wireshark overview, isolated DVWA fix demo, and CTF submission flow).

## Safety Reminders for Live Delivery

- Remind attendees that **written permission** is mandatory before testing any system.
- Use only reserved `.example` domains and RFC 5737 TEST-NET IPs (`198.51.100.0/24`, `203.0.113.0/24`).
- Keep live demos strictly focused on **how flaws happen conceptually and how to fix them**.
- Remind participants not to share CTF flags during the live challenge.
