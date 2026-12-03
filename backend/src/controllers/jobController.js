import { Job } from '../models/Job.js';
import { Application } from '../models/Application.js';
import { CandidateProfile } from '../models/CandidateProfile.js';
import { appEvents } from '../events/appEvents.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { cacheAside, invalidateCachePattern } from '../utils/cache.js';

const calculateMarketFairness = async (role, minExp, offeredMax) => {
  try {
    const similarJobs = await Job.find({
      role: new RegExp(role, 'i'),
      status: 'active',
    }).select('ctcRange');

    if (!similarJobs || similarJobs.length < 2) {
      return {
        median: offeredMax,
        status: 'fair',
        percentile: 50,
      };
    }

    const maxCtcs = similarJobs.map((j) => j.ctcRange?.max || 10).sort((a, b) => a - b);
    const mid = Math.floor(maxCtcs.length / 2);
    const median = maxCtcs.length % 2 !== 0 ? maxCtcs[mid] : (maxCtcs[mid - 1] + maxCtcs[mid]) / 2;

    let status = 'fair';
    if (offeredMax >= median * 1.15) status = 'above_market';
    else if (offeredMax <= median * 0.85) status = 'below_market';

    const rank = maxCtcs.filter((val) => val <= offeredMax).length;
    const percentile = Math.round((rank / maxCtcs.length) * 100);

    return { median, status, percentile };
  } catch (e) {
    return { median: offeredMax, status: 'fair', percentile: 50 };
  }
};

export const getJobs = asyncHandler(async (req, res) => {
  const {
    q,
    role,
    location,
    workMode,
    minExp,
    maxExp,
    ctcMin,
    ctcMax,
    skills,
    hasChallenge,
    status = 'active',
    page = 1,
    limit = 10,
    sort = 'newest',
    recruiterId,
  } = req.query;

  const query = {};

  if (recruiterId) {
    query.recruiterId = recruiterId;
  } else if (status !== 'all') {
    query.status = status;
  }

  if (q && q.trim()) {
    const regex = new RegExp(q.trim(), 'i');
    query.$or = [
      { title: regex },
      { role: regex },
      { 'company.name': regex },
      { description: regex },
      { skills: { $in: [regex] } },
    ];
  }

  if (role && role.trim()) {
    query.role = new RegExp(role.trim(), 'i');
  }

  if (location && location.trim()) {
    query.location = new RegExp(location.trim(), 'i');
  }

  if (workMode && workMode !== 'All') {
    query.workMode = workMode;
  }

  if (hasChallenge === 'true') {
    query['challenge.enabled'] = true;
  }

  if (minExp !== undefined && minExp !== '') {
    query.minExp = { $lte: Number(minExp) };
  }
  if (maxExp !== undefined && maxExp !== '') {
    query.maxExp = { $gte: Number(maxExp) };
  }

  if (ctcMin !== undefined && ctcMin !== '') {
    query['ctcRange.max'] = { ...(query['ctcRange.max'] || {}), $gte: Number(ctcMin) };
  }
  if (ctcMax !== undefined && ctcMax !== '') {
    query['ctcRange.min'] = { ...(query['ctcRange.min'] || {}), $lte: Number(ctcMax) };
  }

  if (skills) {
    const skillsArray = typeof skills === 'string' ? skills.split(',').map((s) => s.trim()) : skills;
    if (skillsArray.length > 0) {
      query.skills = { $in: skillsArray.map((s) => new RegExp(`^${s}$`, 'i')) };
    }
  }

  let sortOption = { createdAt: -1 };
  if (sort === 'salary_high') {
    sortOption = { 'ctcRange.max': -1 };
  } else if (sort === 'salary_low') {
    sortOption = { 'ctcRange.min': 1 };
  } else if (sort === 'experience_low') {
    sortOption = { minExp: 1 };
  }

  const pageNum = Math.max(1, parseInt(page, 10));
  const pageSize = Math.max(1, parseInt(limit, 10));
  const skip = (pageNum - 1) * pageSize;

  const cacheKey = `jobs:list:${JSON.stringify(req.query)}`;
  const { data, cacheStatus } = await cacheAside(cacheKey, 60, async () => {
    const totalJobs = await Job.countDocuments(query);
    const jobs = await Job.find(query)
      .populate('recruiterId', 'name email company')
      .sort(sortOption)
      .skip(skip)
      .limit(pageSize);

    return {
      success: true,
      count: jobs.length,
      total: totalJobs,
      totalPages: Math.ceil(totalJobs / pageSize),
      currentPage: pageNum,
      jobs,
    };
  });

  res.setHeader('X-Cache', cacheStatus);
  res.setHeader('X-Cache-Strategy', 'cache-aside');
  res.status(200).json(data);
});

