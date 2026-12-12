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

const projectImageUpload = memoryUpload.fields([
  { name: 'image', maxCount: 1 },
  { name: 'imageFile', maxCount: 1 }
]);

router.get('/', getProjects);
router.get('/:slug', getProjectBySlug);
router.post('/', protect, projectImageUpload, createProject);
router.put('/:id', protect, projectImageUpload, updateProject);
router.delete('/:id', protect, deleteProject);

export default router;
