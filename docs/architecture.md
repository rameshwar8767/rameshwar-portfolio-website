# System Architecture Documentation

## 1. Overview

This project is a production-ready **MERN (MongoDB, Express, React, Node.js)** portfolio and administration platform designed according to modern cloud-native standards. It is architected for clean separation of concerns, containerization via Docker, and future Kubernetes orchestration.

---

## 2. Architecture Diagram

```
                                  [ User Browser ]
                                         │
                   ┌─────────────────────┴─────────────────────┐
                   │ HTTP / HTTPS (Port 80 / 443)              │
                   ▼                                           ▼
       [ Frontend (Nginx Alpine) ]                    [ Public APIs / Admin ]
          ├── Serves Static SPA Bundle (Vite)         ├── Handled via /api/* reverse proxy
          ├── Gzip Compression                        │
          ├── Security Response Headers               │
          └── Client-Side Routing (try_files)         │
                   │                                           │
                   └─────────────────┬─────────────────────────┘
                                     │
                                     ▼
                     [ Backend (Node 20 / Express 5) ]
                        ├── Process Health: /health
                        ├── Dependency Readiness: /ready
                        ├── Security: Helmet, RateLimiter, CORS
                        ├── Session Auth: JWT + httpOnly Cookies
                        ├── Controllers & Services Layer
                        └── Centralized Error Handling
                                     │
                   ┌─────────────────┴─────────────────┐
                   ▼                                   ▼
        [ MongoDB (Local/Atlas) ]             [ Cloudinary v2 CDN ]
          ├── Schemas (Mongoose 9)              ├── Resume PDF (Raw)
          ├── Profile / Experience              ├── Certificate Images / Docs
          └── Projects / Contacts               └── Project Showcase Media
```

---

## 3. Component Details

### Frontend Application (`/frontend`)
- **Framework:** React 19 with Vite 7 build tooling.
- **Styling & Effects:** Tailwind CSS v4 and Framer Motion.
- **Routing:** React Router DOM v7 handling public views (`/`, `/about`, `/projects`, `/skills`, `/experience`, `/certifications`, `/contact`, `/resume`) and protected administration views (`/admin/*`).
- **API Client:** Centralized HTTP abstraction (`src/services/api.js`) that automatically manages tokens, base URL discovery, and standard JSON/FormData payloads.
- **Production Web Server:** Nginx Alpine serving compiled assets with immutable cache-control headers and SPA rewrite fallback.

### Backend Application (`/backend`)
- **Runtime:** Node.js 20+ with native ES Modules (`"type": "module"`).
- **Web Framework:** Express 5.
- **Database Layer:** Mongoose 9 connecting to MongoDB with event-driven reconnection and graceful shutdown hooks (`SIGTERM`/`SIGINT`).
- **Security & Hardening:**
  - `helmet`: Secure HTTP response headers.
  - `express-rate-limit`: Rate limiting (200 requests / 15 minutes / IP).
  - `cors`: Explicit whitelist validation for localhost and production domains.
  - `cookie-parser`: Secure HTTP-only cookies with JWT authentication.
- **Health Probes:**
  - `GET /health`: Liveness probe for container lifecycle.
  - `GET /ready`: Readiness probe verifying active MongoDB connection.

### Database & Storage
- **MongoDB:** Mongoose schemas for Projects, Certifications, Skills, Experience, Education, Profile, Contact messages, and Admin credentials. Supports local Docker MongoDB container (`mongo:7-jammy`) and MongoDB Atlas cluster via `MONGODB_URI`.
- **Cloudinary:** Used for profile images, resume documents, and certificates to keep Docker container images stateless and minimal.

---

## 4. Network Topology & Docker Isolation

- In development (`docker-compose.dev.yml`), all containers communicate across the bridge network `portfolio-dev-network`.
- In production (`docker-compose.prod.yml`), the frontend container exposes port 80 to the host, while the backend and MongoDB containers are isolated within `portfolio-prod-network`. Nginx proxies `/api/*` requests internally to `backend:5000`.
- MongoDB port `27017` is **never exposed** to the public host in production.