export const getJobById = asyncHandler(async (req, res) => {
  const cacheKey = `jobs:detail:${req.params.id}`;
  const { data, cacheStatus } = await cacheAside(cacheKey, 120, async () => {
    const job = await Job.findById(req.params.id).populate('recruiterId', 'name email company');
    if (!job) return null;

    const applicantsCount = await Application.countDocuments({ jobId: job._id });
    return {
      success: true,
      job: {
        ...job.toObject(),
        applicantsCount,
      },
    };
  });

  if (!data) {
    return res.status(404).json({ success: false, message: 'Job posting not found.' });
  }

  res.setHeader('X-Cache', cacheStatus);
  res.setHeader('X-Cache-Strategy', 'cache-aside');
  res.status(200).json(data);
});

export const getJobMatch = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) {
    return res.status(404).json({ success: false, message: 'Job not found.' });
  }

  const profile = await CandidateProfile.findOne({ userId: req.user._id });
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

  res.status(200).json({
    success: true,
    match: {
      score: matchScore,
      matchingSkills,
      missingSkills,
      experienceFit: expFit,
      candidateYears: candExp,
      requiredMinExp: job.minExp,
      salaryFit: profile?.expectedCtc && profile.expectedCtc <= job.ctcRange.max ? 'Within Budget' : 'Competitive',
      summary: `You match ${matchingSkills.length} of ${job.skills.length} core competencies.`,
      hasChallenge: Boolean(job.challenge?.enabled),
      challengeDetails: job.challenge?.enabled
        ? {
            title: job.challenge.title,
            timeLimitMinutes: job.challenge.timeLimitMinutes,
            questionCount: job.challenge.questions?.length || 0,
          }
        : null,
    },
  });
});

export const createJob = asyncHandler(async (req, res) => {
  const {
    title,
    role,
    department,
    description,
    requirements,
    responsibilities,
    skills,
    location,
    workMode,
    minExp,
    maxExp,
    ctcRange,
    deadline,
    company,
    challenge,
    slaDays,
  } = req.body;

  const minSalary = Number(ctcRange?.min);
  const maxSalary = Number(ctcRange?.max);

  if (isNaN(minSalary) || isNaN(maxSalary) || minSalary <= 0 || maxSalary <= 0) {
    return res.status(400).json({
      success: false,
      message: 'Pathlit Salary Transparency: A valid salary range (min and max) is strictly mandatory on all jobs.',
    });
  }

  const marketFairness = await calculateMarketFairness(role || title, Number(minExp) || 0, maxSalary);

  const companyData = {
    name: company?.name || req.user.company?.name || 'Hiring Company',
    website: company?.website || req.user.company?.website || '',
    logoUrl: company?.logoUrl || req.user.company?.logoUrl || '',
    location: company?.location || req.user.company?.location || location,
    responsivenessScore: req.user.company?.responsivenessScore || 98,
    isLightsOn: req.user.company?.isLightsOn !== false,
  };

  const newJob = await Job.create({
    recruiterId: req.user._id,
    company: companyData,
    title: title.trim(),
    role: (role || title).trim(),
    department: department || 'Engineering',
    description: description.trim(),
    requirements: Array.isArray(requirements) ? requirements : requirements ? requirements.split('\n').filter(Boolean) : [],
    responsibilities: Array.isArray(responsibilities) ? responsibilities : responsibilities ? responsibilities.split('\n').filter(Boolean) : [],
    skills: Array.isArray(skills) ? skills : skills ? skills.split(',').map((s) => s.trim()).filter(Boolean) : [],
    location: location.trim(),
    workMode: workMode || 'Hybrid',
    minExp: Number(minExp) || 0,
    maxExp: Number(maxExp) || 5,
    ctcRange: {
      min: minSalary,
      max: maxSalary,
      currency: ctcRange?.currency || 'INR',
      isPublic: true,
    },
    marketFairness,
    slaDays: Number(slaDays) || 7,
    challenge: challenge || { enabled: false },
    status: 'active',
    deadline: deadline ? new Date(deadline) : undefined,
  });

  await invalidateCachePattern('jobs:');

  res.status(201).json({
    success: true,
    message: 'Job posting published with transparent salary and SLA guarantee.',
    job: newJob,
  });
});

