import express from 'express';
import {
  getNotifications,
  markAsRead,
  markAllAsRead,
  streamNotifications,
} from '../controllers/notificationController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', getNotifications);
router.patch('/:id/read', markAsRead);
router.patch('/read-all', markAllAsRead);
router.get('/stream', streamNotifications);

export default router;
