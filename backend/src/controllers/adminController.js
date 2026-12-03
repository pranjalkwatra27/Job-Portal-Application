import fs from 'fs';
import path from 'path';
import { Application } from '../models/Application.js';
import { Job } from '../models/Job.js';
import { User } from '../models/User.js';
import { AuditLog } from '../models/AuditLog.js';
import { sendNotificationToUser } from '../events/appEvents.js';
import { COMPANY_DOCUMENT_UPLOAD_PATH } from '../utils/fileHandler.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getPlatformAnalytics = asyncHandler(async (req, res) => {
  const funnelStages = await Application.aggregate([
    {
      $group: {
        _id: '$stage',
        count: { $sum: 1 },
      },
    },
  ]);

  const funnelMap = {
    applied: 0,
    screening: 0,
    shortlisted: 0,
    interview: 0,
    offered: 0,
    hired: 0,
    rejected: 0,
  };
  funnelStages.forEach((item) => {
    if (item._id && funnelMap.hasOwnProperty(item._id)) {
      funnelMap[item._id] = item.count;
    }
  });

  const totalApps = await Application.countDocuments();
  const breachedApps = await Application.countDocuments({
    slaBreached: true,
  });
  const ghostingRate = totalApps > 0 ? Math.round((breachedApps / totalApps) * 100) : 0;

  const topSkillsAgg = await Job.aggregate([
    { $match: { status: 'active' } },
    { $unwind: '$skills' },
    {
      $group: {
        _id: { $toLower: '$skills' },
        count: { $sum: 1 },
      },
    },
    { $sort: { count: -1 } },
    { $limit: 8 },
  ]);

  const workModeDist = await Job.aggregate([
    {
      $group: {
        _id: '$workMode',
        count: { $sum: 1 },
      },
    },
  ]);

  const usersByRole = await User.aggregate([
    {
      $group: {
        _id: '$role',
        count: { $sum: 1 },
      },
    },
  ]);

  const companyResponseStats = await Application.aggregate([
    {
      $lookup: {
        from: 'jobs',
        localField: 'jobId',
        foreignField: '_id',
        as: 'job',
      },
    },
    { $unwind: '$job' },
    {
      $group: {
        _id: '$job.company.name',
        totalApplications: { $sum: 1 },
        breachedCount: {
          $sum: { $cond: [{ $eq: ['$slaBreached', true] }, 1, 0] },
        },
      },
    },
    { $limit: 10 },
  ]);

  const totalJobs = await Job.countDocuments();
  const activeJobs = await Job.countDocuments({ status: 'active' });
  const totalUsers = await User.countDocuments();
  const challengesCompleted = await Application.countDocuments({ 'challengeSubmission.completed': true });

  const summary = {
    totalUsers,
    totalJobs,
    activeJobs,
    totalApplications: totalApps,
    slaBreachedCount: breachedApps,
    challengesCompleted,
    ghostingRate: `${ghostingRate}%`,
    placementRate: totalApps > 0 ? `${Math.round(((funnelMap.hired + funnelMap.offered) / totalApps) * 100)}%` : '0%',
  };

  res.status(200).json({
    success: true,
    telemetry: summary,
    analytics: {
      summary,
      funnel: funnelMap,
      topSkills: topSkillsAgg.map((s) => ({ skill: s._id, count: s.count })),
      workModes: workModeDist.map((item) => ({ name: item._id, value: item.count })),
      userRoles: usersByRole.map((item) => ({ role: item._id, count: item.count })),
      companyStats: companyResponseStats.map((c) => ({
        company: c._id || 'Enterprise Co.',
        total: c.totalApplications,
        breached: c.breachedCount,
        responsiveness: c.totalApplications > 0 ? Math.round(((c.totalApplications - c.breachedCount) / c.totalApplications) * 100) : 100,
      })),
    },
  });
});

