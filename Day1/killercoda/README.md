# Killercoda & Real Linux Companion Scripts

The web app runs 100% safely in the browser everywhere (`localhost:3000`, Killercoda forwarded port, Docker, Kubernetes, or Cloud Run) with **zero host shell execution**.

If you *also* want to practice **Labs 01–03** inside a real Ubuntu/Linux terminal (such as a Killercoda playground or classroom VM), use these safe helper scripts. Every script operates strictly inside an isolated `/tmp/cyber-lab-*` folder and never touches your personal files.

## Running the Web App on Killercoda (Easiest)

From the repository root:

```bash
sudo bash install.sh
cyberlab -y
```

Or manually:

```bash
cd Day1
npm ci
npm run build
npm start
```

Open port **3000** in Killercoda's Traffic/Ports preview tab. Because the app includes a pure-TypeScript SHA-256 fallback, Lab 02 works even over non-HTTPS proxied URLs.

## Companion CLI Practice Scripts

| Script | Topic | Safe Sandbox Directory |
| --- | --- | --- |
| `bash killercoda/lab-01-permissions.sh` | Lab 01 — File permissions (`ls -l`, `chmod 600`) | `/tmp/cyber-lab-01` |
| `bash killercoda/lab-02-integrity.sh` | Lab 02 — Real `sha256sum` tamper check | `/tmp/cyber-lab-02` |
| `bash killercoda/lab-03-availability.sh` | Lab 03 — Inspecting a local HTTP server / Nginx | `/tmp/cyber-lab-03` |

To clean up afterward:

```bash
rm -rf /tmp/cyber-lab-01 /tmp/cyber-lab-02 /tmp/cyber-lab-03
```
