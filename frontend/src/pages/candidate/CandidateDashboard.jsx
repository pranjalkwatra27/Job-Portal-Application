import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiClient } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { SignalScoreBreakdownModal } from '../../components/profile/SignalScoreBreakdownModal';
import {
  User,
  Briefcase,
  FileText,
  Bookmark,
  CheckCircle2,
  Clock,
  ArrowRight,
  Sparkles,
  TrendingUp,
  Building2,
  Calendar,
  AlertCircle,
  ExternalLink,
  ChevronRight,
  Plus,
  Award,
  ShieldCheck,
  BookOpen,
} from 'lucide-react';

export const CandidateDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [profile, setProfile] = useState(null);
  const [applications, setApplications] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);
  const [recommendedJobs, setRecommendedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [signalModalOpen, setSignalModalOpen] = useState(false);

  useEffect(() => {
    loadCandidateData();
  }, [user]);

  const loadCandidateData = async () => {
    setLoading(true);
    try {
      const [profRes, appRes, savedRes, jobsRes] = await Promise.all([
        apiClient('/profile/me').catch(() => ({ profile: null })),
        apiClient('/applications/me').catch(() => ({ applications: [] })),
        apiClient('/profile/saved-jobs').catch(() => ({ savedJobs: [] })),
        apiClient('/jobs?limit=4').catch(() => ({ jobs: [] })),
      ]);

      if (profRes.profile) setProfile(profRes.profile);
      if (appRes.applications) setApplications(appRes.applications);
      if (savedRes.savedJobs) setSavedJobs(savedRes.savedJobs);
      if (jobsRes.jobs) setRecommendedJobs(jobsRes.jobs);
    } catch (err) {
      console.error('Failed to load candidate dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const signalScore = profile?.signalScore?.total ?? profile?.profileCompletionScore ?? 75;
  const inInterviewCount = applications.filter((a) => a.stage === 'interview').length;
  const offeredCount = applications.filter((a) => a.stage === 'offered').length;
  const activeApplications = applications.filter((a) => a.stage !== 'rejected');
  const verifiedSkillsCount = profile?.verifiedSkills?.length || 0;

  const username = user?.username || profile?.userId?.username || 'me';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 backdrop-blur-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-[#FFB020]/5 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#FFB020]/15 text-[#FFB020] border border-[#FFB020]/30 mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Candidate Workspace</span>
          </div>
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Welcome back, {user?.name || 'Candidate'}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-400">
            Your skill-first hiring journey. Real-time recruiter SLAs, verified challenge scores, and zero ghosting.
          </p>

          <div className="flex flex-wrap items-center gap-3 mt-4">
            <Link
              to={`/p/${username}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#FFB020]" />
              <span>Public Profile: /p/{username}</span>
            </Link>
            <Link
              to="/profile"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#14B8A6]" />
              <span>Career Journal</span>
            </Link>
          </div>
        </div>

        
        <div
          onClick={() => setSignalModalOpen(true)}
          className="relative z-10 flex items-center gap-4 bg-slate-800/80 hover:bg-slate-800 border border-slate-700 rounded-2xl p-4 shrink-0 cursor-pointer group transition-all"
          title="Click to view full Profile Score breakdown"
        >
          <div className="relative w-16 h-16 flex items-center justify-center">
            <svg className="w-16 h-16 -rotate-90">
              <circle
                cx="32"
                cy="32"
                r="28"
                stroke="currentColor"
                strokeWidth="5"
                className="text-slate-700"
                fill="transparent"
              />
              <circle
                cx="32"
                cy="32"
                r="28"
                stroke="currentColor"
                strokeWidth="5"
                className="text-[#FFB020] transition-all duration-700"
                strokeDasharray={175.9}
                strokeDashoffset={175.9 - (175.9 * signalScore) / 100}
                strokeLinecap="round"
                fill="transparent"
              />
            </svg>
            <span className="absolute font-heading font-extrabold text-sm text-white">
              {signalScore}
            </span>
          </div>
          <div>
            <div className="flex items-center gap-1 text-xs font-bold text-white group-hover:text-[#FFB020] transition-colors">
              <span>Profile Score</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              {verifiedSkillsCount} verified skills &bull; Click to inspect
            </div>
          </div>
        </div>
      </div>

      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Active Submissions
            </span>
            <div className="w-8 h-8 rounded-xl bg-indigo-500/15 text-indigo-400 flex items-center justify-center">
              <Briefcase className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 text-2xl font-heading font-extrabold text-white">
            {activeApplications.length}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Bound by recruiter response SLAs</p>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Interviews Scheduled
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#14B8A6]/15 text-[#14B8A6] flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 text-2xl font-heading font-extrabold text-white">
            {inInterviewCount}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Calendar invites with .ics export</p>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Formal Offers
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 text-2xl font-heading font-extrabold text-white">
            {offeredCount}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Transparent compensation packages</p>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Verified Skills
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#FFB020]/15 text-[#FFB020] flex items-center justify-center">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 text-2xl font-heading font-extrabold text-white">
            {verifiedSkillsCount}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Proven via micro-challenges</p>
        </div>
      </div>

      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        <div className="lg:col-span-2 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg font-bold text-white flex items-center gap-2">
              <Clock className="w-5 h-5 text-[#FFB020]" />
              <span>Live Application Pipelines</span>
            </h2>
            <Link
              to="/applications"
              className="text-xs font-bold text-[#FFB020] hover:underline flex items-center gap-1"
            >
              <span>View All ({applications.length})</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {applications.length === 0 ? (
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-8 text-center space-y-3">
              <Briefcase className="w-10 h-10 text-slate-600 mx-auto" />
              <h3 className="font-heading font-bold text-sm text-white">No active applications yet</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Explore openings with skill-first challenges and direct recruiter SLAs to launch your first journey.
              </p>
              <Link
                to="/jobs"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FFB020] text-slate-950 text-xs font-bold"
              >
                Find Openings
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {applications.slice(0, 4).map((app) => {
                const jobTitle = app.jobId?.title || 'Engineering Role';
                const compName = app.jobId?.company?.name || 'TechCorp';
                const deadline = app.slaDeadline ? new Date(app.slaDeadline) : null;
                const isBreached = app.slaBreached;

                return (
                  <div
                    key={app._id}
                    className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-400">{compName}</span>
                        <span className="text-slate-600">&bull;</span>
                        <span className="text-xs font-mono capitalize px-2 py-0.5 rounded bg-slate-800 text-white">
                          Stage: {app.stage}
                        </span>
                        {app.challengeSubmission?.passed && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#FFB020]/15 text-[#FFB020]">
                            ⚡ Challenge: {app.challengeSubmission.percentage}%
                          </span>
                        )}
                      </div>
                      <h3 className="font-heading font-bold text-sm text-white mt-1">
                        {jobTitle}
                      </h3>
                      {deadline && (
                        <div className={`text-[11px] font-medium mt-1.5 flex items-center gap-1.5 ${
                          isBreached ? 'text-rose-400' : 'text-slate-400'
                        }`}>
                          <Clock className="w-3.5 h-3.5" />
                          <span>
                            {isBreached
                              ? 'Recruiter response SLA breached (escalated)'
                              : `SLA Deadline: ${deadline.toLocaleDateString()}`}
                          </span>
                        </div>
                      )}
                    </div>

                    <Link
                      to="/applications"
                      className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-[#FFB020] hover:text-slate-950 text-slate-200 text-xs font-bold transition-all self-end sm:self-center shrink-0 flex items-center gap-1.5"
                    >
                      <span>Path View</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        
        <div className="space-y-6">
          
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Award className="w-4 h-4 text-[#FFB020]" />
                <span>Verified Skills</span>
              </span>
              <Link to="/profile" className="text-[11px] text-[#FFB020] hover:underline">
                Manage
              </Link>
            </div>

            {profile?.verifiedSkills && profile.verifiedSkills.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {profile.verifiedSkills.map((vs, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FFB020]/15 border border-[#FFB020]/30 text-[#FFB020] text-xs font-mono font-medium"
                  >
                    <span>{vs.skill || vs}</span>
                    <CheckCircle2 className="w-3 h-3" />
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400">
                Complete job micro-challenges to earn verified skill badges for your public profile.
              </p>
            )}
          </div>

          
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Matched Openings
              </span>
              <Link to="/jobs" className="text-[11px] text-[#FFB020] hover:underline">
                See All
              </Link>
            </div>

            <div className="space-y-3">
              {recommendedJobs.map((j) => (
                <Link
                  key={j._id}
                  to={`/jobs/${j._id}`}
                  className="block p-3 rounded-xl bg-slate-800/60 hover:bg-slate-800 border border-slate-700/60 transition-all group"
                >
                  <div className="text-xs font-bold text-white group-hover:text-[#FFB020] transition-colors line-clamp-1">
                    {j.title}
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 mt-1">
                    <span>{j.company?.name || 'TechCorp'}</span>
                    <span className="text-emerald-400 font-semibold font-mono">
                      ₹{j.ctcRange?.min}-{j.ctcRange?.max} LPA
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      
      <SignalScoreBreakdownModal
        isOpen={signalModalOpen}
        onClose={() => setSignalModalOpen(false)}
        signalScore={profile?.signalScore}
        user={user}
      />
    </div>
  );
};
