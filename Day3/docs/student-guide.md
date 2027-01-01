# Day 3 Student Guide — Networks and Scanning

## Core Concepts
- **IP Address:** A device's logical address on a network (e.g., `198.51.100.10` in documentation examples).
- **Port & Protocol:** Services listen on numbered ports (e.g., `22/tcp` SSH, `53/udp` DNS, `80/tcp` HTTP, `443/tcp` HTTPS).
- **DNS:** Translates human-friendly names (`portal.college.example`) into IP addresses.
- **Firewall:** Filters inbound and outbound traffic by rule (allow only required ports; block unexpected ones).

## Reading Simple Nmap & Wireshark Outputs
- In **Nmap** output, look for the `PORT`, `STATE` (`open`, `closed`, `filtered`), and `SERVICE` columns.
- In **Wireshark** (or `tshark`) summaries, watch Source IP, Destination IP, Protocol (`DNS`, `TCP`, `HTTP`, `TLS`), and Info fields.
- Never scan systems unless you own them or have written authorization.

## Lab Goal
1. Read `sample-nmap.txt` and `sample-traffic.txt` in `~/cyber-ctf/day3/`.
2. Update `firewall.conf` to deny the unnecessary public Telnet port (`23/tcp`).
3. Submit your scan & traffic findings with `cyberlab answer d3`, then run `cyberlab verify d3`.
