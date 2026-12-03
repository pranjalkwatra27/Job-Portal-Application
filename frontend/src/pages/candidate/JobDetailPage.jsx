import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { apiClient } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { SkillChallengeModal } from '../../components/challenge/SkillChallengeModal';
import { Modal } from '../../components/common/Modal';
import { getRoleBasedChallenge } from '../../utils/roleTests';
import {
  Building2,
  MapPin,
  Briefcase,
  DollarSign,
  Clock,
  Bookmark,
  CheckCircle2,
  Share2,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  Send,
  Upload,
  Sparkles,
  Users,
  AlertCircle,
  Award,
  TrendingUp,
  FileText,
  ExternalLink,
} from 'lucide-react';

export const JobDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isJobSaved, toggleSavedJob } = useAuth();

  const [job, setJob] = useState(null);
  const [matchData, setMatchData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [similarJobs, setSimilarJobs] = useState([]);
  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [challengeModalOpen, setChallengeModalOpen] = useState(false);
  const [candidateProfile, setCandidateProfile] = useState(null);
  const [selectedResumeUrl, setSelectedResumeUrl] = useState('');
  const [coverNote, setCoverNote] = useState('');
  const [isApplying, setIsApplying] = useState(false);
  const [applySuccess, setApplySuccess] = useState(false);
  const [applyError, setApplyError] = useState('');
  const [alreadyApplied, setAlreadyApplied] = useState(false);
  const [appliedAppId, setAppliedAppId] = useState(null);
  const [challengeResult, setChallengeResult] = useState(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setLoading(true);
    setApplySuccess(false);
    setApplyError('');

    apiClient(`/jobs/${id}`)
      .then((res) => {
        if (res.job) {
          setJob(res.job);

          apiClient(`/jobs?role=${encodeURIComponent(res.job.role || '')}&limit=3`)
            .then((simRes) => {
              if (simRes.jobs) {
                setSimilarJobs(simRes.jobs.filter((j) => j._id !== id));
              }
            })
            .catch(() => {});
        }
      })
      .catch((err) => {
        console.error('Failed to load job details:', err);
      })
      .finally(() => setLoading(false));

    if (user && user.role === 'candidate') {
      apiClient('/profile/me')
        .then((res) => {
          if (res.profile) {
            setCandidateProfile(res.profile);
            if (res.profile.resumes && res.profile.resumes.length > 0) {
              setSelectedResumeUrl(res.profile.resumes[0].url);
            }
          }
        })
        .catch(() => {});

      apiClient('/applications/me')
        .then((res) => {
          if (res.applications) {
            const existingApp = res.applications.find(
              (app) => app.jobId?._id === id || app.jobId === id
            );
            setAlreadyApplied(Boolean(existingApp));
            if (existingApp) {
              setAppliedAppId(existingApp._id);
              if (existingApp.challengeSubmission?.completed) {
                setChallengeResult(existingApp.challengeSubmission);
              }
            }
          }
        })
        .catch(() => {});

      apiClient(`/jobs/${id}/match`)
        .then((res) => {
          if (res.success && res.match) {
            setMatchData(res.match);
          }
        })
        .catch(() => {});
    }
  }, [id, user]);

  const handleApplyClick = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (user.role !== 'candidate') {
      alert('Only candidate accounts can submit job applications.');
      return;
    }

    setApplyModalOpen(true);
  };

  const handleChallengeComplete = async (result) => {
    setChallengeResult(result);
    if (appliedAppId) {
      try {
        await apiClient(`/applications/${appliedAppId}/challenge`, {
          method: 'POST',
          body: JSON.stringify(result),
        });
      } catch (err) {
        console.error('Failed to save role skill test score:', err);
      }
    }
  };

  const handleFinalSubmit = async (e) => {
    e.preventDefault();
    setIsApplying(true);
    setApplyError('');

    try {
      const payload = {
        jobId: job._id,
        resumeUrl: selectedResumeUrl || '/api/profile/resume',
        coverNote,
      };

      const res = await apiClient('/applications', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      if (res.success) {
        setApplySuccess(true);
        setAlreadyApplied(true);
        if (res.application?._id) {
          setAppliedAppId(res.application._id);
        }
        setTimeout(() => {
          setApplyModalOpen(false);
          setChallengeModalOpen(true);
        }, 1200);
      }
    } catch (err) {
      setApplyError(err.message || 'Failed to submit application.');
    } finally {
      setIsApplying(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-[#0B1020]">
        <div className="space-y-4 text-center">
          <div className="w-10 h-10 border-3 border-[#FFB020] border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs font-semibold text-slate-400">Loading verified opening...</p>
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-[70vh] py-16 text-center bg-[#0B1020]">
        <div className="max-w-md mx-auto bg-slate-900 p-8 rounded-2xl border border-slate-800 space-y-4">
          <AlertCircle className="w-12 h-12 text-[#FFB020] mx-auto" />
          <h2 className="font-heading text-xl font-bold text-white">Opening Not Found</h2>
          <p className="text-xs text-slate-400">
            This job listing may have been filled, archived, or removed by the hiring team.
          </p>
          <Link
            to="/jobs"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FFB020] text-slate-950 text-xs font-bold"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Job Discovery
          </Link>
        </div>
      </div>
    );
  }

  const isSaved = isJobSaved(job._id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      <div>
        <Link
          to="/jobs"
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-[#FFB020] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Openings</span>
        </Link>
      </div>

      
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden backdrop-blur-sm">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#FFB020]/5 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-5">
            <div className="w-16 h-16 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center font-heading font-extrabold text-[#FFB020] text-xl shrink-0">
              {job.company?.name ? job.company.name.slice(0, 2).toUpperCase() : 'TC'}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span className="text-sm font-bold text-slate-300">{job.company?.name || 'TechCorp Global'}</span>
                {job.company?.isLightsOn && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#FFB020]/15 text-[#FFB020] border border-[#FFB020]/30">
                    ⚡ Lights On Recruiter
                  </span>
                )}
                <span className="text-[11px] text-slate-400">
                  Responsiveness: <strong className="text-white">{job.company?.responsivenessScore || 98}%</strong>
                </span>
              </div>
              <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                {job.title}
              </h1>
              <div className="flex flex-wrap items-center gap-3 mt-3 text-xs text-slate-300">
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-slate-400" />
                  {job.location || 'India'}
                </span>
                <span className="text-slate-600">&bull;</span>
                <span className="flex items-center gap-1.5">
                  <Briefcase className="w-4 h-4 text-slate-400" />
                  {job.workMode || 'Hybrid'} ({job.minExp}-{job.maxExp} yrs exp)
                </span>
                <span className="text-slate-600">&bull;</span>
                <span className="flex items-center gap-1.5 text-emerald-400 font-bold">
                  <DollarSign className="w-4 h-4" />
                  ₹{job.ctcRange?.min} - {job.ctcRange?.max} LPA (Mandatory Transparency)
                </span>
              </div>
            </div>
          </div>

          
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => toggleSavedJob(job._id)}
              className={`p-3.5 rounded-xl border transition-all ${
                isSaved
                  ? 'border-[#FFB020] bg-[#FFB020]/20 text-[#FFB020]'
                  : 'border-slate-800 bg-slate-800/80 text-slate-300 hover:text-white'
              }`}
            >
              <Bookmark className={`w-5 h-5 ${isSaved ? 'fill-current' : ''}`} />
            </button>

            {alreadyApplied ? (
              <div className="flex items-center gap-2.5">
                <div className="px-5 py-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-heading font-bold text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Applied</span>
                </div>
                {!challengeResult?.completed && !challengeResult?.percentage ? (
                  <button
                    onClick={() => setChallengeModalOpen(true)}
                    className="px-5 py-3 rounded-xl bg-[#FFB020] hover:bg-[#F59E0B] text-slate-950 font-heading font-bold text-xs flex items-center gap-2"
                  >
                    <Award className="w-4 h-4" />
                    <span>Take Role Test</span>
                  </button>
                ) : (
                  <div className="px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-xs font-bold text-[#FFB020]">
                    Test Score: {challengeResult.percentage}%
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={handleApplyClick}
                className="px-6 py-3.5 rounded-xl bg-[#FFB020] hover:bg-[#F59E0B] text-slate-950 font-heading font-bold text-xs sm:text-sm shadow-lg shadow-[#FFB020]/20 transition-all flex items-center gap-2 active:scale-[0.98]"
              >
                <Send className="w-4 h-4" />
                <span>Apply Now</span>
              </button>
            )}
          </div>
        </div>
      </div>

      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        <div className="lg:col-span-2 space-y-6">
          
          {job.challenge?.enabled && (
            <div className="bg-gradient-to-r from-slate-900 via-[#FFB020]/10 to-slate-900 border border-[#FFB020]/40 rounded-2xl p-5 shadow-lg flex items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="p-2.5 rounded-xl bg-[#FFB020]/20 text-[#FFB020] shrink-0 mt-0.5">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#FFB020]">
                      Proof-of-Skill Activated
                    </span>
                    <span className="text-[10px] font-mono bg-slate-800 text-slate-300 px-2 py-0.5 rounded">
                      {job.challenge.timeLimitMinutes || 20} Mins
                    </span>
                  </div>
                  <h3 className="font-heading font-bold text-sm text-white mt-0.5">
                    {job.challenge.title || `${job.role || job.title} Skill Test`}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Pass mark: {job.challenge.passPercentage || 60}%. You will take this short role-specific test right after submitting your application.
                  </p>
                </div>
              </div>
            </div>
          )}

          
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-lg space-y-6">
            <div>
              <h2 className="font-heading text-lg font-bold text-white mb-3">Hiring Rounds</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
                {[
                  { step: 'Round 1', title: 'Apply & Resume', desc: 'Submit your profile & resume' },
                  { step: 'Round 2', title: `${job.role || job.title} Test`, desc: 'Short role-based skill quiz right after applying' },
                  { step: 'Round 3', title: 'Technical Interview', desc: 'Live discussion with the hiring team' },
                  { step: 'Round 4', title: 'Final Offer', desc: 'Salary & joining details' },
                ].map((round) => (
                  <div key={round.step} className="p-3.5 rounded-xl bg-slate-800/70 border border-slate-700/70">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#FFB020]">{round.step}</span>
                    <h4 className="font-heading font-bold text-xs text-white mt-1">{round.title}</h4>
                    <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{round.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h2 className="font-heading text-lg font-bold text-white mb-3">About the Position</h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                {job.description}
              </p>
            </div>

            
            {job.responsibilities && job.responsibilities.length > 0 && (
              <div>
                <h2 className="font-heading text-lg font-bold text-white mb-3">What You Will Deliver</h2>
                <ul className="space-y-2">
                  {job.responsibilities.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-300">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#FFB020] shrink-0 mt-2"></div>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            
            {job.requirements && job.requirements.length > 0 && (
              <div>
                <h2 className="font-heading text-lg font-bold text-white mb-3">Key Requirements</h2>
                <ul className="space-y-2">
                  {job.requirements.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-300">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#14B8A6] shrink-0 mt-2"></div>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            
            <div>
              <h2 className="font-heading text-lg font-bold text-white mb-3">Core Technical Skills</h2>
              <div className="flex flex-wrap gap-2">
                {(job.skills || []).map((skill) => (
                  <span
                    key={skill}
                    className="px-3 py-1 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 text-xs font-mono font-medium"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        
        <div className="space-y-6">
          
          {user && user.role === 'candidate' && matchData && (
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Explainable Match %
                </span>
                <span className="font-heading text-lg font-extrabold text-[#FFB020]">
                  {matchData.score}%
                </span>
              </div>

              
              <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#14B8A6] to-[#FFB020] transition-all duration-700"
                  style={{ width: `${matchData.score}%` }}
                ></div>
              </div>

              <p className="text-xs text-slate-300">{matchData.summary}</p>

              
              {matchData.matchingSkills && matchData.matchingSkills.length > 0 && (
                <div>
                  <div className="text-[11px] font-bold text-emerald-400 mb-1 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Matched Competencies ({matchData.matchingSkills.length})</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {matchData.matchingSkills.map((s) => (
                      <span key={s} className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 font-mono">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              
              {matchData.missingSkills && matchData.missingSkills.length > 0 && (
                <div className="pt-2 border-t border-slate-800">
                  <div className="text-[11px] font-bold text-[#FFB020] mb-1 flex items-center justify-between">
                    <span>Skill Gap ({matchData.missingSkills.length})</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {matchData.missingSkills.map((s) => (
                      <span key={s} className="text-[10px] px-2 py-0.5 rounded bg-[#FFB020]/15 text-[#FFB020] font-mono">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                <span>Experience Fit:</span>
                <strong className="text-white">{matchData.experienceFit}</strong>
              </div>
            </div>
          )}

          
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#14B8A6]">
              <ShieldCheck className="w-4 h-4" />
              <span>Anti-Ghosting Guarantee</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700/60">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300">Recruiter Response SLA:</span>
                <span className="font-bold text-[#FFB020] font-mono">{job.slaDays || 7} Days</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                If the hiring team doesn't transition or review your submission within {job.slaDays || 7} days, an automated escalation fires and their company responsiveness score is downgraded.
              </p>
            </div>
          </div>

          
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
              <TrendingUp className="w-4 h-4" />
              <span>Market Fairness Benchmark</span>
            </div>
            <div className="text-xs text-slate-300 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Offered CTC:</span>
                <span className="font-bold text-white font-mono">₹{job.ctcRange?.min} - {job.ctcRange?.max} LPA</span>
              </div>
              {job.marketFairness && (
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Market Status:</span>
                  <span className="font-bold text-emerald-400">{job.marketFairness.status}</span>
                </div>
              )}
              <div className="text-[10px] text-slate-500 pt-1">
                Computed against live compensation benchmarks for {job.role || job.title} in {job.location || 'India'}.
              </div>
            </div>
          </div>
        </div>
      </div>

      
      <SkillChallengeModal
        isOpen={challengeModalOpen}
        onClose={() => setChallengeModalOpen(false)}
        challenge={getRoleBasedChallenge(job)}
        onComplete={handleChallengeComplete}
      />

      
      <Modal
        isOpen={applyModalOpen}
        onClose={() => setApplyModalOpen(false)}
        title={`Apply to ${job.title}`}
      >
        <form onSubmit={handleFinalSubmit} className="space-y-5">
          {applySuccess ? (
            <div className="p-6 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="font-heading font-bold text-base text-white">Application Submitted!</h3>
              <p className="text-xs text-slate-300">
                Opening your {job.role || job.title} skill test now...
              </p>
            </div>
          ) : (
            <>
              {applyError && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{applyError}</span>
                </div>
              )}

              
              {challengeResult && (
                <div className="p-3 rounded-xl bg-[#FFB020]/15 border border-[#FFB020]/40 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-white flex items-center gap-1.5">
                      <Award className="w-4 h-4 text-[#FFB020]" />
                      Verified Micro-Challenge Score
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Completed in {challengeResult.timeTakenMinutes} mins
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="font-heading text-lg font-extrabold text-[#FFB020]">
                      {challengeResult.percentage}%
                    </span>
                    <span className={`block text-[10px] font-bold ${challengeResult.passed ? 'text-emerald-400' : 'text-amber-400'}`}>
                      {challengeResult.passed ? 'Passed ✓' : 'Under Target'}
                    </span>
                  </div>
                </div>
              )}

              
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                  Your Resume
                </label>
                <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 text-white">
                    <FileText className="w-4 h-4 text-[#FFB020]" />
                    <span>Current Verified PDF Resume</span>
                  </div>
                  <Link to="/profile" className="text-[11px] text-[#FFB020] hover:underline">
                    Change in Profile
                  </Link>
                </div>
              </div>

              
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                  Brief Pitch / Portfolio Link (Optional)
                </label>
                <textarea
                  rows={3}
                  value={coverNote}
                  onChange={(e) => setCoverNote(e.target.value)}
                  placeholder="Share highlights of key systems you designed or relevant open-source repos..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-700 bg-slate-800 text-white placeholder-slate-500 text-xs focus:outline-none focus:ring-1 focus:ring-[#FFB020]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setApplyModalOpen(false)}
                  className="px-4 py-2 text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isApplying}
                  className="px-5 py-2.5 rounded-xl bg-[#FFB020] hover:bg-[#F59E0B] text-slate-950 font-heading font-bold text-xs flex items-center gap-2 disabled:opacity-50"
                >
                  {isApplying ? 'Submitting...' : 'Confirm Submission'}
                </button>
              </div>
            </>
          )}
        </form>
      </Modal>
    </div>
  );
};
