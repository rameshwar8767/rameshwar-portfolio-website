# Docker Architecture & Deployment Guide

## 1. Overview of Docker Configuration

The application uses dedicated, purpose-built configurations for **Development** and **Production**:

| Purpose | Dockerfile | Compose File | Web Server / Process | Target Environment |
|---|---|---|---|---|
| **Development** | `backend/Dockerfile.dev`<br>`frontend/Dockerfile.dev` | `docker-compose.dev.yml` | Nodemon / Vite HMR | Local Host, Windows 11, Docker Desktop |
| **Production** | `backend/Dockerfile`<br>`frontend/Dockerfile` | `docker-compose.prod.yml` | Node 20 / Nginx 1.27 Alpine | Cloud VPS, AWS ECS, Kubernetes |

---

## 2. Development Setup Details

### Backend Development Container (`backend/Dockerfile.dev`)
- Uses `node:20-alpine`.
- Copies `package.json` and installs all dependencies (`devDependencies` included for `nodemon`).
- Source code is mounted via bind mount in `docker-compose.dev.yml` (`./backend:/app`).
- An anonymous volume (`/app/node_modules`) prevents the host machine's `node_modules` from overwriting container packages.
- Runs non-root (`USER node`).

### Frontend Development Container (`frontend/Dockerfile.dev`)
- Uses `node:20-alpine`.
- Runs `npm run dev -- --host 0.0.0.0` so Vite listens on all network interfaces.
- Uses polling (`WATCHPACK_POLLING=true`, `CHOKIDAR_USEPOLLING=true`, `usePolling: true` in `vite.config.js`) to guarantee live reload across Windows and Linux WSL2 filesystems.

---

## 3. Production Multi-Stage Builds

### Backend Production Container (`backend/Dockerfile`)
1. **Stage 1 (Dependencies):**
   - Installs strictly production dependencies: `npm ci --omit=dev`.
2. **Stage 2 (Runtime):**
   - Base image: `node:20-alpine`.
   - Copies production `node_modules` from Stage 1.
   - Copies only `src/`, `server.js`, and `package.json`.
   - Configures non-root user `node`.
   - Configures native health check (`curl -f http://localhost:5000/health`).
   - Start command: `node src/server.js`.
   - Result: Extremely compact (~150MB) and secure runtime image.

### Frontend Production Container (`frontend/Dockerfile`)
1. **Stage 1 (Builder):**
   - Node 20 environment compiles static React assets into `/app/dist` using `npm run build`.
   - Code splitting creates separate vendor, animation, and icon chunks.
2. **Stage 2 (Nginx Alpine):**
   - Base image: `nginx:1.27-alpine` (~25MB).
   - Copies built `/app/dist` to `/usr/share/nginx/html`.
   - Copies hardened `nginx.conf`.
   - Built-in health probe: `wget --spider http://localhost/healthz`.

---

## 4. Production Commands

### Building and Starting Production Stack
```bash
# 1. Provide production environment variables
export JWT_SECRET="your_strong_production_secret"
export MONGODB_URI="mongodb+srv://user:pass@cluster.mongodb.net/portfolio"

# 2. Build and launch in detached mode
docker compose -f docker-compose.prod.yml up --build -d
```

### Checking Container Health Status
```bash
docker compose -f docker-compose.prod.yml ps
```
Both `portfolio-prod-backend` and `portfolio-prod-frontend` will report `(healthy)`.

### Viewing Production Logs
```bash
docker compose -f docker-compose.prod.yml logs -f
```

### Graceful Teardown
```bash
docker compose -f docker-compose.prod.yml down
```

---

## 5. Future Kubernetes Deployment Preparation

This containerization aligns with Kubernetes deployment patterns:
- **Liveness Probes:** Configure `httpGet: { path: /health, port: 5000 }` on backend pods and `/healthz` on Nginx pods.
- **Readiness Probes:** Configure `httpGet: { path: /ready, port: 5000 }` on backend pods to prevent routing traffic before database connection is established.
- **ConfigMaps & Secrets:** Inject `MONGODB_URI`, `JWT_SECRET`, and Cloudinary keys as Kubernetes Secrets; non-sensitive settings as ConfigMaps.
- **Stateless Pods:** File uploads stream directly to Cloudinary or persistent PVCs, ensuring backend pods remain completely stateless.
