import React from 'react';
import { CheckCircle2, Clock, AlertTriangle, ArrowRight, ShieldCheck, Sparkles, MessageSquare } from 'lucide-react';

const PATH_STAGES = [
  { key: 'applied', label: 'Applied' },
  { key: 'screening', label: 'Screening' },
  { key: 'shortlisted', label: 'Shortlisted' },
  { key: 'interview', label: 'Interview' },
  { key: 'offered', label: 'Offer Extended' },
  { key: 'hired', label: 'Hired' },
];

export const PathTimeline = ({ application }) => {
  if (!application) return null;

  const currentStage = application.stage;
  const isRejected = currentStage === 'rejected';

  const getStageIndex = (stageKey) => {
    return PATH_STAGES.findIndex((s) => s.key === stageKey);
  };

  const currentIndex = isRejected ? -1 : getStageIndex(currentStage);

  return (
    <div className="space-y-6">
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-[#0E152A] border border-[#1E293B]">
        <div className="flex items-center gap-2.5">
          <div className={`p-2 rounded-xl ${
            application.slaBreached
              ? 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
              : 'bg-amber-500/10 text-[#FFB020] border border-amber-500/30'
          }`}>
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-heading font-bold text-xs text-white">Anti-Ghosting SLA Guarantee</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-500/20 text-teal-300 border border-teal-500/30">
                Lights On
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {application.slaBreached ? (
                <strong className="text-rose-400">Response SLA breached! Recruiter flagged for platform review.</strong>
              ) : (
                <>Recruiter response guaranteed within <strong>{application.slaDays || 7} days</strong> of last update.</>
              )}
            </p>
          </div>
        </div>

        {application.slaRemainingHours !== undefined && !['offered', 'hired', 'rejected'].includes(currentStage) && (
          <div className="self-start sm:self-auto px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-right">
            <span className="text-[10px] text-slate-400 uppercase font-bold block">SLA Clock</span>
            <span className={`font-mono text-xs font-extrabold ${
              application.slaRemainingHours < 24 ? 'text-rose-400 animate-pulse' : 'text-[#FFB020]'
            }`}>
              {application.slaRemainingHours} hours remaining
            </span>
          </div>
        )}
      </div>

      
      <div className="relative py-4">
        
        <div className="absolute top-8 left-4 right-4 h-1 bg-slate-800 rounded-full z-0 hidden sm:block">
          {currentIndex >= 0 && (
            <div
              className="h-full bg-gradient-to-r from-teal-500 via-[#FFB020] to-amber-400 rounded-full transition-all duration-700 shadow-glow-amber"
              style={{
                width: `${(currentIndex / (PATH_STAGES.length - 1)) * 100}%`,
              }}
            />
          )}
        </div>

        
        <div className="grid grid-cols-2 sm:grid-cols-6 gap-4 relative z-10">
          {PATH_STAGES.map((s, idx) => {
            const isCompleted = currentIndex > idx;
            const isCurrent = currentIndex === idx;
            const historyItem = application.stageHistory?.find((h) => h.stage === s.key);

            return (
              <div key={s.key} className="flex flex-col items-center text-center space-y-2">
                <div
                  className={`w-10 h-10 rounded-2xl flex items-center justify-center transition-all ${
                    isCurrent
                      ? 'bg-[#FFB020] text-black font-extrabold shadow-glow-amber ring-4 ring-[#FFB020]/20 scale-110'
                      : isCompleted
                      ? 'bg-teal-500/20 text-teal-400 border border-teal-500/40'
                      : 'bg-slate-900 text-slate-500 border border-slate-800'
                  }`}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="w-5 h-5 text-teal-400" />
                  ) : isCurrent ? (
                    <Sparkles className="w-5 h-5 text-black" />
                  ) : (
                    <span className="text-xs font-bold">{idx + 1}</span>
                  )}
                </div>

                <div className="space-y-0.5">
                  <p className={`font-heading text-xs font-bold ${isCurrent ? 'text-[#FFB020]' : isCompleted ? 'text-white' : 'text-slate-500'}`}>
                    {s.label}
                  </p>
                  {historyItem && (
                    <p className="text-[10px] text-slate-400">
                      {new Date(historyItem.changedAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      
      {isRejected && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400" />
            <span>This application did not move forward to the next round.</span>
          </div>
          <span className="text-[11px] font-semibold text-rose-200">
            Log reflections in your Career Journal →
          </span>
        </div>
      )}

      
      {application.recruiterNotes && application.recruiterNotes.length > 0 && (
        <div className="p-4 rounded-2xl bg-[#0E152A] border border-[#1E293B] space-y-2">
          <div className="flex items-center gap-2 text-xs font-heading font-bold text-slate-200">
            <MessageSquare className="w-3.5 h-3.5 text-[#FFB020]" />
            <span>Recruiter Notes & Hiring Signals</span>
          </div>
          <div className="space-y-2">
            {application.recruiterNotes.map((note, nIdx) => (
              <div key={nIdx} className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-xs">
                <p className="text-slate-200 leading-relaxed italic">"{note.note}"</p>
                <p className="text-[10px] text-slate-400 mt-1 font-medium">
                  — {note.authorName} ({new Date(note.createdAt).toLocaleDateString()})
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default PathTimeline;
