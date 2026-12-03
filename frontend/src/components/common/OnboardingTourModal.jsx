import React, { useState } from 'react';
import { Sparkles, Award, ShieldCheck, ArrowRight, CheckCircle2, Clock, EyeOff, X } from 'lucide-react';
import { Modal } from './Modal';
import { useAuth } from '../../context/AuthContext';

export const OnboardingTourModal = ({ isOpen, onClose }) => {
  const { user, finishOnboarding } = useAuth();
  const [step, setStep] = useState(0);

  if (!user || user.onboardingCompleted) return null;

  const roleTours = {
    candidate: [
      {
        title: 'Welcome to Pathlit — Hiring, lit from both sides',
        desc: 'Pathlit is not a job board. Here, your technical skills matter more than where you went to school or resume keywords.',
        icon: Sparkles,
        color: 'text-[#FFB020] bg-amber-500/10 border-amber-500/30',
      },
      {
        title: 'Proof-of-Skill Micro-Challenges',
        desc: 'Take 15-minute challenges attached directly to job openings. Pass them to earn verified skill badges and jump past the resume screening queue.',
        icon: Award,
        color: 'text-teal-400 bg-teal-500/10 border-teal-500/30',
      },
      {
        title: 'Anti-Ghosting SLA Guarantee',
        desc: 'Every application has a strict response deadline (e.g. 7 days). If a recruiter ghosts, they get penalized on the platform and you receive live status transparency.',
        icon: Clock,
        color: 'text-sky-400 bg-sky-500/10 border-sky-500/30',
      },
    ],
    recruiter: [
      {
        title: 'Welcome to Recruiter Workspace on Pathlit',
        desc: 'Hire ambitious engineers based on verified benchmarks, proof-of-skill challenges, and transparent communication.',
        icon: Sparkles,
        color: 'text-[#FFB020] bg-amber-500/10 border-amber-500/30',
      },
      {
        title: 'Bias-Safe Blind Hiring Mode',
        desc: 'Toggle blind screening in your pipeline to mask candidate names, photos, and colleges during initial evaluations, eliminating unconscious bias.',
        icon: EyeOff,
        color: 'text-purple-400 bg-purple-500/10 border-purple-500/30',
      },
      {
        title: 'Quick Response Promise',
        desc: 'Maintain your team’s response speed on time to earn the "Lights On" badge on all your job posts.',
        icon: ShieldCheck,
        color: 'text-teal-400 bg-teal-500/10 border-teal-500/30',
      },
    ],
    admin: [
      {
        title: 'Platform Health & Stats',
        desc: 'Real-time charts tracking application stages, company response rates, and activity logs.',
        icon: ShieldCheck,
        color: 'text-[#FFB020] bg-amber-500/10 border-amber-500/30',
      },
    ],
  };

  const steps = roleTours[user.role] || roleTours.candidate;
  const current = steps[step];
  const Icon = current.icon;
  const isLast = step === steps.length - 1;

  const handleNext = async () => {
    if (isLast) {
      await finishOnboarding();
      onClose();
    } else {
      setStep((prev) => prev + 1);
    }
  };

  const handleSkip = async () => {
    await finishOnboarding();
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleSkip} title="Pathlit Guided Orientation" maxWidth="max-w-lg">
      <div className="space-y-6 text-center py-2">
        <div className={`w-16 h-16 rounded-2xl mx-auto flex items-center justify-center border shadow-lg ${current.color}`}>
          <Icon className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <span className="text-[10px] uppercase font-bold tracking-widest text-[#FFB020] bg-[#FFB020]/10 px-2.5 py-0.5 rounded-full border border-[#FFB020]/20">
            Step {step + 1} of {steps.length}
          </span>
          <h3 className="font-heading text-xl font-bold text-white tracking-tight">
            {current.title}
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed max-w-sm mx-auto">
            {current.desc}
          </p>
        </div>

        
        <div className="flex items-center justify-center gap-2 pt-2">
          {steps.map((_, idx) => (
            <div
              key={idx}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx === step ? 'w-6 bg-[#FFB020]' : 'w-1.5 bg-slate-700'
              }`}
            />
          ))}
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-slate-800">
          <button
            onClick={handleSkip}
            className="text-xs font-semibold text-slate-400 hover:text-white"
          >
            Skip Orientation
          </button>

          <button
            onClick={handleNext}
            className="px-5 py-2.5 rounded-xl font-heading text-xs font-bold text-black bg-[#FFB020] hover:bg-amber-400 shadow-glow-amber transition-all flex items-center gap-1.5"
          >
            <span>{isLast ? "Let's Get Started" : 'Next Step'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default OnboardingTourModal;
