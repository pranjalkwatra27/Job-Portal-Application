import React from 'react';
import { Award, Clock, AlertTriangle, ArrowRight, CheckCircle2, ChevronRight, User } from 'lucide-react';

const COLUMNS = [
  { id: 'applied', label: 'Applied', color: 'border-slate-700 bg-slate-900/60' },
  { id: 'screening', label: 'Screening', color: 'border-sky-800 bg-sky-950/30' },
  { id: 'shortlisted', label: 'Shortlisted', color: 'border-amber-800 bg-amber-950/30' },
  { id: 'interview', label: 'Interview', color: 'border-purple-800 bg-purple-950/30' },
  { id: 'offered', label: 'Offered', color: 'border-emerald-800 bg-emerald-950/30' },
  { id: 'hired', label: 'Hired', color: 'border-teal-700 bg-teal-950/40' },
];

export const KanbanPipeline = ({ applicants, onSelectApplicant, onMoveStage }) => {
  const getColApplicants = (colId) => {
    return applicants.filter((a) => a.stage === colId);
  };

  return (
    <div className="overflow-x-auto pb-4">
      <div className="flex gap-4 min-w-[1100px]">
        {COLUMNS.map((col) => {
          const colApps = getColApplicants(col.id);
          return (
            <div
              key={col.id}
              className={`flex-1 rounded-2xl border ${col.color} p-3 flex flex-col min-h-[500px] max-h-[750px] shadow-sm`}
            >
              
              <div className="flex items-center justify-between pb-3 mb-2 border-b border-slate-800/80 px-1">
                <span className="font-heading font-bold text-xs uppercase tracking-wider text-slate-200">
                  {col.label}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-800 text-slate-300">
                  {colApps.length}
                </span>
              </div>

              
              <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
                {colApps.length === 0 ? (
                  <div className="h-32 flex items-center justify-center text-[11px] text-slate-500 italic text-center">
                    No candidates in {col.label}
                  </div>
                ) : (
                  colApps.map((app) => (
                    <div
                      key={app._id}
                      onClick={() => onSelectApplicant(app)}
                      className="p-3.5 rounded-xl bg-[#0E152A] hover:bg-[#131D38] border border-slate-800 hover:border-[#FFB020]/40 transition-all cursor-pointer shadow-sm text-left space-y-2.5 group"
                    >
                      
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-heading font-bold text-xs text-white group-hover:text-[#FFB020] transition-colors truncate">
                            {app.candidateId?.name || 'Candidate'}
                          </p>
                          {app.matchAnalysis?.score && (
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-extrabold bg-[#FFB020]/10 text-[#FFB020] border border-[#FFB020]/20 shrink-0">
                              {app.matchAnalysis.score}% Match
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-400 truncate mt-0.5">
                          {app.job?.title || 'Job Post'}
                        </p>
                      </div>

                      
                      <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                        {app.challengeSubmission?.completed && (
                          <span className="px-2 py-0.5 rounded-md font-bold bg-teal-500/10 text-teal-400 border border-teal-500/30 flex items-center gap-1">
                            <Award className="w-3 h-3" />
                            <span>{app.challengeSubmission.percentage}% Proof</span>
                          </span>
                        )}

                        {app.slaBreached ? (
                          <span className="px-2 py-0.5 rounded-md font-bold bg-rose-500/10 text-rose-400 border border-rose-500/30 flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" />
                            <span>SLA Breached</span>
                          </span>
                        ) : app.slaRemainingHours !== undefined ? (
                          <span className="px-2 py-0.5 rounded-md font-medium bg-slate-800 text-slate-300">
                            {app.slaRemainingHours}h SLA
                          </span>
                        ) : null}
                      </div>

                      
                      <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-400">
                        <span>{new Date(app.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}</span>
                        <span className="group-hover:translate-x-0.5 transition-transform text-[#FFB020] font-semibold flex items-center gap-0.5">
                          <span>Inspect</span>
                          <ChevronRight className="w-3 h-3" />
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default KanbanPipeline;
