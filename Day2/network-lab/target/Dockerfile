FROM python:3.12-alpine

RUN addgroup -S labuser && adduser -S -G labuser labuser

WORKDIR /app
COPY server.py /app/server.py
COPY static/ /app/static/

RUN chown -R labuser:labuser /app && \
    chmod 755 /app /app/static /app/static/assets && \
    find /app/static -type f -exec chmod 644 {} + && \
    chmod 644 /app/server.py

USER labuser

EXPOSE 8080 8081 8082 8090

HEALTHCHECK --interval=10s --timeout=3s --start-period=3s --retries=3 \
  CMD python3 -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8082/healthz', timeout=2).read()" || exit 1

CMD ["python3", "/app/server.py"]
