# Day 2 — Linux for Security

Part of **Hack to Protect: Free Ethical Hacking Bootcamp** (Indian Open Source Community · Sponsored by Unnati Development and Training Centre Pvt. Ltd.).

## What You Will Learn
- Why security professionals use Linux
- File system layout, users, permissions, and processes
- Core commands: `ls`, `cd`, `chmod`, `ps`, and `grep`

## Quick Start

If you have not cloned the repository or installed `cyberlab` yet:

```bash
git clone https://github.com/Unnati-TD/cyber-security-foundations.git
cd cyber-security-foundations
sudo bash install.sh
cd Day2
```

Already installed? Move into this day's folder (optional) and start the lab:

```bash
cd ~/cyber-security-foundations/Day2   # adjust path if cloned elsewhere
cyberlab start d2
cd ~/cyber-ctf/day2
cyberlab hint d2
cyberlab answer d2
cyberlab verify d2
```

## Live Wireshark & Nmap Docker Lab

Run a real three-container Docker setup (`day2-target`, browser **Wireshark GUI**, and `day2-nmap` toolbox) on an isolated bridge network to watch TCP handshakes, HTTP requests, DNS queries, and Nmap scans live on `eth0`:

```bash
cd Day2/network-lab
bash start.sh
```

- Student Check-In Portal (share with students): **http://localhost:8081** (Wireshark filter: `http && tcp.port == 8081`)
- Request Inspector Dashboard: **http://localhost:8082**
- Wireshark GUI: **http://localhost:3000** (HTTPS: **https://localhost:3001**)
- Full walkthrough: [`Day2/network-lab/README.md`](network-lab/README.md)

## Documentation
- [Student Guide](docs/student-guide.md)
- [Trainer Notes (High-Level)](docs/instructor-guide/trainer-notes.md)
