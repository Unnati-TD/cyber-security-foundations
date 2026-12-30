# Installation

Cyber Foundations Lab has zero external database, zero Firebase dependency, and zero paid APIs.

## Prerequisites

- **Node.js 20+** (tested with Node 24) and **npm 10+**
- Optional: Docker / Docker Compose or Kubernetes (`kubectl`) for containerized hosting

## Local Development

```bash
git clone https://github.com/Unnati-TD/cyber-security-foundations.git
cd cyber-security-foundations/Day1
npm ci
npm run dev
```

Visit `http://localhost:3000`.

## Production Server

```bash
npm ci
npm run build
npm start
```

The server binds to `0.0.0.0:3000`, making it accessible on `localhost`, classroom LANs, and Killercoda forwarded ports.

## Air-Gapped / Restricted Classrooms

All fonts (`@fontsource/nunito`, `@fontsource/inter`, `@fontsource/jetbrains-mono`), icons (`lucide-react`), SVG illustrations, and PDF fonts are bundled locally. Once dependencies are installed or the Docker image is built, **no internet connection is needed** at runtime.

## Health Check

Verify the server is healthy:

```bash
curl http://localhost:3000/api/health
```
