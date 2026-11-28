# ==========================================
# Stage 1: Production Dependencies Stage
# ==========================================
FROM node:20-alpine AS dependencies

WORKDIR /app

COPY package.json package-lock.json* ./

# Install production dependencies only (no devDependencies like nodemon)
RUN npm ci --omit=dev || npm install --omit=dev

# ==========================================
# Stage 2: Minimal Production Runtime
# ==========================================
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production

# Install curl for container health check probes
RUN apk add --no-cache curl

# Copy production node_modules from dependencies stage
COPY --from=dependencies /app/node_modules ./node_modules

# Copy backend application source files
COPY package.json ./
COPY src/ ./src/
COPY server.js ./

# Ensure uploads directory exists with non-root node ownership
RUN mkdir -p /app/uploads && chown -R node:node /app

# Run as non-root user for security
USER node

EXPOSE 5000

# Health check probe hitting process /health
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD curl -f http://localhost:5000/health || exit 1

# Production start command
CMD ["node", "src/server.js"]
