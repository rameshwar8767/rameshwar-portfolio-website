# Local Development Guide

## 1. Prerequisites

Make sure the following tools are installed on your machine:
- **Node.js**: v20.x or higher
- **npm**: v10.x or higher
- **Docker & Docker Compose**: Docker Desktop (Windows 11 / macOS / Linux)
- **Git**

---

## 2. Option A: Running with Docker (Recommended)

Docker Compose provides a zero-install, containerized development environment with hot reload for both frontend and backend, plus an isolated local MongoDB instance.

### Start the Development Stack
```bash
# Build and start all services (frontend, backend, mongo)
docker compose -f docker-compose.dev.yml up --build
```

### Accessing the Applications
- **Frontend App:** [http://localhost:5173](http://localhost:5173)
- **Backend API:** [http://localhost:5000](http://localhost:5000)
- **Backend Health Check:** [http://localhost:5000/health](http://localhost:5000/health)
- **Backend Readiness Check:** [http://localhost:5000/ready](http://localhost:5000/ready)

### Inspecting Container Logs
```bash
# View aggregated logs
docker compose -f docker-compose.dev.yml logs -f

# View backend only
docker compose -f docker-compose.dev.yml logs -f backend

# View frontend only
docker compose -f docker-compose.dev.yml logs -f frontend
```

### Stopping Containers
```bash
docker compose -f docker-compose.dev.yml down
```

### Resetting Development Database
If you need to wipe your local development MongoDB data:
```bash
docker compose -f docker-compose.dev.yml down -v
```

---

## 3. Option B: Running Bare Metal (Without Docker)

### 1. Install Dependencies
```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure Environment Files
Copy the `.env.example` templates:
```bash
# Backend
cp backend/.env.example backend/.env

# Frontend
cp frontend/.env.example frontend/.env
```
Fill in your `MONGODB_URI`, `JWT_SECRET`, and Cloudinary keys in `backend/.env`.

### 3. Seed Admin Account
To create an initial admin account:
```bash
cd backend
npm run seed
```

### 4. Start Development Servers
From the root workspace directory:
```bash
# Terminal 1: Backend
npm run dev:backend

# Terminal 2: Frontend
npm run dev:frontend
```

---

## 4. Running Backend Tests
Backend unit and integration tests are powered by Node's native test runner (`node --test`):
```bash
cd backend
npm test
```
Or from the root directory:
```bash
npm run test:backend
```
