import React from 'react';
import { Award, CheckCircle2, TrendingUp, Sparkles, HelpCircle, ArrowRight, X } from 'lucide-react';
import { Modal } from '../common/Modal';

export const SignalScoreBreakdownModal = ({ isOpen, onClose, signalScore }) => {
  if (!signalScore) return null;

  const total = signalScore.total || 0;
  const completeness = signalScore.completeness || 0;
  const verifiedSkills = signalScore.verifiedSkills || 0;
  const responsiveness = signalScore.responsiveness || 0;
  const challengeProficiency = signalScore.challengeProficiency || 0;

  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (total / 100) * circumference;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Profile Score — How It Works"
      maxWidth="max-w-xl"
    >
      <div className="space-y-6 text-left">
        
        <div className="p-6 rounded-2xl bg-gradient-to-br from-[#0B1020] to-[#131D38] border border-[#1E293B] flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
          <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
            <svg className="w-28 h-28 -rotate-90">
              <circle
                cx="56"
                cy="56"
                r="45"
                stroke="currentColor"
                strokeWidth="8"
                className="text-slate-800"
                fill="transparent"
              />
              <circle
                cx="56"
                cy="56"
                r="45"
                stroke="url(#signalGradient)"
                strokeWidth="8"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-out"
                fill="transparent"
              />
              <defs>
                <linearGradient id="signalGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#14B8A6" />
                  <stop offset="100%" stopColor="#FFB020" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-heading text-2xl font-black text-white">{total}</span>
              <span className="text-[9px] uppercase tracking-wider font-bold text-slate-400">/ 100</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#FFB020]/20 text-[#FFB020] border border-[#FFB020]/30">
              <Sparkles className="w-3 h-3" />
              <span>Skill-First Signal</span>
            </div>
            <h3 className="font-heading font-extrabold text-lg text-white">
              Transparent Candidate Evaluation
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Unlike arbitrary ATS resume parsers, Pathlit evaluates what you can prove. Profile Score combines profile completeness, verified challenges, and hiring speed.
            </p>
          </div>
        </div>

        
        <div className="space-y-3.5">
          <h4 className="font-heading font-bold text-xs uppercase tracking-wider text-slate-300">
            How Your Signal Score is Calculated
          </h4>

          
          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-white flex items-center gap-2">
                <Award className="w-4 h-4 text-teal-400" />
                Verified Skills (from Proof Challenges)
              </span>
              <span className="font-mono font-bold text-teal-400">{verifiedSkills} / 35 pts</span>
            </div>
            <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
              <div
                className="bg-teal-400 h-full rounded-full transition-all duration-500"
                style={{ width: `${(verifiedSkills / 35) * 100}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-400">
              Earned by taking job micro-challenges and scoring above 60%. Each verified skill adds 10 pts.
            </p>
          </div>

          
          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-white flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#FFB020]" />
                Profile Completeness & Experience
              </span>
              <span className="font-mono font-bold text-[#FFB020]">{completeness} / 30 pts</span>
            </div>
            <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
              <div
                className="bg-[#FFB020] h-full rounded-full transition-all duration-500"
                style={{ width: `${(completeness / 30) * 100}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-400">
              Headline, verified PDF resume, past employment, and education entries.
            </p>
          </div>

          
          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-sky-400" />
                Hiring Responsiveness
              </span>
              <span className="font-mono font-bold text-sky-400">{responsiveness} / 20 pts</span>
            </div>
            <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
              <div
                className="bg-sky-400 h-full rounded-full transition-all duration-500"
                style={{ width: `${(responsiveness / 20) * 100}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-400">
              Measures quick feedback on interview scheduling and active portal engagement.
            </p>
          </div>

          
          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-400" />
                Challenge Average Proficiency
              </span>
              <span className="font-mono font-bold text-purple-400">{challengeProficiency} / 15 pts</span>
            </div>
            <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
              <div
                className="bg-purple-400 h-full rounded-full transition-all duration-500"
                style={{ width: `${(challengeProficiency / 15) * 100}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-400">
              Higher average percentages on challenges unlock the final 15 proficiency points.
            </p>
          </div>
        </div>

        
        <div className="pt-2">
          <button
            onClick={onClose}
            className="w-full py-3 rounded-xl font-heading text-xs font-bold text-black bg-[#FFB020] hover:bg-amber-400 shadow-glow-amber transition-all"
          >
            Got it, Back to Profile
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default SignalScoreBreakdownModal;
