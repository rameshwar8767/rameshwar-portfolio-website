import express from 'express';
import { protect } from '../middleware/auth.js';
import { diskUpload } from '../middleware/upload.js';

const router = express.Router();

// @route POST /api/v1/media/upload
// @desc Upload an image locally
// @access Private
router.post('/upload', protect, diskUpload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, error: 'No image uploaded' });
  }

  const protocol = req.protocol;
  const host = req.get('host');
  res.status(200).json({
    success: true,
    url: `${protocol}://${host}/uploads/${req.file.filename}`
  });
});

export default router;
