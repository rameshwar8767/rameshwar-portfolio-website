import express from 'express';
import {
  getCertifications,
  createCertification,
  updateCertification,
  deleteCertification
} from '../controllers/certifications.controller.js';
import { protect } from '../middleware/auth.js';
import { memoryUpload } from '../middleware/upload.js';

const router = express.Router();

router.get('/', getCertifications);
router.post('/', protect, memoryUpload.single('certificateFile'), createCertification);
router.put('/:id', protect, memoryUpload.single('certificateFile'), updateCertification);
router.delete('/:id', protect, deleteCertification);

export default router;
