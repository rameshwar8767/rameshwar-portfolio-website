import express from 'express';
import {
  submitContact,
  getAllContacts,
  deleteContact,
  updateContactStatus
} from '../controllers/contact.controller.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/', submitContact);
router.get('/', protect, getAllContacts);
router.delete('/:id', protect, deleteContact);
router.put('/:id', protect, updateContactStatus);

export default router;
