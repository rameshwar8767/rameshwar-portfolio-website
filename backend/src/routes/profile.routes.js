import express from 'express';
import { getProfile, updateProfile } from '../controllers/profile.controller.js';
import { protect } from '../middleware/auth.js';
import { memoryUpload } from '../middleware/upload.js';

const router = express.Router();

const profileUploads = memoryUpload.fields([
  { name: 'profileImage', maxCount: 1 },
  { name: 'resumeFile', maxCount: 1 }
]);

router.get('/', getProfile);
router.put('/', protect, profileUploads, updateProfile);

export default router;
