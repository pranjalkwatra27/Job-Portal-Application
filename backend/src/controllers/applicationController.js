import fs from 'fs';
import path from 'path';
import { Application } from '../models/Application.js';
import { Job } from '../models/Job.js';
import { CandidateProfile } from '../models/CandidateProfile.js';
import { appEvents } from '../events/appEvents.js';
import { RESUME_UPLOAD_PATH } from '../utils/fileHandler.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const applyToJob = asyncHandler(async (req, res) => {
  const { jobId, resumeUrl, resumeFilename, coverNote, challengeAnswers, timeTakenMinutes } = req.body;

  if (!jobId) {
    return res.status(400).json({ success: false, message: 'Target job ID is required.' });
  }

  const job = await Job.findById(jobId).populate('recruiterId', 'name email');
  if (!job) {
    return res.status(404).json({ success: false, message: 'Target job opening not found.' });
  }

  if (job.status !== 'active') {
    return res.status(400).json({
      success: false,
      message: `This job is currently ${job.status} and cannot accept submissions.`,
    });
  }

  const existing = await Application.findOne({ jobId, candidateId: req.user._id });
  if (existing) {
    return res.status(409).json({
      success: false,
      message: 'You have already applied for this job. Duplicate applications are not allowed.',
    });
  }

  const profile = await CandidateProfile.findOne({ userId: req.user._id });

  let finalResumeFilename = resumeFilename;
  if (!finalResumeFilename && profile?.resumes && profile.resumes.length > 0) {
    finalResumeFilename = profile.resumes[profile.resumes.length - 1].filename;
  }

  const finalResumeUrl = resumeUrl || (finalResumeFilename ? `/api/profile/resume` : '');
  if (!finalResumeUrl && !finalResumeFilename) {
    return res.status(400).json({
      success: false,
      message: 'A verified resume is required. Please upload a PDF resume in your profile first.',
    });
  }

  let challengeSubmission = {
    completed: false,
    score: 0,
    maxScore: 0,
    percentage: 0,
    passed: false,
    timeTakenMinutes: Number(timeTakenMinutes) || 0,
    answers: [],
  };

  if (job.challenge?.enabled && Array.isArray(challengeAnswers)) {
    let earned = 0;
    let totalPossible = 0;
    const evaluatedAnswers = [];

    job.challenge.questions.forEach((q) => {
      const qPts = q.points || 10;
      totalPossible += qPts;

      const candidateAns = challengeAnswers.find((a) => a.questionId === q.id || a.questionId === q._id?.toString());
      const selected = candidateAns ? Number(candidateAns.selectedOption) : -1;
      const isCorrect = selected === q.correctOption;

      if (isCorrect) {
        earned += qPts;
      }

      evaluatedAnswers.push({
        questionId: q.id || q._id?.toString(),
        question: q.question || q.prompt,
        selectedOption: selected,
        correctOption: q.correctOption,
        isCorrect,
        pointsAwarded: isCorrect ? qPts : 0,
      });
    });

    const percentage = totalPossible > 0 ? Math.round((earned / totalPossible) * 100) : 0;
    const passThreshold = job.challenge.passPercentage || 60;
    const passed = percentage >= passThreshold;

    challengeSubmission = {
      completed: true,
      score: earned,
      maxScore: totalPossible,
      percentage,
      passed,
      timeTakenMinutes: Number(timeTakenMinutes) || 12,
      completedAt: new Date(),
      answers: evaluatedAnswers,
    };

    if (passed && profile) {
      const topSkill = job.skills[0] || job.role;
      const alreadyVerified = profile.verifiedSkills.some((s) => s.skill.toLowerCase() === topSkill.toLowerCase());
      if (!alreadyVerified) {
        profile.verifiedSkills.push({
          skill: topSkill,
          verifiedAt: new Date(),
          sourceJobTitle: `${job.title} Challenge`,
          score: percentage,
        });
        profile.calculateSignalScore();
        await profile.save();
      }
    }
  }

  const candidateSkills = (profile?.skills || []).map((s) => s.toLowerCase());
  const jobSkills = (job.skills || []).map((s) => s.toLowerCase());

  const matchingSkills = job.skills.filter((s) => candidateSkills.includes(s.toLowerCase()));
  const missingSkills = job.skills.filter((s) => !candidateSkills.includes(s.toLowerCase()));

  const skillsMatchRatio = jobSkills.length > 0 ? matchingSkills.length / jobSkills.length : 1;

  let expFit = 'Strong Fit';
  const candExp = profile?.experienceYears || 0;
  if (candExp < job.minExp) expFit = 'Growth Opportunity';
  else if (candExp >= job.minExp && candExp <= job.maxExp + 2) expFit = 'Exact Fit';
  else if (candExp > job.maxExp + 3) expFit = 'Overqualified';

  const expScore = expFit === 'Exact Fit' ? 30 : expFit === 'Strong Fit' ? 25 : 15;
  const matchScore = Math.min(Math.round(skillsMatchRatio * 70 + expScore), 100);

  const matchAnalysis = {
    score: matchScore,
    matchingSkills,
    missingSkills,
    experienceFit: expFit,
    salaryFit: profile?.expectedCtc && profile.expectedCtc <= job.ctcRange.max ? 'Within Budget' : 'Competitive',
    summary: `Candidate matches ${matchingSkills.length} of ${job.skills.length} core skills with ${expFit.toLowerCase()} experience.`,
  };

  const slaDays = job.slaDays || 7;
  const slaDeadline = new Date();
  slaDeadline.setDate(slaDeadline.getDate() + slaDays);

  const application = await Application.create({
    jobId: job._id,
    candidateId: req.user._id,
    resumeUrl: finalResumeUrl,
    resumeFilename: finalResumeFilename,
    coverNote: coverNote || '',
    stage: 'applied',
    stageHistory: [
      {
        stage: 'applied',
        changedBy: req.user._id,
        actorName: req.user.name,
        actorRole: 'candidate',
        changedAt: new Date(),
        note: 'Application and challenge results submitted.',
      },
    ],
    challengeSubmission,
    matchAnalysis,
    slaDays,
    slaDeadline,
    slaBreached: false,
    lastRecruiterActivityAt: new Date(),
  });

  appEvents.emit('application:submitted', {
    applicationId: application._id,
    candidateName: req.user.name,
    jobTitle: job.title,
    recruiterId: job.recruiterId?._id || job.recruiterId,
  });

  res.status(201).json({
    success: true,
    message: 'Application submitted successfully.',
    application,
  });
});

