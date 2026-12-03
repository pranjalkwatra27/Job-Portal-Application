import fs from 'fs';
import path from 'path';
import { CandidateProfile } from '../models/CandidateProfile.js';
import { User } from '../models/User.js';
import { RESUME_UPLOAD_PATH } from '../utils/fileHandler.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getMyProfile = asyncHandler(async (req, res) => {
  let profile = await CandidateProfile.findOne({ userId: req.user._id });
  if (!profile) {
    profile = await CandidateProfile.create({ userId: req.user._id });
  }

  profile.calculateSignalScore();
  await profile.save();

  res.status(200).json({
    success: true,
    profile,
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      username: req.user.username,
      role: req.user.role,
      company: req.user.company,
      avatarUrl: req.user.avatarUrl,
      onboardingCompleted: req.user.onboardingCompleted,
    },
    signalScore: profile.signalScore,
  });
});

export const updateMyProfile = asyncHandler(async (req, res) => {
  let profile = await CandidateProfile.findOne({ userId: req.user._id });
  if (!profile) {
    profile = new CandidateProfile({ userId: req.user._id });
  }

  const {
    headline,
    bio,
    phone,
    location,
    skills,
    experienceYears,
    expectedCtc,
    currentCtc,
    noticePeriod,
    portfolioLinks,
    education,
    experience,
    isPublic,
    showResumePublicly,
  } = req.body;

  if (headline !== undefined) profile.headline = headline;
  if (bio !== undefined) profile.bio = bio;
  if (phone !== undefined) profile.phone = phone;
  if (location !== undefined) profile.location = location;
  if (skills !== undefined) {
    profile.skills = Array.isArray(skills) ? skills : skills.split(',').map((s) => s.trim()).filter(Boolean);
  }
  if (experienceYears !== undefined) profile.experienceYears = Number(experienceYears);
  if (expectedCtc !== undefined) profile.expectedCtc = Number(expectedCtc);
  if (currentCtc !== undefined) profile.currentCtc = Number(currentCtc);
  if (noticePeriod !== undefined) profile.noticePeriod = noticePeriod;
  if (portfolioLinks !== undefined) profile.portfolioLinks = portfolioLinks;
  if (education !== undefined) profile.education = education;
  if (experience !== undefined) profile.experience = experience;
  if (isPublic !== undefined) profile.isPublic = Boolean(isPublic);
  if (showResumePublicly !== undefined) profile.showResumePublicly = Boolean(showResumePublicly);

  profile.calculateSignalScore();
  await profile.save();

  res.status(200).json({
    success: true,
    message: 'Candidate dossier updated successfully.',
    profile,
    signalScore: profile.signalScore,
  });
});

export const uploadMyResume = asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'Please select a PDF resume file to upload.' });
  }

  const { filename, originalname, size, mimetype } = req.file;

  let profile = await CandidateProfile.findOne({ userId: req.user._id });
  if (!profile) {
    profile = new CandidateProfile({ userId: req.user._id });
  }

  if (profile.resumes && profile.resumes.length > 0) {
    profile.resumes.forEach((oldRes) => {
      if (oldRes.filename) {
        const oldPath = path.join(RESUME_UPLOAD_PATH, oldRes.filename);
        if (fs.existsSync(oldPath)) {
          try {
            fs.unlinkSync(oldPath);
          } catch (e) {}
        }
      }
    });
    profile.resumes = [];
  }

  const resumeItem = {
    filename,
    originalName: originalname,
    url: `/api/profile/resume`,
    size,
    mimeType: mimetype || 'application/pdf',
    uploadedAt: new Date(),
  };

  profile.resumes.push(resumeItem);
  profile.calculateSignalScore();
  await profile.save();

  res.status(201).json({
    success: true,
    message: 'PDF resume verified and saved securely.',
    file: resumeItem,
    signalScore: profile.signalScore,
  });
});

