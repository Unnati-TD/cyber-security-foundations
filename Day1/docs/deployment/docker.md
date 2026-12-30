# Deployment — Docker

The repository includes a multi-stage, non-root, standalone `Dockerfile` optimized for small image size and offline classroom use.

## Build & Run

```bash
docker build -t cyber-foundations-lab .
docker run -d --name cyber-lab -p 3000:3000 cyber-foundations-lab
```

Check health:

```bash
curl http://localhost:3000/api/health
```

## Security Properties
- Multi-stage build separates dev dependencies from the slim runtime container.
- Runs as non-root user `nextjs` (UID `1001`).
- Built-in Docker `HEALTHCHECK` probes `/api/health`.
- Listens on `0.0.0.0:3000`.
