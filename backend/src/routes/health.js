import express from 'express';
import { getDBStatus } from '../config/db.js';

const router = express.Router();

/**
 * @route   GET /health
 * @desc    Liveness probe - checks if Node process is responsive
 * @access  Public
 */
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

/**
 * @route   GET /ready
 * @desc    Readiness probe - checks if dependencies (MongoDB) are available
 * @access  Public
 */
router.get('/ready', (req, res) => {
  const dbStatus = getDBStatus();
  
  if (dbStatus.connected) {
    return res.status(200).json({
      status: 'ready',
      database: dbStatus,
      timestamp: new Date().toISOString()
    });
  }

  return res.status(503).json({
    status: 'not_ready',
    database: dbStatus,
    timestamp: new Date().toISOString()
  });
});

export default router;
