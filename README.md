# Production-Ready MERN Portfolio with Docker

A production-grade, containerized full-stack personal portfolio and content management system built with the MERN stack (MongoDB, Express 5, React 19, Node.js 20) and styled with Tailwind CSS v4 and Framer Motion animations.

Designed following modern DevOps and Cloud-Native software engineering best practices, ready for Docker, Docker Compose, and Kubernetes deployment.

---

## 🚀 Key Highlights & Enhancements

- **Containerized Architecture**: Production and development Docker configurations for both Frontend (Nginx Alpine) and Backend (Node 20 Alpine).
- **Graceful Shutdown & Health Probes**: Native `/health` (liveness) and `/ready` (MongoDB readiness) endpoints for container orchestration.
- **Centralized API Architecture**: Unified HTTP client (`api.js`) with automatic header injection, credential management, and consistent domain services.
- **Enhanced Security**:
  - Helmet for security HTTP response headers.
  - Rate limiting (200 req/15min) against brute force and DDoS.
  - Strict CORS origin whitelisting.
  - JWT authentication stored in HTTP-only cookies with bearer token fallback.
  - Centralized error handler with production stack trace suppression.
- **Cloud Media Uploads**: Centralized Cloudinary service for profile pictures, resume documents, and certificate files.
- **Monorepo Scripts**: Root `package.json` for streamlined development, test execution, and Docker workflows.
- **Automated CI/CD**: GitHub Actions workflow verifying backend tests, frontend builds, and Docker image builds.

---

## 🛠️ Tech Stack

### Frontend
- **Framework:** React 19 + Vite 7
- **Styling:** Tailwind CSS v4
- **Animations:** Framer Motion
- **Icons:** Lucide React & React Icons
- **Routing:** React Router DOM v7
- **Production Server:** Nginx 1.27 Alpine

### Backend
- **Runtime:** Node.js 20+ (ES Modules)
- **Framework:** Express 5.2.1
- **Database:** MongoDB via Mongoose 9.10.4
- **Authentication:** JWT & bcryptjs
- **File Management:** Multer & Cloudinary v2
- **Testing:** Node.js native test runner (`node --test`)

---

## 📂 Project Structure

```text
portfolio/
├── frontend/
│   ├── public/                 # Static public assets (resume, certs, icons)
│   ├── src/
│   │   ├── assets/             # Component image assets
│   │   ├── components/         # Reusable UI & Layout components
│   │   ├── contexts/           # AuthContext & ThemeContext
│   │   ├── hooks/              # Custom React hooks (useProfile)
│   │   ├── pages/              # Public pages & Admin management pages
│   │   ├── services/           # Centralized API service layer (api.js)
│   │   ├── App.jsx             # Main router & page transitions
│   │   └── main.jsx            # React root mount
│   ├── .env.example            # Documented frontend environment template
│   ├── Dockerfile              # Multi-stage production container (Vite -> Nginx)
│   ├── Dockerfile.dev          # Development container with hot-reloading
│   ├── nginx.conf              # Production Nginx config (SPA routing, gzip, security headers)
│   ├── package.json
│   └── vite.config.js          # Vite configuration with chunk splitting & polling
│
├── backend/
│   ├── src/
│   │   ├── config/             # Environment validation & DB connection manager
│   │   ├── controllers/        # Business logic & DB operations
│   │   ├── middleware/         # Auth, centralized error handling, Multer upload
│   │   ├── models/             # Mongoose schemas (8 models)
│   │   ├── routes/             # Modular API routes
│   │   ├── services/           # Shared services (Cloudinary service)
│   │   ├── utils/              # Helper utilities (seedAdmin.js)
│   │   ├── app.js              # Express app setup (exported for testing)
│   │   └── server.js           # Server bootstrap with graceful shutdown
│   ├── tests/                  # Integration tests (health.test.js)
│   ├── .env.example            # Documented backend environment template
│   ├── Dockerfile              # Multi-stage production container (minimal Node Alpine)
│   ├── Dockerfile.dev          # Development container with nodemon live reload
│   ├── package.json
│   └── server.js               # Backward-compatible entry point for Vercel/legacy tooling
│
├── docs/                       # Technical & DevOps Documentation
│   ├── architecture.md         # Full system architecture & data flow
│   ├── development.md          # Local development guide
│   ├── docker.md               # Docker & Kubernetes guide
│   ├── environment-variables.md# Environment variables specification
│   ├── security.md             # Security architecture & hardening
│   └── troubleshooting.md      # Common issues & operational remedies
│
├── .github/
│   └── workflows/
│       └── ci.yml              # GitHub Actions CI workflow
├── .dockerignore               # Optimized Docker context ignore rules
├── .editorconfig               # Consistent editor whitespace & line breaks
├── .prettierrc.json            # Code formatting rules
├── docker-compose.yml          # Root compose entry point
├── docker-compose.dev.yml      # Development Compose (frontend, backend, mongo)
├── docker-compose.prod.yml     # Production Compose (Nginx, Node, isolated Mongo, limits)
├── package.json                # Root monorepo workspace orchestration
└── README.md
```

---

## ⚙️ Quick Start

### 1. Using Docker (Recommended)

```bash
# Start full development stack (Frontend + Backend + MongoDB)
docker compose -f docker-compose.dev.yml up --build

# Open your browser:
# Frontend: http://localhost:5173
# Backend:  http://localhost:5000
# Health:   http://localhost:5000/health
```

### 2. Bare-Metal Development (Without Docker)

```bash
# 1. Install dependencies
npm run dev:backend # in terminal 1
npm run dev:frontend # in terminal 2

# 2. Run backend test suite
npm run test:backend

# 3. Seed initial admin user
npm run seed:backend
```

### 3. Running Production Containers

```bash
docker compose -f docker-compose.prod.yml up --build -d
```

---

## 📖 Detailed Documentation

For in-depth operational and architectural details, refer to the `docs/` folder:
- [Architecture Guide](file:///docs/architecture.md)
- [Development Guide](file:///docs/development.md)
- [Docker & Kubernetes Guide](file:///docs/docker.md)
- [Environment Variables](file:///docs/environment-variables.md)
- [Security & Hardening](file:///docs/security.md)
- [Troubleshooting Guide](file:///docs/troubleshooting.md)
