import React, { useState, useEffect } from 'react';
import { apiClient } from '../../api/client';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { StatusBadge } from '../../components/common/Badge';
import {
  Shield,
  BarChart3,
  Briefcase,
  Users,
  CheckCircle,
  XCircle,
  Filter,
  Search,
  TrendingUp,
  Award,
  Sparkles,
  ShieldCheck,
  Building2,
  Download,
  AlertTriangle,
  Clock,
  Activity,
  History,
  FileText,
} from 'lucide-react';

export const AdminDashboard = ({ initialTab = 'analytics' }) => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState(initialTab);

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  const [analytics, setAnalytics] = useState(null);
  const [telemetry, setTelemetry] = useState(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(true);

  const [auditLogs, setAuditLogs] = useState([]);
  const [loadingAuditLogs, setLoadingAuditLogs] = useState(false);

  const [adminJobs, setAdminJobs] = useState([]);
  const [loadingJobs, setLoadingJobs] = useState(false);
  const [jobStatusFilter, setJobStatusFilter] = useState('all');

  const [adminUsers, setAdminUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [userRoleFilter, setUserRoleFilter] = useState('all');

  const [downloadingExport, setDownloadingExport] = useState(null);
  const [recruiterVerifications, setRecruiterVerifications] = useState([]);
  const [loadingVerifications, setLoadingVerifications] = useState(false);
  const [rejectionReasons, setRejectionReasons] = useState({});

  useEffect(() => {
    if (activeTab === 'analytics' || activeTab === 'telemetry') {
      fetchAnalyticsAndTelemetry();
    } else if (activeTab === 'audit') {
      fetchAuditLogs();
    } else if (activeTab === 'jobs') {
      fetchAdminJobs();
    } else if (activeTab === 'users') {
      fetchAdminUsers();
    } else if (activeTab === 'verifications') {
      fetchRecruiterVerifications();
    }
  }, [activeTab]);

  const fetchAnalyticsAndTelemetry = async () => {
    setLoadingAnalytics(true);
    try {
      const [anData, telData] = await Promise.all([
        apiClient('/admin/analytics').catch(() => ({ analytics: null })),
        apiClient('/admin/telemetry').catch(() => ({ telemetry: null })),
      ]);

      if (anData?.success) setAnalytics(anData.analytics);
      if (telData?.success) setTelemetry(telData.telemetry);
    } catch (err) {
      console.error('Failed to load admin analytics:', err);
    } finally {
      setLoadingAnalytics(false);
    }
  };

  const fetchAuditLogs = async () => {
    setLoadingAuditLogs(true);
    try {
      const data = await apiClient('/admin/audit-logs');
      if (data.success) {
        setAuditLogs(data.auditLogs || []);
      }
    } catch (err) {
      console.error('Failed to load audit logs:', err);
    } finally {
      setLoadingAuditLogs(false);
    }
  };

  const fetchAdminJobs = async (status = jobStatusFilter) => {
    setLoadingJobs(true);
    try {
      const data = await apiClient(`/admin/jobs?status=${status}`);
      if (data.success) {
        setAdminJobs(data.jobs || []);
      }
    } catch (err) {
      console.error('Failed to load admin jobs:', err);
    } finally {
      setLoadingJobs(false);
    }
  };

  const fetchAdminUsers = async (role = userRoleFilter) => {
    setLoadingUsers(true);
    try {
      const data = await apiClient(`/admin/users?role=${role}`);
      if (data.success) {
        setAdminUsers(data.users || []);
      }
    } catch (err) {
      console.error('Failed to load users:', err);
    } finally {
      setLoadingUsers(false);
    }
  };

  const fetchRecruiterVerifications = async () => {
    setLoadingVerifications(true);
    try {
      const data = await apiClient('/admin/recruiter-verifications?status=pending');
      if (data.success) setRecruiterVerifications(data.recruiters || []);
    } catch (err) {
      console.error('Failed to load recruiter verification requests:', err);
    } finally {
      setLoadingVerifications(false);
    }
  };

  const handleReviewRecruiter = async (recruiterId, status) => {
    const reason = rejectionReasons[recruiterId] || '';
    if (status === 'rejected' && !reason.trim()) {
      alert('Add a short reason before rejecting this request.');
      return;
    }

    try {
      const res = await apiClient(`/admin/recruiter-verifications/${recruiterId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status, reason }),
      });
      if (res.success) {
        setRecruiterVerifications((prev) => prev.filter((recruiter) => recruiter._id !== recruiterId));
      }
    } catch (err) {
      alert(`Could not update recruiter verification: ${err.message}`);
    }
  };

  const handleViewCompanyDocument = async (recruiterId) => {
    try {
      await api.downloadAuthenticatedBlob(
        `/admin/recruiter-verifications/${recruiterId}/document`,
        'company-registration.pdf'
      );
    } catch (err) {
      alert(`Could not open company document: ${err.message}`);
    }
  };

  const handleUpdateJobStatus = async (jobId, newStatus) => {
    try {
      const res = await apiClient(`/admin/jobs/${jobId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.success) {
        setAdminJobs((prev) =>
          prev.map((j) => (j._id === jobId ? { ...j, status: newStatus } : j))
        );
      }
    } catch (err) {
      alert(`Moderation action failed: ${err.message}`);
    }
  };

  const handleToggleUserStatus = async (userId, currentActive) => {
    try {
      const res = await apiClient(`/admin/users/${userId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: !currentActive }),
      });
      if (res.success) {
        setAdminUsers((prev) =>
          prev.map((u) => (u._id === userId ? { ...u, isActive: !currentActive } : u))
        );
      }
    } catch (err) {
      alert(`User status change failed: ${err.message}`);
    }
  };

  const handleExportCsv = async (type) => {
    setDownloadingExport(type);
    try {
      const endpoint = type === 'users' ? '/admin/export/users.csv' : '/admin/export/jobs.csv';
      const filename = `pathlit-${type}-${new Date().toISOString().split('T')[0]}.csv`;
      await api.downloadAuthenticatedBlob(endpoint, filename);
    } catch (err) {
      alert(`Export failed: ${err.message}`);
    } finally {
      setDownloadingExport(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      <div className="bg-slate-900/90 border border-slate-800 p-6 sm:p-8 rounded-3xl shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-6 backdrop-blur-sm">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 mb-2">
            <Shield className="w-3.5 h-3.5" />
            <span>Pathlit Admin</span>
          </div>
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            Admin Dashboard
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-400">
            Review hiring activity, manage jobs and users, and download reports.
          </p>
        </div>

        
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-800 p-1.5 rounded-2xl border border-slate-700 self-start sm:self-auto">
          <button
            onClick={() => setActiveTab('analytics')}
            className={`px-3.5 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 ${
              activeTab === 'analytics'
                ? 'bg-[#FFB020] text-slate-950 shadow-md'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Activity className="h-3.5 w-3.5" />
            <span>Overview</span>
          </button>

          <button
            onClick={() => setActiveTab('audit')}
            className={`px-3.5 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 ${
              activeTab === 'audit'
                ? 'bg-[#FFB020] text-slate-950 shadow-md'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <History className="h-3.5 w-3.5" />
            <span>Activity Log</span>
          </button>

          <button
            onClick={() => setActiveTab('jobs')}
            className={`px-3.5 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 ${
              activeTab === 'jobs'
                ? 'bg-[#FFB020] text-slate-950 shadow-md'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Briefcase className="h-3.5 w-3.5" />
            <span>Jobs</span>
          </button>

          <button
            onClick={() => setActiveTab('users')}
            className={`px-3.5 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 ${
              activeTab === 'users'
                ? 'bg-[#FFB020] text-slate-950 shadow-md'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            <span>Users</span>
          </button>
          <button
            onClick={() => setActiveTab('verifications')}
            className={`px-3.5 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 ${
              activeTab === 'verifications'
                ? 'bg-[#FFB020] text-slate-950 shadow-md'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Recruiter Approvals</span>
          </button>
        </div>
      </div>

      
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-lg flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-slate-300">
          <Download className="w-4 h-4 text-[#FFB020]" />
          <span>Download reports:</span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => handleExportCsv('users')}
            disabled={downloadingExport === 'users'}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition-all flex items-center gap-1.5 disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5 text-indigo-400" />
            <span>{downloadingExport === 'users' ? 'Exporting...' : 'Export Users.csv'}</span>
          </button>

          <button
            onClick={() => handleExportCsv('jobs')}
            disabled={downloadingExport === 'jobs'}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition-all flex items-center gap-1.5 disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5 text-[#14B8A6]" />
            <span>{downloadingExport === 'jobs' ? 'Exporting...' : 'Export Jobs.csv'}</span>
          </button>
        </div>
      </div>

      
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          {loadingAnalytics ? (
            <div className="p-12 text-center text-xs text-slate-400">            Loading platform overview...</div>
          ) : analytics ? (
            <>
              
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-lg">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Users
                  </span>
                  <p className="font-heading text-2xl font-extrabold text-white mt-2">
                    {analytics.summary.totalUsers}
                  </p>
                </div>

                <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-lg">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Open Jobs
                  </span>
                  <p className="font-heading text-2xl font-extrabold text-emerald-400 mt-2">
                    {analytics.summary.activeJobs}
                  </p>
                </div>

                <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-lg">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Late Response Rate
                  </span>
                  <p className="font-heading text-2xl font-extrabold text-[#14B8A6] mt-2">
                    {telemetry?.ghostingRate || '0.0%'}
                  </p>
                  <span className="text-[10px] text-slate-500 mt-0.5 block">Applications past the response deadline</span>
                </div>

                <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-lg">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Late Responses
                  </span>
                  <p className="font-heading text-2xl font-extrabold text-rose-400 mt-2">
                    {telemetry?.slaBreachedCount || 0}
                  </p>
                  <span className="text-[10px] text-slate-500 mt-0.5 block">Automated alerts</span>
                </div>

                <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-lg col-span-2 lg:col-span-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Offers & Hires
                  </span>
                  <p className="font-heading text-2xl font-extrabold text-[#FFB020] mt-2">
                    {analytics.summary.placementRate}
                  </p>
                  <span className="text-[10px] text-slate-500 mt-0.5 block">Offer conversion</span>
                </div>
              </div>

              
              <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-lg space-y-6">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <h3 className="font-heading text-base font-bold text-white flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#FFB020]" />
                    <span>Applications by stage</span>
                  </h3>
                  <span className="text-xs text-slate-400">
                    Total: <strong className="text-white">{analytics.summary.totalApplications}</strong> candidacies
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {[
                    { key: 'applied', label: '1. Applied', color: 'bg-slate-800/80 text-white border-slate-700' },
                    { key: 'shortlisted', label: '2. Challenge Screened', color: 'bg-[#FFB020]/15 text-[#FFB020] border-[#FFB020]/30' },
                    { key: 'interview', label: '3. Technical Interview', color: 'bg-[#14B8A6]/15 text-[#14B8A6] border-[#14B8A6]/30' },
                    { key: 'offered', label: '4. Offer Extended', color: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' },
                    { key: 'rejected', label: 'Rejected', color: 'bg-rose-500/15 text-rose-400 border-rose-500/30' },
                  ].map((stg) => {
                    const count = analytics.funnel[stg.key] || 0;
                    return (
                      <div key={stg.key} className={`p-4 rounded-2xl border ${stg.color}`}>
                        <span className="text-[11px] font-bold block">{stg.label}</span>
                        <p className="font-heading text-2xl font-extrabold mt-1">{count}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              
              {telemetry?.companyResponsiveness && (
                <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-lg space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                    <h4 className="font-heading text-sm font-bold text-white flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-[#14B8A6]" />
                      <span>Company response rates</span>
                    </h4>
                    <span className="text-xs text-slate-400">Responses made before the deadline</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {telemetry.companyResponsiveness.map((comp, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700/60 flex items-center justify-between"
                      >
                        <div>
                          <div className="text-xs font-bold text-white">{comp.name}</div>
                          <div className="text-[10px] text-slate-400 mt-0.5">
                            {comp.isLightsOn ? 'Good response record' : 'Needs improvement'}
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="font-heading font-extrabold text-sm text-[#FFB020]">
                            {comp.responsivenessScore}%
                          </span>
                          <span className="block text-[10px] text-slate-500">Score</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : null}
        </div>
      )}

      
      {activeTab === 'audit' && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-lg space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="font-heading text-base font-bold text-white flex items-center gap-2">
              <History className="w-4 h-4 text-[#FFB020]" />
              <span>Recent Admin Activity</span>
            </h3>
            <span className="text-xs text-slate-400">
              Recent changes made by platform administrators
            </span>
          </div>

          {loadingAuditLogs ? (
            <div className="p-8 text-center text-xs text-slate-400">Loading audit trail...</div>
          ) : auditLogs.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">No audit log entries recorded yet.</div>
          ) : (
            <div className="space-y-2">
              {auditLogs.map((log) => (
                <div
                  key={log._id}
                  className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                      {log.action}
                    </span>
                    <span className="text-white font-medium">{log.details || log.targetType}</span>
                  </div>
                  <div className="flex items-center gap-3 text-slate-400 text-[11px]">
                    <span>By: <strong className="text-slate-300">{log.performedBy?.name || 'System'}</strong></span>
                    <span>&bull;</span>
                    <span>{new Date(log.createdAt).toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'verifications' && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-lg space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div>
              <h3 className="font-heading text-base font-bold text-white">Recruiter verification requests</h3>
              <p className="text-xs text-slate-400 mt-1">Review the company registration PDF before enabling hiring access.</p>
            </div>
            <span className="text-xs text-slate-400">{recruiterVerifications.length} waiting</span>
          </div>

          {loadingVerifications ? (
            <div className="p-8 text-center text-xs text-slate-400">Loading verification requests...</div>
          ) : recruiterVerifications.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">No recruiter requests are waiting for review.</div>
          ) : (
            <div className="space-y-4">
              {recruiterVerifications.map((recruiter) => (
                <div key={recruiter._id} className="rounded-2xl border border-slate-700 bg-slate-800/50 p-4 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                    <div>
                      <h4 className="font-bold text-white">{recruiter.name} · {recruiter.company?.name}</h4>
                      <p className="text-xs text-slate-400 mt-1">{recruiter.email}</p>
                      {recruiter.company?.website && (
                        <p className="text-xs text-slate-400 mt-1">{recruiter.company.website}</p>
                      )}
                      <p className="text-[11px] text-slate-500 mt-1">
                        Submitted {recruiter.recruiterVerification?.submittedAt
                          ? new Date(recruiter.recruiterVerification.submittedAt).toLocaleString()
                          : 'date unavailable'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleViewCompanyDocument(recruiter._id)}
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-600 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
                    >
                      <FileText className="w-4 h-4 text-indigo-300" />
                      View company PDF
                    </button>
                  </div>
                  <textarea
                    value={rejectionReasons[recruiter._id] || ''}
                    onChange={(event) => setRejectionReasons((prev) => ({
                      ...prev,
                      [recruiter._id]: event.target.value,
                    }))}
                    maxLength={500}
                    rows={2}
                    placeholder="If rejecting, explain what needs to be corrected."
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white placeholder:text-slate-500"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => handleReviewRecruiter(recruiter._id, 'rejected')}
                      className="px-3 py-2 rounded-xl bg-rose-500/15 text-rose-300 text-xs font-bold hover:bg-rose-500/25"
                    >
                      Reject
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReviewRecruiter(recruiter._id, 'approved')}
                      className="px-3 py-2 rounded-xl bg-emerald-500/15 text-emerald-300 text-xs font-bold hover:bg-emerald-500/25"
                    >
                      Approve recruiter
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      
      {activeTab === 'jobs' && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-lg space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
            <h3 className="font-heading text-base font-bold text-white">
              All Jobs ({adminJobs.length})
            </h3>
            <div className="flex items-center gap-2">
              <select
                value={jobStatusFilter}
                onChange={(e) => {
                  setJobStatusFilter(e.target.value);
                  fetchAdminJobs(e.target.value);
                }}
                className="px-3 py-1.5 text-xs rounded-xl border border-slate-700 bg-slate-800 text-white"
              >
                <option value="all">All Postings</option>
                <option value="active">Active</option>
                <option value="closed">Closed</option>
              </select>
            </div>
          </div>

          <div className="space-y-3">
            {adminJobs.map((job) => (
              <div
                key={job._id}
                className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white text-sm">{job.title}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      job.status === 'active'
                        ? 'bg-emerald-500/15 text-emerald-400'
                        : 'bg-slate-800 text-slate-400'
                    }`}>
                      {job.status}
                    </span>
                    {job.challenge?.enabled && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#FFB020]/15 text-[#FFB020]">
                        ⚡ Micro-Challenge
                      </span>
                    )}
                  </div>
                  <div className="text-slate-400 mt-1">
                    {job.company?.name || 'Company'} &bull; ₹{job.ctcRange?.min}-{job.ctcRange?.max} LPA &bull; SLA: {job.slaDays || 7}d
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleUpdateJobStatus(job._id, job.status === 'active' ? 'closed' : 'active')}
                    className={`px-3 py-1.5 rounded-xl font-bold text-xs ${
                      job.status === 'active'
                        ? 'bg-rose-500/15 text-rose-400 hover:bg-rose-500/25'
                        : 'bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25'
                    }`}
                  >
                    {job.status === 'active' ? 'Deactivate' : 'Approve & Activate'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      
      {activeTab === 'users' && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-lg space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
            <h3 className="font-heading text-base font-bold text-white">
              All Users ({adminUsers.length})
            </h3>
            <select
              value={userRoleFilter}
              onChange={(e) => {
                setUserRoleFilter(e.target.value);
                fetchAdminUsers(e.target.value);
              }}
              className="px-3 py-1.5 text-xs rounded-xl border border-slate-700 bg-slate-800 text-white"
            >
              <option value="all">All Roles</option>
              <option value="candidate">Candidates</option>
              <option value="recruiter">Recruiters</option>
              <option value="admin">Administrators</option>
            </select>
          </div>

          <div className="space-y-2">
            {adminUsers.map((u) => (
              <div
                key={u._id}
                className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white">{u.name}</span>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                      {u.role}
                    </span>
                    {u.company?.name && (
                      <span className="text-slate-400 text-[11px]">({u.company.name})</span>
                    )}
                  </div>
                  <div className="text-slate-400 font-mono text-[11px] mt-0.5">{u.email}</div>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                    u.isActive !== false ? 'text-emerald-400' : 'text-rose-400'
                  }`}>
                    {u.isActive !== false ? 'Active' : 'Suspended'}
                  </span>
                  <button
                    onClick={() => handleToggleUserStatus(u._id, u.isActive !== false)}
                    className="px-3 py-1 rounded-lg bg-slate-800 text-slate-300 hover:text-white border border-slate-700 text-[11px]"
                  >
                    {u.isActive !== false ? 'Suspend' : 'Reinstate'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
