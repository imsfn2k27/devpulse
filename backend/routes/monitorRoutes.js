import express from 'express';
import {
  getMonitors,
  createMonitor,
  triggerManualPing,
  deleteMonitor,
} from '../controllers/monitorController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/').get(protect, getMonitors).post(protect, createMonitor);
router.post('/:id/ping', protect, triggerManualPing);
router.delete('/:id', protect, deleteMonitor);

export default router;