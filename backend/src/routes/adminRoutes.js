import express from 'express';
import { body } from 'express-validator';
import {
  getPlatformAnalytics,
  getAdminJobs,
  updateJobModerationStatus,
  getAdminUsers,
  toggleUserStatus,
  getAuditLogs,
  getRecruiterVerifications,
  streamRecruiterCompanyDocument,
  reviewRecruiterVerification,
  exportUsersCsv,
  exportJobsCsv,
} from '../controllers/adminController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { validate } from '../middleware/validatorMiddleware.js';

const router = express.Router();

router.use(protect);
router.use(authorizeRoles('admin'));

router.get('/analytics', getPlatformAnalytics);
router.get('/telemetry', getPlatformAnalytics);
router.get('/jobs', getAdminJobs);
router.patch(
  '/jobs/:id/status',
  [body('status').isIn(['active', 'closed', 'draft', 'paused']).withMessage('Valid status required'), validate],
  updateJobModerationStatus
);
router.get('/users', getAdminUsers);
router.get('/recruiter-verifications', getRecruiterVerifications);
router.get('/recruiter-verifications/:id/document', streamRecruiterCompanyDocument);
router.patch(
  '/recruiter-verifications/:id',
  [
    body('status').isIn(['approved', 'rejected']).withMessage('Choose approved or rejected'),
    body('reason').optional().isString().isLength({ max: 500 }).withMessage('Reason cannot exceed 500 characters'),
    validate,
  ],
  reviewRecruiterVerification
);
router.patch('/users/:id/status', toggleUserStatus);
router.get('/audit-logs', getAuditLogs);

router.get('/export/users.csv', exportUsersCsv);
router.get('/export/jobs.csv', exportJobsCsv);

export default router;
