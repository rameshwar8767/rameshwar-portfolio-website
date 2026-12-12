import multer from 'multer';
import path from 'path';
import fs from 'fs';
import os from 'os';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Use /tmp on Vercel serverless (read-only /var/task), local uploads dir otherwise
const defaultUploadsDir = process.env.VERCEL
  ? path.join(os.tmpdir(), 'uploads')
  : path.resolve(__dirname, '../../uploads');

const ensureUploadsDir = () => {
  try {
    if (!fs.existsSync(defaultUploadsDir)) {
      fs.mkdirSync(defaultUploadsDir, { recursive: true });
    }
    return defaultUploadsDir;
  } catch {
    const tmpUploadsDir = path.join(os.tmpdir(), 'uploads');
    if (!fs.existsSync(tmpUploadsDir)) {
      fs.mkdirSync(tmpUploadsDir, { recursive: true });
    }
    return tmpUploadsDir;
  }
};

// 1. Memory Storage (for direct Cloudinary upload)
const memoryStorage = multer.memoryStorage();

const imageAndDocFileFilter = (req, file, cb) => {
  const allowedMimeTypes = [
    'image/png',
    'image/jpeg',
    'image/jpg',
    'image/webp',
    'image/svg+xml',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ];
  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only PNG, JPG, JPEG, WEBP, SVG, PDF, DOC, DOCX are allowed.'));
  }
};

export const memoryUpload = multer({
  storage: memoryStorage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: imageAndDocFileFilter
});

// 2. Disk Storage (for local fallback upload)
const diskStorage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, ensureUploadsDir());
  },
  filename(req, file, cb) {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1E9)}`;
    cb(null, `${file.fieldname}-${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

const imageOnlyFilter = (req, file, cb) => {
  const filetypes = /jpg|jpeg|png|webp|svg/;
  const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = filetypes.test(file.mimetype);

  if (extname && mimetype) {
    cb(null, true);
  } else {
    cb(new Error('Images only (JPG, JPEG, PNG, WEBP, SVG) are permitted!'));
  }
};

export const diskUpload = multer({
  storage: diskStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: imageOnlyFilter
});
