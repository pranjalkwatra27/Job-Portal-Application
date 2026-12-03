import jwt from 'jsonwebtoken';
import fs from 'fs/promises';
import path from 'path';
import { User } from '../models/User.js';
import { CandidateProfile } from '../models/CandidateProfile.js';
import { sendNotificationToUser } from '../events/appEvents.js';
import { COMPANY_DOCUMENT_UPLOAD_PATH } from '../utils/fileHandler.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET || 'super_secret_jwt_key_pathlit_2026_production',
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    }
  );
};

const isPdfDocument = async (file) => {
  const contents = await fs.readFile(file.path);
  return contents.subarray(0, 5).toString() === '%PDF-';
};

const removeUploadedFile = async (file) => {
  if (!file?.path) return;
  try {
    await fs.unlink(file.path);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
};

const getPublicRecruiterVerification = (user) => ({
  status: user.recruiterVerification?.status || 'approved',
  submittedAt: user.recruiterVerification?.submittedAt || null,
  reviewedAt: user.recruiterVerification?.reviewedAt || null,
  rejectionReason: user.recruiterVerification?.rejectionReason || '',
});

const notifyAdminsOfRecruiterRequest = async (user) => {
  const admins = await User.find({ role: 'admin', isActive: true }).select('_id');
  await Promise.all(admins.map((admin) => sendNotificationToUser({
    recipientId: admin._id,
    title: 'Recruiter verification requested',
    message: `${user.name} from ${user.company?.name || 'a company'} submitted company details for review.`,
    type: 'recruiter_verification',
    link: '/admin/verifications',
  })));
};

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, role = 'candidate', company, companyName, companyWebsite, username } = req.body;

  if (role === 'recruiter') {
    if (!companyName?.trim() && !company?.name?.trim()) {
      await removeUploadedFile(req.file);
      return res.status(400).json({ success: false, message: 'Company name is required for recruiter verification.' });
    }
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Upload a company registration PDF to request recruiter access.' });
    }
    if (!(await isPdfDocument(req.file))) {
      await removeUploadedFile(req.file);
      return res.status(400).json({ success: false, message: 'The uploaded company document is not a valid PDF.' });
    }
  }
  if (role !== 'recruiter' && req.file) {
    await removeUploadedFile(req.file);
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    await removeUploadedFile(req.file);
    return res.status(409).json({
      success: false,
      message: 'An account with this email address already exists.',
    });
  }

  let passwordHash;
  try {
    passwordHash = await User.hashPassword(password);
  } catch (error) {
    await removeUploadedFile(req.file);
    throw error;
  }

  let user;
  try {
    user = await User.create({
      name,
      email,
      username,
      passwordHash,
      role: ['candidate', 'recruiter'].includes(role) ? role : 'candidate',
      company:
        role === 'recruiter'
          ? {
              ...(company || {}),
              name: companyName?.trim() || company?.name?.trim(),
              website: companyWebsite?.trim() || company?.website || '',
              responsivenessScore: 98,
              isLightsOn: true,
            }
          : undefined,
      ...(role === 'recruiter'
        ? {
            recruiterVerification: {
              status: 'pending',
              documentFilename: req.file.filename,
              documentOriginalName: path.basename(req.file.originalname),
              submittedAt: new Date(),
            },
          }
        : {}),
    });
  } catch (error) {
    await removeUploadedFile(req.file);
    throw error;
  }

  if (user.role === 'candidate') {
    await CandidateProfile.create({ userId: user._id });
  } else {
    await notifyAdminsOfRecruiterRequest(user);
  }

  const token = generateToken(user._id);

  res.status(201).json({
    success: true,
    message: user.role === 'recruiter'
      ? 'Your account is registered. An admin will review your company document before recruiter tools are enabled.'
      : 'Welcome to Pathlit. Your skill-first journey begins.',
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      username: user.username,
      role: user.role,
      company: user.company,
      recruiterVerification: getPublicRecruiterVerification(user),
      avatarUrl: user.avatarUrl,
      onboardingCompleted: user.onboardingCompleted,
    },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Please provide both email and password.',
    });
  }

  const normalizedEmail = email.toLowerCase().trim();
  const user = await User.findOne({ email: normalizedEmail });
  if (!user) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password credentials.',
    });
  }

  const isMatch = await user.matchPassword(password);
  if (!isMatch) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password credentials.',
    });
  }

  if (!user.isActive) {
    return res.status(403).json({
      success: false,
      message: 'Account is deactivated. Please contact support.',
    });
  }

  const token = generateToken(user._id);

  res.status(200).json({
    success: true,
    message: 'Logged into Pathlit successfully.',
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      username: user.username,
      role: user.role,
      company: user.company,
      recruiterVerification: getPublicRecruiterVerification(user),
      avatarUrl: user.avatarUrl,
      savedJobs: user.savedJobs,
      onboardingCompleted: user.onboardingCompleted,
    },
  });
});

