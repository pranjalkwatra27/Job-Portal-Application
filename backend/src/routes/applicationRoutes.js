import express from 'express';
import { body } from 'express-validator';
import {
  applyToJob,
  getMyApplications,
  updateApplicationStage,
  streamApplicantResume,
  proposeInterviewSlots,
  bookInterviewSlot,
  downloadInterviewIcs,
  addRecruiterNote,
  submitPostApplyChallenge,
} from '../controllers/applicationController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { validate } from '../middleware/validatorMiddleware.js';

const router = express.Router();

router.use(protect);

router.post(
  '/',
  authorizeRoles('candidate'),
  [body('jobId').notEmpty().withMessage('Job ID is required'), validate],
  applyToJob
);

router.get('/me', authorizeRoles('candidate'), getMyApplications);
router.post('/:id/challenge', authorizeRoles('candidate'), submitPostApplyChallenge);
router.post('/:id/book-slot', authorizeRoles('candidate'), bookInterviewSlot);

router.patch(
  '/:id/stage',
  authorizeRoles('recruiter', 'admin'),
  [body('stage').notEmpty().withMessage('Stage is required'), validate],
  updateApplicationStage
);

router.post(
  '/:id/notes',
  authorizeRoles('recruiter', 'admin'),
  [body('note').trim().notEmpty().withMessage('Note content is required'), validate],
  addRecruiterNote
);

router.post('/:id/interview-slots', authorizeRoles('recruiter', 'admin'), proposeInterviewSlots);

router.get('/:id/resume', streamApplicantResume);
router.get('/:id/ics', downloadInterviewIcs);

export default router;
