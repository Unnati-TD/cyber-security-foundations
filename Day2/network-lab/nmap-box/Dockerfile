FROM alpine:3.21

RUN apk add --no-cache \
      nmap \
      nmap-scripts \
      curl \
      bind-tools \
      netcat-openbsd \
      bash \
    && addgroup -S labuser && adduser -S -G labuser labuser

USER labuser
WORKDIR /home/labuser

CMD ["sleep", "infinity"]
