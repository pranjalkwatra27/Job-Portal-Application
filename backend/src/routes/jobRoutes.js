import express from 'express';
import { body } from 'express-validator';
import {
  getJobs,
  getJobById,
  getJobMatch,
  createJob,
  updateJob,
  closeJob,
  deleteJob,
  getJobApplicants,
} from '../controllers/jobController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { validate } from '../middleware/validatorMiddleware.js';

const router = express.Router();

const createJobValidation = [
  body('title').trim().notEmpty().withMessage('Job title is required'),
  body('role').trim().notEmpty().withMessage('Role/designation is required'),
  body('description').trim().isLength({ min: 20 }).withMessage('Job description must be at least 20 characters'),
  body('location').trim().notEmpty().withMessage('Job location is required'),
  body('skills').notEmpty().withMessage('At least one competency skill is required'),
  body('ctcRange.min').isNumeric().withMessage('Minimum salary is required for salary transparency'),
  body('ctcRange.max').isNumeric().withMessage('Maximum salary is required for salary transparency'),
  body('workMode').optional().isIn(['Remote', 'Hybrid', 'On-site']).withMessage('Invalid work mode'),
  validate,
];

const updateJobValidation = [
  body('title').optional().trim().notEmpty().withMessage('Title cannot be empty'),
  body('description').optional().trim().isLength({ min: 20 }).withMessage('Description must be at least 20 characters'),
  validate,
];

router.get('/', getJobs);
router.get('/:id', getJobById);
router.get('/:id/match', protect, authorizeRoles('candidate'), getJobMatch);

router.post('/', protect, authorizeRoles('recruiter'), createJobValidation, createJob);
router.patch('/:id', protect, authorizeRoles('recruiter', 'admin'), updateJobValidation, updateJob);
router.patch('/:id/close', protect, authorizeRoles('recruiter', 'admin'), closeJob);
router.delete('/:id', protect, authorizeRoles('recruiter', 'admin'), deleteJob);
router.get('/:id/applicants', protect, authorizeRoles('recruiter', 'admin'), getJobApplicants);

export default router;