export const getAdminJobs = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const query = {};
  if (status && status !== 'all') {
    query.status = status;
  }

  const skip = (Math.max(1, parseInt(page, 10)) - 1) * parseInt(limit, 10);
  const total = await Job.countDocuments(query);
  const jobs = await Job.find(query)
    .populate('recruiterId', 'name email company')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit, 10));

  res.status(200).json({
    success: true,
    total,
    jobs,
  });
});

export const updateJobModerationStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['active', 'closed', 'draft', 'paused'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid status value.' });
  }

  const job = await Job.findByIdAndUpdate(req.params.id, { status }, { new: true });
  if (!job) {
    return res.status(404).json({ success: false, message: 'Job not found.' });
  }

  await AuditLog.create({
    adminId: req.user._id,
    adminEmail: req.user.email,
    action: 'job:moderation_status_change',
    targetType: 'job',
    targetId: job._id.toString(),
    details: { newStatus: status, title: job.title },
    ip: req.ip,
  });

  res.status(200).json({
    success: true,
    message: `Job moderation status set to '${status}'.`,
    job,
  });
});

export const getAdminUsers = asyncHandler(async (req, res) => {
  const { role } = req.query;
  const query = {};
  if (role && role !== 'all') {
    query.role = role;
  }

  const users = await User.find(query).select('-passwordHash').sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: users.length,
    users,
  });
});

export const getRecruiterVerifications = asyncHandler(async (req, res) => {
  const status = req.query.status || 'pending';
  if (!['pending', 'approved', 'rejected', 'all'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid verification status filter.' });
  }

  const query = { role: 'recruiter' };
  if (status !== 'all') query['recruiterVerification.status'] = status;

  const recruiters = await User.find(query)
    .select('name email company recruiterVerification createdAt')
    .sort({ 'recruiterVerification.submittedAt': -1, createdAt: -1 });

  res.status(200).json({ success: true, recruiters });
});

export const streamRecruiterCompanyDocument = asyncHandler(async (req, res) => {
  const recruiter = await User.findOne({
    _id: req.params.id,
    role: 'recruiter',
  }).select('recruiterVerification.documentFilename recruiterVerification.documentOriginalName');
  const filename = recruiter?.recruiterVerification?.documentFilename;
  if (!filename) {
    return res.status(404).json({ success: false, message: 'Company document not found.' });
  }

  const safeFilename = path.basename(filename);
  const documentPath = path.join(COMPANY_DOCUMENT_UPLOAD_PATH, safeFilename);
  if (!fs.existsSync(documentPath)) {
    return res.status(404).json({ success: false, message: 'Company document is no longer available.' });
  }

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'inline; filename="company-verification.pdf"');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  fs.createReadStream(documentPath).pipe(res);
});

