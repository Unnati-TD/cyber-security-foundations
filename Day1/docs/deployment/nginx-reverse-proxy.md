# Deployment — Nginx Reverse Proxy

Use Nginx in front of `localhost:3000` when hosting on a campus server with TLS termination:

```nginx
server {
    listen 80;
    server_name cyberlab.example;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

Test and reload safely:

```bash
sudo nginx -t && sudo systemctl reload nginx
```
