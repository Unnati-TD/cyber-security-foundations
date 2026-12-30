# Multi-stage standalone Dockerfile for Cyber Foundations Lab
# Runs cleanly as non-root user on port 3000 (Docker, Compose, Kubernetes, Cloud Run).

FROM node:22-alpine AS base
ENV NEXT_TELEMETRY_DISABLED=1
WORKDIR /app

FROM base AS deps
RUN apk add --no-cache libc6-compat
COPY package.json package-lock.json ./
RUN npm ci

FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM base AS runner
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0

RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
# Student docs are read at runtime by /docs (allowlist strictly excludes docs/instructor-guide/)
COPY --from=builder --chown=nextjs:nodejs /app/docs/getting-started.md ./docs/getting-started.md
COPY --from=builder --chown=nextjs:nodejs /app/docs/faq.md ./docs/faq.md
COPY --from=builder --chown=nextjs:nodejs /app/docs/glossary.md ./docs/glossary.md
COPY --from=builder --chown=nextjs:nodejs /app/docs/troubleshooting.md ./docs/troubleshooting.md
COPY --from=builder --chown=nextjs:nodejs /app/docs/student-guide ./docs/student-guide

USER nextjs
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/api/health >/dev/null || exit 1

CMD ["node", "server.js"]
