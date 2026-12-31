# Ultra-light offline Phishing -> Ransomware GUI simulation (~50 MB)
FROM nginx:1.27-alpine

# Remove default site config and drop in our port-8080 config
RUN rm -f /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Static simulation assets (zero external CDNs, 100% offline)
COPY app/ /usr/share/nginx/html/

# Safe entrypoint script injects sanitized hex CYBERLAB_SEED into config.js
COPY entrypoint.sh /docker-entrypoint.d/99-cyberlab-seed.sh
RUN chmod +x /docker-entrypoint.d/99-cyberlab-seed.sh

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/healthz >/dev/null || exit 1
