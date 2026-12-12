import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from backend root if not already loaded by container/environment
dotenv.config({ path: path.resolve(__dirname, '../../.env'), override: false });

export const config = {
  env: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  port: parseInt(process.env.PORT, 10) || 5000,
  mongoUri: process.env.MONGODB_URI || '',
  jwtSecret: process.env.JWT_SECRET || 'dev_secret_key_change_in_production',
  jwtExpire: process.env.JWT_EXPIRE || '30d',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  adminEmail: process.env.ADMIN_EMAIL || 'admin@example.com',
  adminPassword: process.env.ADMIN_PASSWORD || 'password123',
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || ''
  },
  cookieSecure: process.env.COOKIE_SECURE 
    ? process.env.COOKIE_SECURE === 'true' 
    : process.env.NODE_ENV === 'production'
};

export const validateEnv = () => {
  const missing = [];

  if (!config.mongoUri) {
    missing.push('MONGODB_URI');
  }

  if (config.isProduction && config.jwtSecret === 'dev_secret_key_change_in_production') {
    console.warn('⚠️ WARNING: Using default JWT_SECRET in production. Set a strong JWT_SECRET!');
  }

  if (missing.length > 0) {
    console.error(`❌ Critical environment variables missing: ${missing.join(', ')}`);
    if (config.isProduction && !process.env.VERCEL) {
      process.exit(1);
    }
  }
};
