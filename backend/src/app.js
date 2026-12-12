import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import path from 'path';
import { fileURLToPath } from 'url';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

import { config } from './config/env.js';
import { connectDB, getDBStatus } from './config/db.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

// Route imports
import healthRoutes from './routes/health.js';
import authRoutes from './routes/auth.routes.js';
import projectsRoutes from './routes/projects.routes.js';
import experienceRoutes from './routes/experience.routes.js';
import educationRoutes from './routes/education.routes.js';
import certificationsRoutes from './routes/certifications.routes.js';
import skillsRoutes from './routes/skills.routes.js';
import profileRoutes from './routes/profile.routes.js';
import contactRoutes from './routes/contact.routes.js';
import mediaRoutes from './routes/media.routes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Trust reverse proxy headers (Vercel / Nginx) for rate limiting and protocol detection
app.set('trust proxy', 1);

// ==========================================
// SECURITY & CORS MIDDLEWARES
// ==========================================
// 1. CORS Configuration (registered first so preflight, 429s, and errors always include CORS headers)
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  'http://localhost:80',
  config.frontendUrl
].filter(Boolean);

const localOriginRegex = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

app.use(cors({
  origin: function (origin, callback) {
    if (
      !origin ||
      allowedOrigins.includes(origin) ||
      origin.endsWith('.vercel.app') ||
      localOriginRegex.test(origin)
    ) {
      callback(null, true);
    } else {
      callback(new Error(`Origin ${origin} not allowed by CORS`));
    }
  },
  credentials: true
}));

// 2. Secure HTTP headers
app.use(helmet({
  crossOriginResourcePolicy: false // Allow images/assets across origins
}));

// 3. Rate Limiting to prevent brute-force & DDoS attacks
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // Limit each IP to 200 requests per 15 minutes
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests from this IP, please try again after 15 minutes.' }
});
app.use('/api', apiLimiter);

// ==========================================
// STANDARD MIDDLEWARE
// ==========================================
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Static folder for local uploads
const uploadsPath = path.resolve(__dirname, '../../uploads');
app.use('/uploads', express.static(uploadsPath));

// ==========================================
// HEALTH AND STATUS ROUTES
// ==========================================
app.use('/', healthRoutes);

// Root route
app.get('/', (req, res) => {
  res.status(200).json({
    name: 'Portfolio API',
    version: '1.0.0',
    status: 'running',
    docs: '/api/v1/health'
  });
});

// ==========================================
// API ROUTES
// ==========================================
// On serverless cold starts, ensure MongoDB connection completes before API handlers run
if (process.env.VERCEL) {
  app.use('/api', async (req, res, next) => {
    try {
      if (!getDBStatus().connected) {
        await connectDB();
      }
      if (!getDBStatus().connected) {
        return res.status(503).json({
          success: false,
          error: 'Database connection unavailable. Please check MONGODB_URI and network access.'
        });
      }
      next();
    } catch (err) {
      next(err);
    }
  });
}

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/projects', projectsRoutes);
app.use('/api/v1/experience', experienceRoutes);
app.use('/api/v1/education', educationRoutes);
app.use('/api/v1/certifications', certificationsRoutes);
app.use('/api/v1/skills', skillsRoutes);
app.use('/api/v1/profile', profileRoutes);
app.use('/api/v1/contact', contactRoutes);
// Backward compatibility alias for contact route
app.use('/api/contact', contactRoutes);
app.use('/api/v1/media', mediaRoutes);

// 404 and Global Error Handlers
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
