# Troubleshooting & Operational Guide

## 1. Common Issues & Solutions

### 1.1. "MongoDB connection error" or `/ready` returns 503
**Symptom:** Backend logs show connection timeout or readiness probe fails.
**Solutions:**
- **Local Docker Compose:** Ensure the `mongo` service is healthy. Run:
  ```bash
  docker compose -f docker-compose.dev.yml ps
  ```
- **MongoDB Atlas:** Ensure your IP address is whitelisted in MongoDB Atlas Network Access (`0.0.0.0/0` or your static cloud IP).
- **Network Name:** In Docker Compose, the backend connects to MongoDB using the service name `mongodb://mongo:27017/...`, NOT `localhost`.

---

### 1.2. Frontend Hot Reload (HMR) Not Triggering on Windows
**Symptom:** Editing frontend files in VSCode does not update the browser when running in Docker.
**Cause:** Windows filesystem events (inotify) are often not propagated across Docker Desktop volume mounts without polling.
**Solution:**
- We have pre-configured `usePolling: true` in `frontend/vite.config.js` and set `WATCHPACK_POLLING=true` in `docker-compose.dev.yml`.
- Verify the Vite server port is accessible on `5173`.

---

### 1.3. CORS Errors in Browser Console
**Symptom:** `Access to fetch at ... has been blocked by CORS policy`.
**Solutions:**
- Check `backend/.env` for `FRONTEND_URL`. Set it to the exact origin of your frontend (e.g. `http://localhost:5173`).
- In production with Nginx, use relative API requests (`VITE_API_URL=""`) so requests hit `/api/...` on the same domain, bypassing CORS entirely.

---

### 1.4. Port Already In Use (`EADDRINUSE`)
**Symptom:** `Error: listen EADDRINUSE: address already in use :::5000` or `:::5173`.
**Solutions:**
- Stop existing running Node processes:
  ```powershell
  # Windows PowerShell
  Get-Process -Id (Get-NetTCPConnection -LocalPort 5000).OwningProcess | Stop-Process
  ```
- Or verify if an existing container is running:
  ```bash
  docker ps
  docker stop <container_id>
  ```

---

### 1.5. Clean Docker Reset
When experiencing stale cached layers or volume corruption:
```bash
# 1. Stop and remove containers and volumes
docker compose -f docker-compose.dev.yml down -v

# 2. Rebuild images cleanly without cache
docker compose -f docker-compose.dev.yml build --no-cache

# 3. Start stack fresh
docker compose -f docker-compose.dev.yml up
```
