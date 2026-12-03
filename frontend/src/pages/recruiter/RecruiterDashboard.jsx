import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { apiClient } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import {
  Briefcase,
  Users,
  UserCheck,
  Award,
  Plus,
  ArrowRight,
  TrendingUp,
  Clock,
  ChevronRight,
  ShieldCheck,
  Sparkles,
  AlertTriangle,
  Calendar,
  Building2,
  CheckCircle2,
  Eye,
} from 'lucide-react';

export const RecruiterDashboard = () => {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, [user]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const recruiterId = user?.id || user?._id;
      let jobsRes = await apiClient(`/jobs?recruiterId=${recruiterId}&status=all`);
      let recruiterJobs = jobsRes.jobs || [];

      if (recruiterJobs.length === 0) {
        const fallbackRes = await apiClient('/jobs?status=all');
        recruiterJobs = fallbackRes.jobs || [];
      }

      setJobs(recruiterJobs);

      let allApplicants = [];
      for (const job of recruiterJobs.slice(0, 8)) {
        try {
          const appRes = await apiClient(`/jobs/${job._id}/applicants`);
          if (appRes.success && appRes.applicants) {
            allApplicants = [...allApplicants, ...appRes.applicants];
          }
        } catch (e) {

        }
      }
      setApplicants(allApplicants);
    } catch (err) {
      console.error('Failed to load recruiter dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const activeJobsCount = jobs.filter((j) => j.status === 'active').length;
  const inInterviewCount = applicants.filter((a) => a.stage === 'interview').length;
  const offersCount = applicants.filter((a) => a.stage === 'offered').length;
  const totalApplicantsCount = applicants.length;

  const now = new Date();
  const urgentSlaApplicants = applicants.filter((a) => {
    if (!a.slaDeadline || a.stage === 'rejected' || a.stage === 'offered') return false;
    const diffHours = (new Date(a.slaDeadline).getTime() - now.getTime()) / (1000 * 3600);
    return diffHours < 48 || a.slaBreached;
  });

  const responsivenessScore = user?.company?.responsivenessScore ?? 98;
  const isLightsOn = user?.company?.isLightsOn ?? true;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 bg-slate-900/90 border border-slate-800 p-6 sm:p-8 rounded-3xl shadow-xl relative overflow-hidden backdrop-blur-sm">
        <div className="absolute top-0 right-0 w-80 h-80 bg-[#14B8A6]/5 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#14B8A6]/15 text-[#14B8A6] border border-[#14B8A6]/30 mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Recruiter Operations Hub</span>
          </div>
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Welcome, {user?.name || 'Recruiter'}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-400">
            Hiring for <strong className="text-white">{user?.company?.name || 'TechCorp Global'}</strong>. Anti-Ghosting SLA monitoring and blind screening active.
          </p>

          <div className="flex flex-wrap items-center gap-3 mt-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-800 text-slate-300 text-xs border border-slate-700">
              <Building2 className="w-3.5 h-3.5 text-[#FFB020]" />
              <span>Responsiveness: <strong className="text-white">{responsivenessScore}%</strong></span>
            </span>
            {isLightsOn && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#FFB020]/15 text-[#FFB020] text-xs font-bold border border-[#FFB020]/30">
                ⚡ Lights-On Certified (0 Ghosting)
              </span>
            )}
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-3 shrink-0">
          <Link
            to="/recruiter/applicants"
            className="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition-all flex items-center gap-2"
          >
            <Users className="w-4 h-4 text-[#14B8A6]" />
            <span>Applicant Pipeline</span>
          </Link>
          <Link
            to="/recruiter/jobs?action=create"
            className="px-5 py-3 rounded-xl bg-[#FFB020] hover:bg-[#F59E0B] text-slate-950 font-heading font-bold text-xs shadow-lg shadow-[#FFB020]/20 transition-all flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Create Job Opening</span>
          </Link>
        </div>
      </div>

      
      {urgentSlaApplicants.length > 0 && (
        <div className="bg-gradient-to-r from-amber-500/15 via-rose-500/10 to-transparent border border-amber-500/30 rounded-2xl p-4 sm:p-5 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="p-2 rounded-xl bg-amber-500/20 text-[#FFB020] shrink-0 mt-0.5">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#FFB020]">
                Anti-Ghosting SLA Watchdog
              </div>
              <h3 className="font-heading font-bold text-sm text-white mt-0.5">
                {urgentSlaApplicants.length} applications approaching or past SLA response deadline
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Prompt review keeps your company's Responsiveness Score at 98%+ and prevents automatic escalation.
              </p>
            </div>
          </div>

          <Link
            to="/recruiter/applicants"
            className="px-4 py-2 rounded-xl bg-[#FFB020] text-slate-950 font-bold text-xs shrink-0 hover:bg-[#F59E0B]"
          >
            Review Now
          </Link>
        </div>
      )}

      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Active Positions
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
              <Briefcase className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 text-2xl font-heading font-extrabold text-white">
            {activeJobsCount}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Accepting verified submissions</p>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Total Applicants
            </span>
            <div className="w-8 h-8 rounded-xl bg-indigo-500/15 text-indigo-400 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 text-2xl font-heading font-extrabold text-white">
            {totalApplicantsCount}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Across all active pipelines</p>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              In Technical Rounds
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#14B8A6]/15 text-[#14B8A6] flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 text-2xl font-heading font-extrabold text-white">
            {inInterviewCount}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Interviews scheduled via .ics</p>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Offers Extended
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#FFB020]/15 text-[#FFB020] flex items-center justify-center">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 text-2xl font-heading font-extrabold text-white">
            {offersCount}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Final stage negotiations</p>
        </div>
      </div>

      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        <div className="lg:col-span-2 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg font-bold text-white flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-[#FFB020]" />
              <span>Active Job Posts</span>
            </h2>
            <Link
              to="/recruiter/jobs"
              className="text-xs font-bold text-[#FFB020] hover:underline flex items-center gap-1"
            >
              <span>Manage All ({jobs.length})</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {jobs.slice(0, 5).map((job) => (
              <div
                key={job._id}
                className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-emerald-400">
                      ₹{job.ctcRange?.min}-{job.ctcRange?.max} LPA
                    </span>
                    <span className="text-slate-600">&bull;</span>
                    <span className="text-xs text-slate-400">{job.workMode || 'Hybrid'}</span>
                    {job.challenge?.enabled && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#FFB020]/15 text-[#FFB020]">
                        ⚡ Micro-Challenge
                      </span>
                    )}
                  </div>
                  <h3 className="font-heading font-bold text-base text-white mt-1">
                    {job.title}
                  </h3>
                  <div className="text-[11px] text-slate-400 mt-1">
                    Response SLA: <strong className="text-slate-300">{job.slaDays || 7} Days</strong> &bull; Location: {job.location || 'India'}
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                  <Link
                    to={`/recruiter/applicants?jobId=${job._id}`}
                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-[#FFB020] hover:text-slate-950 text-slate-200 text-xs font-bold transition-all flex items-center gap-1.5"
                  >
                    <span>Applicant Pipeline</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        
        <div className="space-y-6">
          
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Applicant Progress
            </span>

            <div className="space-y-2.5 text-xs">
              <div>
                <div className="flex justify-between text-slate-300 mb-1">
                  <span>1. Applied / Screened</span>
                  <span className="font-bold text-white">
                    {applicants.filter((a) => ['applied', 'screened'].includes(a.stage)).length}
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full bg-indigo-500 rounded-full w-full"></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-slate-300 mb-1">
                  <span>2. Micro-Challenge Verified</span>
                  <span className="font-bold text-[#FFB020]">
                    {applicants.filter((a) => a.challengeSubmission?.completed).length}
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full bg-[#FFB020] rounded-full w-4/5"></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-slate-300 mb-1">
                  <span>3. Technical Interview</span>
                  <span className="font-bold text-[#14B8A6]">
                    {inInterviewCount}
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full bg-[#14B8A6] rounded-full w-1/2"></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-slate-300 mb-1">
                  <span>4. Formal Offer</span>
                  <span className="font-bold text-emerald-400">
                    {offersCount}
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full bg-emerald-400 rounded-full w-1/4"></div>
                </div>
              </div>
            </div>
          </div>

          
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#14B8A6]">
              <Eye className="w-4 h-4" />
              <span>Bias-Safe Screening</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Pathlit supports blind hiring in your applicant pipeline. Anonymize candidate names, photos, and colleges during initial screening to evaluate pure technical merit.
            </p>
            <Link
              to="/recruiter/applicants"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FFB020] hover:underline"
            >
              <span>Open Pipeline with Blind Mode</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