export const getMyApplications = asyncHandler(async (req, res) => {
  const applications = await Application.find({ candidateId: req.user._id })
    .populate('jobId', 'title role company location workMode minExp maxExp ctcRange status deadline slaDays')
    .sort({ createdAt: -1 });

  const now = new Date();
  const enriched = applications.map((app) => {
    const appObj = app.toObject();
    if (app.slaDeadline) {
      const diffMs = new Date(app.slaDeadline) - now;
      const hoursRemaining = Math.max(0, Math.round(diffMs / (1000 * 60 * 60)));
      appObj.slaRemainingHours = hoursRemaining;
      appObj.slaBreached = diffMs < 0 && !['offered', 'hired', 'rejected'].includes(app.stage);
    }
    return appObj;
  });

  res.status(200).json({
    success: true,
    count: enriched.length,
    applications: enriched,
  });
});

export const updateApplicationStage = asyncHandler(async (req, res) => {
  const { stage, note } = req.body;
  const validStages = ['applied', 'screening', 'shortlisted', 'interview', 'offered', 'hired', 'rejected'];

  if (!validStages.includes(stage)) {
    return res.status(400).json({
      success: false,
      message: `Invalid stage. Must be one of: ${validStages.join(', ')}`,
    });
  }

  const application = await Application.findById(req.params.id)
    .populate('jobId', 'title recruiterId company')
    .populate('candidateId', 'name email');

  if (!application) {
    return res.status(404).json({ success: false, message: 'Application record not found.' });
  }

  if (req.user.role !== 'admin' && application.jobId.recruiterId.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: 'Forbidden: You are not authorized to update candidates for this job.',
    });
  }

  const oldStage = application.stage;
  if (!application.canTransitionTo(stage)) {
    return res.status(400).json({
      success: false,
      message: `Invalid stage transition from '${oldStage}' to '${stage}'. Follows the Pathlit pipeline order.`,
    });
  }

  application.stage = stage;
  application.lastRecruiterActivityAt = new Date();
  application.stageHistory.push({
    stage,
    changedBy: req.user._id,
    actorName: req.user.name,
    actorRole: req.user.role,
    changedAt: new Date(),
    note: note || `Stage updated to ${stage}`,
  });

  await application.save();

  appEvents.emit('application:stageChanged', {
    applicationId: application._id,
    candidateId: application.candidateId?._id,
    jobTitle: application.jobId?.title,
    companyName: application.jobId?.company?.name,
    oldStage,
    newStage: stage,
  });

  res.status(200).json({
    success: true,
    message: `Candidate moved to '${stage}' stage.`,
    application,
  });
});