export const updateJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) {
    return res.status(404).json({ success: false, message: 'Job posting not found.' });
  }

  if (req.user.role !== 'admin' && job.recruiterId.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: 'Forbidden: You can only edit jobs that you posted.',
    });
  }

  if (req.body.skills && typeof req.body.skills === 'string') {
    req.body.skills = req.body.skills.split(',').map((s) => s.trim()).filter(Boolean);
  }
  if (req.body.requirements && typeof req.body.requirements === 'string') {
    req.body.requirements = req.body.requirements.split('\n').filter(Boolean);
  }
  if (req.body.responsibilities && typeof req.body.responsibilities === 'string') {
    req.body.responsibilities = req.body.responsibilities.split('\n').filter(Boolean);
  }

  if (req.body.ctcRange) {
    req.body.ctcRange.min = Number(req.body.ctcRange.min);
    req.body.ctcRange.max = Number(req.body.ctcRange.max);
    req.body.marketFairness = await calculateMarketFairness(
      req.body.role || job.role,
      req.body.minExp || job.minExp,
      req.body.ctcRange.max
    );
  }

  const updatedJob = await Job.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  await invalidateCachePattern('jobs:');

  res.status(200).json({
    success: true,
    message: 'Job updated successfully.',
    job: updatedJob,
  });
});

export const closeJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) {
    return res.status(404).json({ success: false, message: 'Job posting not found.' });
  }

  if (req.user.role !== 'admin' && job.recruiterId.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: 'Forbidden: You can only close jobs that you posted.',
    });
  }

  job.status = 'closed';
  await job.save();
  await invalidateCachePattern('jobs:');

  res.status(200).json({
    success: true,
    message: 'Job closed.',
    job,
  });
});

export const deleteJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) {
    return res.status(404).json({ success: false, message: 'Job not found.' });
  }

  if (req.user.role !== 'admin' && job.recruiterId.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'Forbidden: You can only delete jobs that you posted.' });
  }

  await Application.deleteMany({ jobId: job._id });
  await Job.findByIdAndDelete(job._id);
  await invalidateCachePattern('jobs:');

  res.status(200).json({
    success: true,
    message: 'Job and associated applications removed.',
  });
});

export const getJobApplicants = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) {
    return res.status(404).json({ success: false, message: 'Job not found.' });
  }

  if (req.user.role !== 'admin' && job.recruiterId.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: 'Forbidden: You can only view applicants for jobs you own.',
    });
  }

  const { blindMode = 'false' } = req.query;
  const isBlindMode = blindMode === 'true';

  const applications = await Application.find({ jobId: job._id })
    .populate('candidateId', 'name email username createdAt avatarUrl')
    .sort({ createdAt: -1 });

  const candidateIds = applications.map((app) => app.candidateId?._id).filter(Boolean);
  const profiles = await CandidateProfile.find({ userId: { $in: candidateIds } });
  const profileMap = {};
  profiles.forEach((p) => {
    profileMap[p.userId.toString()] = p;
  });

  const now = new Date();
  const enrichedApplicants = applications.map((app, index) => {
    const appObj = app.toObject();
    const profile = app.candidateId ? profileMap[app.candidateId._id.toString()] : null;

    if (app.slaDeadline) {
      const diffMs = new Date(app.slaDeadline) - now;
      appObj.slaRemainingHours = Math.max(0, Math.round(diffMs / (1000 * 60 * 60)));
      appObj.slaBreached = diffMs < 0 && !['offered', 'hired', 'rejected'].includes(app.stage);
    }

    if (isBlindMode && ['applied', 'screening'].includes(app.stage)) {
      appObj.blindMasked = true;
      appObj.candidateId = {
        _id: app.candidateId?._id,
        name: `Candidate #${index + 1} (Anonymous)`,
        email: 'masked-for-blind-review@pathlit.demo',
        username: `candidate-${index + 1}`,
      };
      if (profile) {
        profile.phone = 'Masked';
        profile.portfolioLinks = { github: '', linkedin: '', portfolio: '' };
        if (profile.education) {
          profile.education = profile.education.map((e) => ({
            ...e.toObject(),
            institution: 'Verified University / Institute (Masked)',
          }));
        }
      }
    }

    return {
      ...appObj,
      candidateProfile: profile || null,
    };
  });

  res.status(200).json({
    success: true,
    count: enrichedApplicants.length,
    job: {
      id: job._id,
      title: job.title,
      role: job.role,
      status: job.status,
      challenge: job.challenge,
      slaDays: job.slaDays,
    },
    applicants: enrichedApplicants,
  });
});
