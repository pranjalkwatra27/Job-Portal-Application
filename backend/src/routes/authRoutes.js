import express from 'express';
import fs from 'fs';
import { body, validationResult } from 'express-validator';
import rateLimit from 'express-rate-limit';
import {
  register,
  login,
  getMe,
  demoLogin,
  completeOnboarding,
  submitRecruiterDocument,
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validatorMiddleware.js';
import { uploadCompanyDocumentMiddleware } from '../utils/fileHandler.js';

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again after 15 minutes.',
  },
});

const registerValidation = [
  body('name').trim().notEmpty().withMessage('Full name is required'),
  body('email').isEmail().normalizeEmail({ gmail_remove_dots: false }).withMessage('Valid email address is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
  body('role').optional().isIn(['candidate', 'recruiter']).withMessage('Role must be candidate or recruiter'),
];

const validateRegistration = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();

  if (req.file) {
    fs.unlink(req.file.path, (error) => {
      if (error && error.code !== 'ENOENT') {
        console.error('Failed to remove invalid recruiter document upload:', error.message);
      }
    });
  }

  return res.status(400).json({
    success: false,
    message: 'Validation failed: Please check the submitted fields.',
    errors: errors.array().map((error) => ({
      field: error.path || error.param,
      message: error.msg,
      value: error.value,
    })),
  });
};

const loginValidation = [
  body('email').isEmail().normalizeEmail({ gmail_remove_dots: false }).withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
  validate,
];

router.post('/register', authLimiter, uploadCompanyDocumentMiddleware.single('companyDocument'), registerValidation, validateRegistration, register);
router.post('/login', authLimiter, loginValidation, login);
router.post('/demo-login', demoLogin);

router.get('/me', protect, getMe);
router.post('/recruiter-document', protect, uploadCompanyDocumentMiddleware.single('companyDocument'), submitRecruiterDocument);
router.post('/onboarding-complete', protect, completeOnboarding);

export default router;
