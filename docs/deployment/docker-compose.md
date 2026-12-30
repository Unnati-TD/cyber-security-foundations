# Deployment — Docker Compose

Start the platform with a single command:

```bash
docker compose up -d --build
```

Check status & logs:

```bash
docker compose ps
docker compose logs -f web
```

Stop and clean up:

```bash
docker compose down
```

Port mapping defaults to `3000:3000`. Override with `HOST_PORT=8080 docker compose up -d --build`.
