import express from 'express';
import {
  getProjects,
  getProjectBySlug,
  createProject,
  updateProject,
  deleteProject
} from '../controllers/projects.controller.js';
import { protect } from '../middleware/auth.js';
import { memoryUpload } from '../middleware/upload.js';

const router = express.Router();

router.get('/', getProjects);
router.get('/:slug', getProjectBySlug);
router.post('/', protect, memoryUpload.single('image'), createProject);
router.put('/:id', protect, memoryUpload.single('image'), updateProject);
router.delete('/:id', protect, deleteProject);

export default router;
