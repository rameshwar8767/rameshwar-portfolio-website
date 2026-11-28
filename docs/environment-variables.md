# Environment Variables Specification

## 1. Overview & Golden Rules

- **Never commit `.env` files** containing real secrets or production credentials to source control.
- In Vite, variables prefixed with `VITE_` are **embedded into the frontend JavaScript bundle at build time**. They are readable by anyone viewing the webpage source. Never place database URLs, private API keys, or JWT secrets in `VITE_` variables.
- Backend variables are evaluated at runtime by Node.js (`process.env`).

---

## 2. Backend Environment Variables (`backend/.env`)

| Variable Name | Required | Default / Example | Purpose & Notes |
|---|---|---|---|
| `NODE_ENV` | No | `development` | Environment mode (`development`, `production`, `test`). In production, stack traces are hidden from error responses. |
| `PORT` | No | `5000` | Port on which the Express HTTP server listens. |
| `MONGODB_URI` | **Yes** | `mongodb://localhost:27017/portfolio_db` | Connection string for MongoDB. Can point to local container (`mongodb://mongo:27017/portfolio_db`) or MongoDB Atlas. |
| `JWT_SECRET` | **Yes** | `dev_secret_key...` | Cryptographic secret for signing and verifying JSON Web Tokens. Must be a strong random string in production. |
| `JWT_EXPIRE` | No | `30d` | Token lifetime (e.g. `30d`, `24h`, `7d`). |
| `COOKIE_SECURE` | No | `false` (dev) / `true` (prod) | Sets the `Secure` flag on HTTP-only authentication cookies. Must be `true` behind HTTPS in production. |
| `FRONTEND_URL` | No | `http://localhost:5173` | Allowed origin for Cross-Origin Resource Sharing (CORS). |
| `ADMIN_EMAIL` | No | `admin@example.com` | Email for initializing administrator account via `npm run seed`. |
| `ADMIN_PASSWORD` | No | `password123` | Password for initializing administrator account via `npm run seed`. |
| `CLOUDINARY_CLOUD_NAME` | Conditional | `your_cloud_name` | Cloudinary account cloud name (required for media uploads). |
| `CLOUDINARY_API_KEY` | Conditional | `your_api_key` | Cloudinary account API key. |
| `CLOUDINARY_API_SECRET` | Conditional | `your_api_secret` | Cloudinary account API secret (keep secret!). |

---

## 3. Frontend Environment Variables (`frontend/.env`)

| Variable Name | Required | Default / Example | Purpose & Notes |
|---|---|---|---|
| `VITE_API_URL` | No | `http://localhost:5000` | Base URL used by the browser to reach the backend API. |

### Architectural Deployment Scenarios:
1. **Local Development (Bare Metal & Docker Dev):**
   - Value: `http://localhost:5000`
   - Browser on host connects directly to backend port 5000.
2. **Production with Nginx Reverse Proxy (Same Domain):**
   - Value: `""` (Empty string)
   - Browser makes requests to `/api/...`, and Nginx proxies them to the backend container without CORS.
3. **Decoupled Production (Separate API Domain):**
   - Value: `https://api.yourdomain.com` or `https://backend.vercel.app`
   - Browser makes cross-origin requests to the hosted API domain.