export const streamApplicantResume = asyncHandler(async (req, res) => {
  const application = await Application.findById(req.params.id).populate('jobId', 'recruiterId title');
  if (!application) {
    return res.status(404).json({ success: false, message: 'Application not found.' });
  }

  if (req.user.role !== 'admin') {
    const isAssignedRecruiter =
      application.jobId && application.jobId.recruiterId.toString() === req.user._id.toString();
    const isCandidateOwner = application.candidateId.toString() === req.user._id.toString();

    if (!isAssignedRecruiter && !isCandidateOwner) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You do not have permission to access this candidate document (IDOR protected).',
      });
    }
  }

  let resumeFilename = application.resumeFilename;
  if (!resumeFilename && application.resumeUrl) {
    resumeFilename = path.basename(application.resumeUrl);
  }

  if (!resumeFilename) {
    return res.status(404).json({ success: false, message: 'No resume file associated with this application.' });
  }

  const safeFilename = path.basename(resumeFilename);
  const filePath = path.join(RESUME_UPLOAD_PATH, safeFilename);

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ success: false, message: 'Resume document not found on storage disk.' });
  }

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `inline; filename="${safeFilename}"`);

  const readStream = fs.createReadStream(filePath);
  readStream.pipe(res);
});

export const proposeInterviewSlots = asyncHandler(async (req, res) => {
  const { slots } = req.body;
  if (!Array.isArray(slots) || slots.length === 0) {
    return res.status(400).json({ success: false, message: 'Please provide at least 1-3 interview time slots.' });
  }

  const application = await Application.findById(req.params.id).populate('jobId', 'recruiterId title');
  if (!application) {
    return res.status(404).json({ success: false, message: 'Application not found.' });
  }

  if (req.user.role !== 'admin' && application.jobId.recruiterId.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'Forbidden: You do not manage this requisition.' });
  }

  application.interviewSlots = slots.map((s) => ({
    date: s.date,
    startTime: s.startTime,
    endTime: s.endTime,
    location: s.location || 'Pathlit Video Interview Room',
    timezone: s.timezone || 'IST (UTC+5:30)',
    selected: false,
  }));

  if (application.stage !== 'interview' && application.canTransitionTo('interview')) {
    application.stage = 'interview';
    application.stageHistory.push({
      stage: 'interview',
      changedBy: req.user._id,
      actorName: req.user.name,
      actorRole: req.user.role,
      changedAt: new Date(),
      note: 'Interview proposed with multiple slots.',
    });
  }

  await application.save();

  appEvents.emit('application:interviewProposed', {
    candidateId: application.candidateId,
    jobTitle: application.jobId?.title,
    recruiterName: req.user.name,
  });

  res.status(200).json({
    success: true,
    message: 'Interview slots dispatched to candidate.',
    interviewSlots: application.interviewSlots,
  });
});

export const bookInterviewSlot = asyncHandler(async (req, res) => {
  const { slotIndex } = req.body;
  const application = await Application.findById(req.params.id).populate('jobId', 'title company');

  if (!application) {
    return res.status(404).json({ success: false, message: 'Application not found.' });
  }

  if (application.candidateId.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'Forbidden: You do not own this application.' });
  }

  const index = Number(slotIndex);
  if (index < 0 || index >= application.interviewSlots.length) {
    return res.status(400).json({ success: false, message: 'Invalid slot selection.' });
  }

  application.interviewSlots.forEach((s, idx) => {
    s.selected = idx === index;
  });

  const chosen = application.interviewSlots[index];
  application.selectedInterviewSlot = {
    date: chosen.date,
    startTime: chosen.startTime,
    endTime: chosen.endTime,
    location: chosen.location,
    timezone: chosen.timezone,
    bookedAt: new Date(),
  };

  application.stageHistory.push({
    stage: 'interview',
    changedBy: req.user._id,
    actorName: req.user.name,
    actorRole: 'candidate',
    changedAt: new Date(),
    note: `Confirmed interview slot: ${chosen.date} at ${chosen.startTime}`,
  });

  await application.save();

  res.status(200).json({
    success: true,
    message: 'Interview slot confirmed.',
    selectedSlot: application.selectedInterviewSlot,
  });
});

