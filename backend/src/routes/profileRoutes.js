import express from 'express';
import {
  getMyProfile,
  updateMyProfile,
  uploadMyResume,
  streamMyResume,
  deleteMyResume,
  toggleSaveJob,
  getSavedJobs,
  logCareerJournalEntry,
  deleteCareerJournalEntry,
} from '../controllers/profileController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { uploadResumeMiddleware } from '../utils/fileHandler.js';

const router = express.Router();

router.use(protect);
router.use(authorizeRoles('candidate'));

router.get('/me', getMyProfile);
router.put('/me', updateMyProfile);

router.post('/resume', uploadResumeMiddleware.single('resume'), uploadMyResume);
router.get('/resume', streamMyResume);
router.delete('/resume', deleteMyResume);

router.post('/save-job/:jobId', toggleSaveJob);
router.get('/saved-jobs', getSavedJobs);

router.post('/journal', logCareerJournalEntry);
router.delete('/journal/:entryId', deleteCareerJournalEntry);

export default router;