export const streamMyResume = asyncHandler(async (req, res) => {
  const profile = await CandidateProfile.findOne({ userId: req.user._id });
  if (!profile || !profile.resumes || profile.resumes.length === 0) {
    return res.status(404).json({ success: false, message: 'No resume found on candidate profile.' });
  }

  const activeResume = profile.resumes[profile.resumes.length - 1];
  const safeFilename = path.basename(activeResume.filename);
  const filePath = path.join(RESUME_UPLOAD_PATH, safeFilename);

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ success: false, message: 'Resume document not found on storage disk.' });
  }

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(activeResume.originalName || safeFilename)}"`);

  const readStream = fs.createReadStream(filePath);
  readStream.pipe(res);
});

export const deleteMyResume = asyncHandler(async (req, res) => {
  const profile = await CandidateProfile.findOne({ userId: req.user._id });
  if (!profile) {
    return res.status(404).json({ success: false, message: 'Profile not found.' });
  }

  if (profile.resumes && profile.resumes.length > 0) {
    profile.resumes.forEach((oldRes) => {
      if (oldRes.filename) {
        const oldPath = path.join(RESUME_UPLOAD_PATH, oldRes.filename);
        if (fs.existsSync(oldPath)) {
          try {
            fs.unlinkSync(oldPath);
          } catch (e) {}
        }
      }
    });
    profile.resumes = [];
  }

  profile.calculateSignalScore();
  await profile.save();

  res.status(200).json({
    success: true,
    message: 'Resume removed successfully.',
    profile,
    signalScore: profile.signalScore,
  });
});

export const toggleSaveJob = asyncHandler(async (req, res) => {
  const { jobId } = req.params;
  const user = await User.findById(req.user._id);

  const isSaved = user.savedJobs.some((id) => id.toString() === jobId);
  if (isSaved) {
    user.savedJobs = user.savedJobs.filter((id) => id.toString() !== jobId);
  } else {
    user.savedJobs.push(jobId);
  }

  await user.save();

  res.status(200).json({
    success: true,
    saved: !isSaved,
    message: !isSaved ? 'Job saved to your bookmarks.' : 'Job removed from bookmarks.',
    savedJobs: user.savedJobs,
  });
});

export const getSavedJobs = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate({
    path: 'savedJobs',
    populate: { path: 'recruiterId', select: 'name email company' },
  });

  res.status(200).json({
    success: true,
    savedJobs: user.savedJobs || [],
  });
});

export const logCareerJournalEntry = asyncHandler(async (req, res) => {
  const { company, role, stageReached, outcome, reflection, learnings } = req.body;
  if (!company || !role || !reflection) {
    return res.status(400).json({ success: false, message: 'Company, role, and reflection are required.' });
  }

  let profile = await CandidateProfile.findOne({ userId: req.user._id });
  if (!profile) {
    profile = new CandidateProfile({ userId: req.user._id });
  }

  const entry = {
    id: `entry-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    company: company.trim(),
    role: role.trim(),
    stageReached: stageReached || 'applied',
    outcome: outcome || 'active',
    reflection: reflection.trim(),
    learnings: Array.isArray(learnings) ? learnings : (learnings || '').split(',').map((l) => l.trim()).filter(Boolean),
    loggedAt: new Date(),
  };

  profile.careerJournal.unshift(entry);
  await profile.save();

  res.status(201).json({
    success: true,
    message: 'Career journal reflection recorded.',
    journal: profile.careerJournal,
  });
});

export const deleteCareerJournalEntry = asyncHandler(async (req, res) => {
  const { entryId } = req.params;
  let profile = await CandidateProfile.findOne({ userId: req.user._id });
  if (!profile) {
    return res.status(404).json({ success: false, message: 'Profile not found.' });
  }

  profile.careerJournal = profile.careerJournal.filter((e) => e.id !== entryId);
  await profile.save();

  res.status(200).json({
    success: true,
    message: 'Journal entry removed.',
    journal: profile.careerJournal,
  });
});