export const downloadInterviewIcs = asyncHandler(async (req, res) => {
  const application = await Application.findById(req.params.id)
    .populate('jobId', 'title company')
    .populate('candidateId', 'name email');

  if (!application || !application.selectedInterviewSlot) {
    return res.status(404).json({ success: false, message: 'No booked interview found for this application.' });
  }

  const slot = application.selectedInterviewSlot;
  const jobTitle = application.jobId?.title || 'Job Interview';
  const companyName = application.jobId?.company?.name || 'Hiring Team';

  const nowStr = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const dateStr = slot.date.replace(/-/g, '');
  const startTimeClean = (slot.startTime || '10:00').replace(':', '') + '00';
  const endTimeClean = (slot.endTime || '10:45').replace(':', '') + '00';

  const icsData = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Pathlit//Transparent Technical Hiring//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:REQUEST',
    'BEGIN:VEVENT',
    `UID:pathlit-${application._id}@pathlit.io`,
    `DTSTAMP:${nowStr}`,
    `DTSTART:${dateStr}T${startTimeClean}`,
    `DTEND:${dateStr}T${endTimeClean}`,
    `SUMMARY:Pathlit Interview: ${jobTitle} at ${companyName}`,
    `DESCRIPTION:Technical interview round for ${jobTitle} at ${companyName}.\\nCandidate: ${application.candidateId?.name}\\nPlatform: ${slot.location}`,
    `LOCATION:${slot.location}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="interview-${application._id}.ics"`);
  res.send(icsData);
});

export const addRecruiterNote = asyncHandler(async (req, res) => {
  const { note } = req.body;
  if (!note || !note.trim()) {
    return res.status(400).json({ success: false, message: 'Note text cannot be empty.' });
  }

  const application = await Application.findById(req.params.id).populate('jobId', 'recruiterId');
  if (!application) {
    return res.status(404).json({ success: false, message: 'Application record not found.' });
  }

  if (req.user.role !== 'admin' && application.jobId.recruiterId.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'Forbidden: You cannot evaluate this candidate.' });
  }

  application.recruiterNotes.push({
    author: req.user._id,
    authorName: req.user.name,
    note: note.trim(),
    createdAt: new Date(),
  });

  await application.save();

  res.status(201).json({
    success: true,
    message: 'Evaluation note appended to candidate record.',
    notes: application.recruiterNotes,
  });
});

export const submitPostApplyChallenge = asyncHandler(async (req, res) => {
  const { score = 0, maxScore = 100, percentage = 0, passed = false, timeTakenMinutes = 1, answers = [] } = req.body;

  const application = await Application.findById(req.params.id).populate('jobId', 'title role skills recruiterId');
  if (!application) {
    return res.status(404).json({ success: false, message: 'Application not found.' });
  }

  if (application.candidateId.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'Forbidden: You can only submit a test for your own application.' });
  }

  application.challengeSubmission = {
    completed: true,
    score: Number(score),
    maxScore: Number(maxScore),
    percentage: Number(percentage),
    passed: Boolean(passed),
    timeTakenMinutes: Number(timeTakenMinutes) || 1,
    completedAt: new Date(),
    answers: Array.isArray(answers) ? answers : [],
  };

  await application.save();

  if (passed) {
    const profile = await CandidateProfile.findOne({ userId: req.user._id });
    const topSkill = application.jobId?.skills?.[0] || application.jobId?.role;
    if (profile && topSkill) {
      const alreadyVerified = profile.verifiedSkills.some((s) => s.skill.toLowerCase() === topSkill.toLowerCase());
      if (!alreadyVerified) {
        profile.verifiedSkills.push({
          skill: topSkill,
          verifiedAt: new Date(),
          source: 'Job Skill Test',
          score: Number(percentage),
        });
        profile.calculateSignalScore();
        await profile.save();
      }
    }
  }

  if (application.jobId?.recruiterId) {
    appEvents.emit('notification:create', {
      userId: application.jobId.recruiterId,
      type: 'application',
      title: 'Role Skill Test Completed',
      message: `${req.user.name} completed the skill test for ${application.jobId.title} (${percentage}%).`,
      link: '/recruiter/applicants',
    });
  }

  res.status(200).json({
    success: true,
    message: 'Role skill test score saved to your application.',
    challengeSubmission: application.challengeSubmission,
  });
});
