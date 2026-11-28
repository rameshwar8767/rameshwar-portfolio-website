# ==========================================
# Stage 1: Build Stage (Vite + React)
# ==========================================
FROM node:20-alpine AS builder

WORKDIR /app

# Build arguments for compile-time frontend configuration
ARG VITE_API_URL=""
ENV VITE_API_URL=$VITE_API_URL

COPY package.json package-lock.json* ./

# Clean installation from lockfile
RUN npm ci || npm install

COPY . .

# Compile optimized static bundle into /app/dist
RUN npm run build

# ==========================================
# Stage 2: Production Runtime Stage (Nginx Alpine)
# ==========================================
FROM nginx:1.27-alpine

# Clean default nginx files
RUN rm -rf /usr/share/nginx/html/*

# Copy static assets from build stage
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy custom Nginx configuration with SPA routing and security headers
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Health check probe using lightweight wget
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://localhost/healthz || exit 1

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
