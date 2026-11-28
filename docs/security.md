# Security Architecture & Hardening Guide

## 1. Security Overview

This application implements multi-layered security across the networking, web server, application, and database tiers.

---

## 2. Implemented Protections

### 2.1. HTTP Security Headers
- **Helmet Middleware (Backend):**
  - Enforces `X-DNS-Prefetch-Control`, `X-Download-Options`, `X-Content-Type-Options: nosniff`, `X-Permitted-Cross-Domain-Policies`, and `Strict-Transport-Security`.
- **Nginx Response Headers (Frontend):**
  - `X-Frame-Options: SAMEORIGIN` prevents Clickjacking attacks.
  - `X-Content-Type-Options: nosniff` stops MIME-type sniffing.
  - `Referrer-Policy: strict-origin-when-cross-origin` protects user navigation privacy.

### 2.2. Rate Limiting & DoS Protection
- `express-rate-limit` is configured on all `/api/*` endpoints.
- Limits incoming requests to **200 requests per 15-minute window per IP address**.
- Returns `HTTP 429 Too Many Requests` when exceeded.

### 2.3. Cross-Origin Resource Sharing (CORS)
- Strict origin validation callback rejects any origins outside the configured whitelist (`http://localhost:5173`, `config.frontendUrl`, and authorized production domains).
- Credentials flag (`credentials: true`) allows safe transmission of HTTP-only session cookies.

### 2.4. Authentication & Password Security
- Passwords hashed using **bcrypt** with a salt factor of 10 (`bcrypt.genSalt(10)`).
- Plaintext passwords are never saved to the database.
- JWT signed with a secret (`JWT_SECRET`) and configured expiration (`JWT_EXPIRE`).
- Auth tokens delivered via **`httpOnly` cookies** with `SameSite=strict` to prevent Cross-Site Scripting (XSS) token theft, with an Authorization header fallback.

### 2.5. Upload Protection & File Sanitization
- File uploads are validated via Multer against strict whitelist MIME types (`image/png`, `image/jpeg`, `image/webp`, `application/pdf`).
- Maximum file sizes are enforced (10MB for documents, 5MB for images).
- Media is offloaded directly to Cloudinary via memory buffers, preventing untrusted executable files from persisting on container local filesystems.

### 2.6. Container Hardening
- Containers run as unprivileged non-root user (`USER node`).
- Multi-stage builds prevent compiler tools and build-time devDependencies from being shipped into the final production image.
- MongoDB port is unexposed from the production Docker network.

### 2.7. Error Sanitization & Information Disclosure
- In production (`NODE_ENV=production`), application stack traces are withheld from API responses.
- Centralized error handler formats errors cleanly as `{ success: false, error: "..." }`.