export const reviewRecruiterVerification = asyncHandler(async (req, res) => {
  const { status, reason = '' } = req.body;
  if (!['approved', 'rejected'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Choose approved or rejected.' });
  }
  if (status === 'rejected' && !reason.trim()) {
    return res.status(400).json({ success: false, message: 'Provide a reason so the recruiter can correct the request.' });
  }

  const recruiter = await User.findOne({ _id: req.params.id, role: 'recruiter' });
  if (!recruiter) {
    return res.status(404).json({ success: false, message: 'Recruiter account not found.' });
  }
  if (!recruiter.recruiterVerification?.documentFilename) {
    return res.status(400).json({ success: false, message: 'This recruiter has not submitted a company document.' });
  }

  recruiter.recruiterVerification.status = status;
  recruiter.recruiterVerification.rejectionReason = status === 'rejected' ? reason.trim() : '';
  recruiter.recruiterVerification.reviewedAt = new Date();
  recruiter.recruiterVerification.reviewedBy = req.user._id;
  await recruiter.save();

  await AuditLog.create({
    adminId: req.user._id,
    adminEmail: req.user.email,
    action: `recruiter:verification_${status}`,
    targetType: 'user',
    targetId: recruiter._id.toString(),
    details: { company: recruiter.company?.name, status },
    ip: req.ip,
  });

  await sendNotificationToUser({
    recipientId: recruiter._id,
    title: status === 'approved' ? 'Recruiter account approved' : 'Company document needs an update',
    message: status === 'approved'
      ? 'Your company details have been verified. You can now use recruiter tools.'
      : `Your company document was not approved. ${reason.trim()}`,
    type: 'recruiter_verification',
    link: '/recruiter/verification',
  });

  res.status(200).json({
    success: true,
    message: `Recruiter verification ${status}.`,
    recruiter: {
      id: recruiter._id,
      recruiterVerification: {
        status: recruiter.recruiterVerification.status,
        submittedAt: recruiter.recruiterVerification.submittedAt,
        reviewedAt: recruiter.recruiterVerification.reviewedAt,
        rejectionReason: recruiter.recruiterVerification.rejectionReason,
      },
    },
  });
});

export const toggleUserStatus = asyncHandler(async (req, res) => {
  const { isActive, role } = req.body;
  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found.' });
  }
  if (role === 'recruiter' && user.role !== 'recruiter') {
    return res.status(400).json({ success: false, message: 'New recruiters must submit company documents for verification.' });
  }
  if (isActive !== undefined) user.isActive = isActive;
  if (role && ['candidate', 'admin'].includes(role)) user.role = role;
  await user.save();

  await AuditLog.create({
    adminId: req.user._id,
    adminEmail: req.user.email,
    action: 'user:access_update',
    targetType: 'user',
    targetId: user._id.toString(),
    details: { isActive: user.isActive, role: user.role, email: user.email },
    ip: req.ip,
  });

  res.status(200).json({
    success: true,
    message: 'User status updated successfully.',
    user,
  });
});

export const getAuditLogs = asyncHandler(async (req, res) => {
  const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(100);
  res.status(200).json({
    success: true,
    auditLogs: logs,
    logs,
  });
});

export const exportUsersCsv = asyncHandler(async (req, res) => {
  const users = await User.find().select('name email username role company createdAt isActive').sort({ createdAt: -1 });

  const headers = ['ID', 'Name', 'Email', 'Username', 'Role', 'Company', 'Active', 'Registered At'];
  const rows = users.map((u) => [
    `"${u._id}"`,
    `"${u.name.replace(/"/g, '""')}"`,
    `"${u.email}"`,
    `"${u.username || ''}"`,
    `"${u.role}"`,
    `"${u.company?.name || ''}"`,
    `"${u.isActive ? 'Yes' : 'No'}"`,
    `"${new Date(u.createdAt).toISOString()}"`,
  ]);

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');

  await AuditLog.create({
    adminId: req.user._id,
    adminEmail: req.user.email,
    action: 'export:users_csv',
    targetType: 'system',
    ip: req.ip,
  });

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="pathlit-users.csv"');
  res.send(csvContent);
});

export const exportJobsCsv = asyncHandler(async (req, res) => {
  const jobs = await Job.find().populate('recruiterId', 'name email').sort({ createdAt: -1 });

  const headers = ['ID', 'Title', 'Role', 'Company', 'Location', 'WorkMode', 'MinCTC', 'MaxCTC', 'Status', 'SLA Days', 'Created At'];
  const rows = jobs.map((j) => [
    `"${j._id}"`,
    `"${j.title.replace(/"/g, '""')}"`,
    `"${j.role.replace(/"/g, '""')}"`,
    `"${j.company?.name || ''}"`,
    `"${j.location}"`,
    `"${j.workMode}"`,
    `"${j.ctcRange?.min || 0}"`,
    `"${j.ctcRange?.max || 0}"`,
    `"${j.status}"`,
    `"${j.slaDays || 7}"`,
    `"${new Date(j.createdAt).toISOString()}"`,
  ]);

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');

  await AuditLog.create({
    adminId: req.user._id,
    adminEmail: req.user.email,
    action: 'export:jobs_csv',
    targetType: 'system',
    ip: req.ip,
  });

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="pathlit-jobs.csv"');
  res.send(csvContent);
});
