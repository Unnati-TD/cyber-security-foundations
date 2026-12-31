# Ultra-light offline Phishing -> Ransomware GUI simulation (~50 MB)
FROM nginx:1.27-alpine

# Remove default site config and drop in our port-8080 config
RUN rm -f /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf
RUN chmod 644 /etc/nginx/conf.d/default.conf

# Clear default assets and copy static simulation with explicit world-readable permissions
# (prevents nginx 403 Forbidden when host repo has restrictive umask like 0077)
RUN rm -rf /usr/share/nginx/html/*
COPY app/ /usr/share/nginx/html/
RUN chmod 755 /usr/share/nginx/html && \
    find /usr/share/nginx/html -type d -exec chmod 755 {} + && \
    find /usr/share/nginx/html -type f -exec chmod 644 {} +

# Safe entrypoint script injects sanitized hex CYBERLAB_SEED into config.js
COPY entrypoint.sh /docker-entrypoint.d/99-cyberlab-seed.sh
RUN chmod 755 /docker-entrypoint.d/99-cyberlab-seed.sh

EXPOSE 8080

# Probe / (not just /healthz) so unhealthy/403 static serving is caught immediately
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/ >/dev/null || exit 1