export const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  let profile = null;
  if (user.role === 'candidate') {
    profile = await CandidateProfile.findOne({ userId: user._id });
  }

  res.status(200).json({
    success: true,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      username: user.username,
      role: user.role,
      company: user.company,
      avatarUrl: user.avatarUrl,
      savedJobs: user.savedJobs,
      onboardingCompleted: user.onboardingCompleted,
      recruiterVerification: getPublicRecruiterVerification(user),
      profile,
    },
  });
});

export const completeOnboarding = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { onboardingCompleted: true },
    { new: true }
  );

  res.status(200).json({
    success: true,
    message: 'Onboarding completed.',
    user: {
      id: user._id,
      onboardingCompleted: user.onboardingCompleted,
    },
  });
});

export const submitRecruiterDocument = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user || user.role !== 'recruiter') {
    await removeUploadedFile(req.file);
    return res.status(403).json({ success: false, message: 'Only recruiter accounts can submit company documents.' });
  }
  if (!['pending', 'rejected'].includes(user.recruiterVerification?.status)) {
    await removeUploadedFile(req.file);
    return res.status(409).json({ success: false, message: 'This recruiter account has already been approved.' });
  }
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'Select a company registration PDF to upload.' });
  }
  if (!(await isPdfDocument(req.file))) {
    await removeUploadedFile(req.file);
    return res.status(400).json({ success: false, message: 'The uploaded company document is not a valid PDF.' });
  }

  const previousFilename = user.recruiterVerification.documentFilename;
  user.recruiterVerification.status = 'pending';
  user.recruiterVerification.documentFilename = req.file.filename;
  user.recruiterVerification.documentOriginalName = path.basename(req.file.originalname);
  user.recruiterVerification.submittedAt = new Date();
  user.recruiterVerification.reviewedAt = undefined;
  user.recruiterVerification.reviewedBy = undefined;
  user.recruiterVerification.rejectionReason = '';
  try {
    await user.save();
  } catch (error) {
    await removeUploadedFile(req.file);
    throw error;
  }

  if (previousFilename && previousFilename !== req.file.filename) {
    await removeUploadedFile({ path: path.join(COMPANY_DOCUMENT_UPLOAD_PATH, path.basename(previousFilename)) });
  }
  await notifyAdminsOfRecruiterRequest(user);

  res.status(200).json({
    success: true,
    message: 'Company document submitted. Your recruiter access is pending admin review.',
    recruiterVerification: getPublicRecruiterVerification(user),
  });
});

export const demoLogin = asyncHandler(async (req, res) => {
  const isDemoEnabled = process.env.DEMO_MODE === 'true';
  if (!isDemoEnabled) {
    return res.status(403).json({
      success: false,
      message: 'Instant demo login is disabled in this environment (DEMO_MODE=false).',
    });
  }

  const { role = 'candidate' } = req.body;
  let user;

  if (role === 'recruiter') {
    user =
      (await User.findOne({ email: 'ruplaimangla.9842@gmail.com' })) ||
      (await User.findOne({ role: 'recruiter' }));
  } else if (role === 'admin') {
    user =
      (await User.findOne({ email: 'pranjal.kwatra@gmail.com' })) ||
      (await User.findOne({ role: 'admin' }));
  } else {
    user =
      (await User.findOne({ email: 'ayushi0190.becse24@chitkara.edu.in' })) ||
      (await User.findOne({ email: 'david.candidate@gmail.demo' })) ||
      (await User.findOne({ role: 'candidate' }));
  }

  if (!user) {
    return res.status(404).json({
      success: false,
      message: `Demo user for role '${role}' not found. Please run npm run seed first.`,
    });
  }

  const token = generateToken(user._id);

  res.status(200).json({
    success: true,
    message: `Logged in as demo ${role}.`,
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      username: user.username,
      role: user.role,
      company: user.company,
      avatarUrl: user.avatarUrl,
      savedJobs: user.savedJobs,
      onboardingCompleted: user.onboardingCompleted,
      recruiterVerification: getPublicRecruiterVerification(user),
    },
  });
});
