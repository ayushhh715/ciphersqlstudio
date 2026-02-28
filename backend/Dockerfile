# ───────────────────────────────────────────────────────────────
# CipherSQLStudio – Backend Dockerfile
# Node.js Express + MongoDB + PostgreSQL client
# ───────────────────────────────────────────────────────────────

FROM node:20-alpine AS base

WORKDIR /app

# Install deps first (cache optimization)
COPY package*.json ./
RUN npm ci --only=production

# Copy source
COPY src/ ./src/

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=20s --retries=3 \
    CMD wget -qO- http://localhost:5000/api/health || exit 1

EXPOSE 5000

CMD ["node", "src/server.js"]
