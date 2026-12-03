import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  MapPin,
  ExternalLink,
  Globe,
  Briefcase,
  GraduationCap,
  Download,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Code2,
} from 'lucide-react';
import { api, downloadAuthenticatedBlob } from '../../services/api';
import { PathlitLogo } from '../../components/common/PathlitLogo';

export const PublicCandidateProfilePage = () => {
  const { username } = useParams();
  const [candidate, setCandidate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchPublicProfile();
  }, [username]);

  const fetchPublicProfile = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(`/public/profile/${username}`);
      if (res.success && res.candidate) {
        setCandidate(res.candidate);
      }
    } catch (err) {
      setError(err.message || 'Candidate profile not found or set to private.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B1020] text-slate-100 flex items-center justify-center">
        <div className="space-y-4 text-center">
          <div className="w-10 h-10 border-4 border-[#FFB020] border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs font-semibold text-slate-400">Verifying candidate signals...</p>
        </div>
      </div>
    );
  }

  if (error || !candidate) {
    return (
      <div className="min-h-screen bg-[#0B1020] text-slate-100 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-[#131D38] border border-[#1E293B] rounded-3xl p-8 text-center space-y-4">
          <PathlitLogo size="md" />
          <h2 className="font-heading text-xl font-bold text-white mt-4">Profile Unavailable</h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            {error || 'This candidate profile is private or the username does not exist.'}
          </p>
          <div className="pt-2">
            <Link
              to="/jobs"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-heading text-xs font-bold text-black bg-[#FFB020] hover:bg-amber-400 transition-all"
            >
              <span>Explore Pathlit Jobs</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const signal = candidate.signalScore || { total: 50 };

  return (
    <div className="min-h-screen bg-[#0B1020] text-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        
        <div className="flex items-center justify-between pb-6 border-b border-[#1E293B]">
          <Link to="/" className="inline-block hover:opacity-90 transition-opacity">
            <PathlitLogo size="sm" showTagline />
          </Link>
          <Link
            to="/register"
            className="px-4 py-2 text-xs font-heading font-bold text-black bg-[#FFB020] hover:bg-amber-400 rounded-xl transition-all shadow-glow-amber"
          >
            Join Pathlit
          </Link>
        </div>

        
        <div className="bg-[#131D38] border border-[#1E293B] rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-[#FFB020]/10 rounded-full blur-3xl pointer-events-none"></div>

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start gap-5">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-[#FFB020] to-amber-600 text-black font-heading font-extrabold text-2xl sm:text-3xl flex items-center justify-center shrink-0 shadow-glow-amber">
                {candidate.name.charAt(0).toUpperCase()}
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-white">
                    {candidate.name}
                  </h1>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-500/20 text-teal-300 border border-teal-500/30 flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" />
                    Verified Profile
                  </span>
                </div>

                <p className="text-sm font-semibold text-[#FFB020]">
                  {candidate.headline || 'Software Engineer'}
                </p>

                {candidate.location && (
                  <p className="text-xs text-slate-400 flex items-center gap-1 mt-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-500" />
                    <span>{candidate.location}</span>
                  </p>
                )}
              </div>
            </div>

            
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 flex items-center gap-4 shrink-0">
              <div className="w-14 h-14 rounded-xl bg-[#FFB020]/10 border border-[#FFB020]/30 text-[#FFB020] flex flex-col items-center justify-center font-heading">
                <span className="text-xl font-black leading-none">{signal.total}</span>
                <span className="text-[9px] font-bold uppercase text-slate-400">/ 100</span>
              </div>
              <div className="text-left">
                <p className="text-xs font-heading font-bold text-white flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-[#FFB020]" />
                  Signal Score™
                </p>
                <p className="text-[11px] text-slate-400">Skills & verification benchmark</p>
              </div>
            </div>
          </div>

          
          {candidate.bio && (
            <p className="mt-6 pt-6 border-t border-slate-800/80 text-xs sm:text-sm text-slate-300 leading-relaxed">
              {candidate.bio}
            </p>
          )}

          
          <div className="flex flex-wrap items-center gap-3 mt-6">
            {candidate.portfolioLinks?.github && (
              <a
                href={candidate.portfolioLinks.github}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs text-slate-300 flex items-center gap-1.5 transition-colors"
              >
                <Code2 className="w-3.5 h-3.5 text-[#FFB020]" />
                <span>GitHub</span>
                <ExternalLink className="w-3 h-3 text-slate-500" />
              </a>
            )}
            {candidate.portfolioLinks?.linkedin && (
              <a
                href={candidate.portfolioLinks.linkedin}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs text-slate-300 flex items-center gap-1.5 transition-colors"
              >
                <Globe className="w-3.5 h-3.5 text-[#14B8A6]" />
                <span>LinkedIn</span>
                <ExternalLink className="w-3 h-3 text-slate-500" />
              </a>
            )}
            {candidate.portfolioLinks?.portfolio && (
              <a
                href={candidate.portfolioLinks.portfolio}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs text-slate-300 flex items-center gap-1.5 transition-colors"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>Portfolio</span>
                <ExternalLink className="w-3 h-3 text-slate-500" />
              </a>
            )}
          </div>
        </div>

        
        {candidate.verifiedSkills && candidate.verifiedSkills.length > 0 && (
          <div className="bg-[#131D38] border border-[#1E293B] rounded-3xl p-6 sm:p-8 shadow-xl space-y-4">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-teal-400" />
              <h2 className="font-heading text-lg font-bold text-white">
                Proof-of-Skill Verified Badges
              </h2>
            </div>
            <p className="text-xs text-slate-400">
              These competencies have been validated via Pathlit technical challenges with proctored pass rates.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-2">
              {candidate.verifiedSkills.map((vs, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-2xl bg-slate-900 border border-teal-500/30 flex items-center justify-between text-xs"
                >
                  <div className="space-y-0.5">
                    <p className="font-heading font-bold text-white">{vs.skill}</p>
                    <p className="text-[10px] text-slate-400">{vs.sourceJobTitle}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-xl font-mono font-extrabold text-xs bg-teal-500/20 text-teal-300 border border-teal-500/40">
                    {vs.score}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        
        <div className="bg-[#131D38] border border-[#1E293B] rounded-3xl p-6 sm:p-8 shadow-xl space-y-4">
          <h2 className="font-heading text-lg font-bold text-white">Technical Competencies</h2>
          <div className="flex flex-wrap gap-2">
            {candidate.skills?.map((s, idx) => (
              <span
                key={idx}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-900 border border-slate-800 text-slate-300"
              >
                {s}
              </span>
            ))}
          </div>
        </div>

        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          <div className="bg-[#131D38] border border-[#1E293B] rounded-3xl p-6 shadow-xl space-y-4">
            <div className="flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-[#FFB020]" />
              <h2 className="font-heading text-base font-bold text-white">Experience</h2>
            </div>
            {candidate.experience && candidate.experience.length > 0 ? (
              <div className="space-y-4 pt-2">
                {candidate.experience.map((exp, idx) => (
                  <div key={idx} className="border-l-2 border-slate-700 pl-4 space-y-1">
                    <p className="font-heading font-bold text-xs text-white">{exp.role}</p>
                    <p className="text-xs text-slate-400 font-medium">{exp.company} • {exp.location}</p>
                    {exp.description && <p className="text-[11px] text-slate-400 pt-1 leading-relaxed">{exp.description}</p>}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic">No public experience entries added.</p>
            )}
          </div>

          
          <div className="bg-[#131D38] border border-[#1E293B] rounded-3xl p-6 shadow-xl space-y-4">
            <div className="flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-[#FFB020]" />
              <h2 className="font-heading text-base font-bold text-white">Education</h2>
            </div>
            {candidate.education && candidate.education.length > 0 ? (
              <div className="space-y-4 pt-2">
                {candidate.education.map((edu, idx) => (
                  <div key={idx} className="border-l-2 border-slate-700 pl-4 space-y-1">
                    <p className="font-heading font-bold text-xs text-white">{edu.degree}</p>
                    <p className="text-xs text-slate-400 font-medium">{edu.institution}</p>
                    {edu.grade && <p className="text-[11px] text-teal-400 font-semibold">{edu.grade}</p>}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic">No public education entries added.</p>
            )}
          </div>
        </div>

        
        <div className="text-center pt-8 text-xs text-slate-500">
          Powered by <strong className="text-slate-300">Pathlit</strong> — Transparent, skill-first hiring.
        </div>
      </div>
    </div>
  );
};

export default PublicCandidateProfilePage;
