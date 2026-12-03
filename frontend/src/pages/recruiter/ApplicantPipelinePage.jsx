import React, { useState, useEffect } from 'react';
import {
  Users,
  Search,
  Filter,
  ArrowRight,
  Download,
  Calendar,
  CheckCircle2,
  XCircle,
  Clock,
  Sparkles,
  MessageSquare,
  ShieldCheck,
  EyeOff,
  Eye,
  Kanban,
  Table as TableIcon,
  Plus,
} from 'lucide-react';
import { api, downloadAuthenticatedBlob } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { StageBadge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { KanbanPipeline } from '../../components/pipeline/KanbanPipeline';

const STAGES = ['applied', 'screening', 'shortlisted', 'interview', 'offered', 'hired', 'rejected'];

export const ApplicantPipelinePage = () => {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState('all');
  const [selectedStage, setSelectedStage] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);

  const [viewMode, setViewMode] = useState('kanban');

  const [blindMode, setBlindMode] = useState(false);

  const [reviewApplicant, setReviewApplicant] = useState(null);
  const [targetStage, setTargetStage] = useState('');
  const [stageNote, setStageNote] = useState('');
  const [updatingStage, setUpdatingStage] = useState(false);

  const [newNote, setNewNote] = useState('');
  const [addingNote, setAddingNote] = useState(false);

  const [interviewModalOpen, setInterviewModalOpen] = useState(false);
  const [proposeSlots, setProposeSlots] = useState([
    { date: '2026-11-26', startTime: '14:00', endTime: '15:00', location: 'Pathlit Video Interview Room' },
    { date: '2026-11-27', startTime: '11:00', endTime: '12:00', location: 'Pathlit Video Interview Room' },
    { date: '2026-11-28', startTime: '16:00', endTime: '17:00', location: 'Pathlit Video Interview Room' },
  ]);
  const [submittingSlots, setSubmittingSlots] = useState(false);

  useEffect(() => {
    fetchPipelineData();
  }, [user, blindMode]);

  const fetchPipelineData = async () => {
    setLoading(true);
    try {
      const recruiterId = user?.id || user?._id;
      let jobsRes = await api.get(`/jobs?recruiterId=${recruiterId}&status=all`);
      let recruiterJobs = jobsRes.jobs || [];

      if (recruiterJobs.length === 0) {
        const fallbackRes = await api.get('/jobs?status=all');
        recruiterJobs = fallbackRes.jobs || [];
      }
      setJobs(recruiterJobs);

      let allApplicants = [];
      for (const j of recruiterJobs.slice(0, 10)) {
        try {
          const appRes = await api.get(`/jobs/${j._id}/applicants?blindMode=${blindMode}`);
          if (appRes.success && appRes.applicants) {
            const mapped = appRes.applicants.map((a) => ({
              ...a,
              job: a.job || appRes.job,
            }));
            allApplicants = [...allApplicants, ...mapped];
          }
        } catch (e) {}
      }
      setApplicants(allApplicants);
    } catch (err) {
      console.error('Failed to load applicants:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenReview = (app) => {
    setReviewApplicant(app);
    setTargetStage(app.stage);
    setStageNote('');
  };

  const handleStageTransition = async () => {
    if (!reviewApplicant || targetStage === reviewApplicant.stage) return;

    setUpdatingStage(true);
    try {
      const res = await api.patch(`/applications/${reviewApplicant._id}/stage`, {
        stage: targetStage,
        note: stageNote || `Candidate transitioned to ${targetStage}`,
      });

      if (res.success) {
        setApplicants((prev) =>
          prev.map((a) => (a._id === reviewApplicant._id ? { ...a, stage: targetStage } : a))
        );
        setReviewApplicant(null);
      }
    } catch (err) {
      alert(`Stage transition failed: ${err.message}`);
    } finally {
      setUpdatingStage(false);
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!newNote.trim() || !reviewApplicant) return;

    setAddingNote(true);
    try {
      const res = await api.post(`/applications/${reviewApplicant._id}/notes`, {
        note: newNote.trim(),
      });
      if (res.success) {
        setReviewApplicant({
          ...reviewApplicant,
          recruiterNotes: res.notes,
        });
        setNewNote('');
      }
    } catch (err) {
      alert(`Note error: ${err.message}`);
    } finally {
      setAddingNote(false);
    }
  };

  const handleViewResume = async (app) => {
    try {
      const filename = `${(app.candidateId?.name || 'Candidate').replace(/\s+/g, '_')}_Resume.pdf`;
      await downloadAuthenticatedBlob(`/applications/${app._id}/resume`, filename);
    } catch (err) {
      alert(`Resume access error: ${err.message}`);
    }
  };

  const handleProposeInterview = async (e) => {
    e.preventDefault();
    if (!reviewApplicant) return;

    setSubmittingSlots(true);
    try {
      const res = await api.post(`/applications/${reviewApplicant._id}/interview-slots`, {
        slots: proposeSlots,
      });
      if (res.success) {
        alert('Interview slots dispatched to candidate! Stage updated to Interview.');
        setInterviewModalOpen(false);
        setReviewApplicant(null);
        fetchPipelineData();
      }
    } catch (err) {
      alert(`Failed to propose slots: ${err.message}`);
    } finally {
      setSubmittingSlots(false);
    }
  };

  const filteredApplicants = applicants.filter((app) => {
    const matchesJob = selectedJobId === 'all' || app.jobId === selectedJobId || app.job?._id === selectedJobId;
    const matchesStage = selectedStage === 'all' || app.stage === selectedStage;
    const matchesSearch =
      !searchQuery ||
      app.candidateId?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.job?.title?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesJob && matchesStage && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#131D38] border border-[#1E293B] p-6 sm:p-8 rounded-3xl shadow-xl">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#FFB020] bg-[#FFB020]/15 px-3 py-1 rounded-md border border-[#FFB020]/25">
            Pathlit Hiring Pipeline
          </span>
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-white mt-2 tracking-tight">
            Applicant Pipeline
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-400">
            Track candidates across the live hiring path with anti-ghosting SLA monitors and blind evaluation mode.
          </p>
        </div>

        
        <div className="flex items-center gap-3">
          
          <button
            onClick={() => setBlindMode(!blindMode)}
            className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-2 border transition-all ${
              blindMode
                ? 'bg-purple-500/20 text-purple-300 border-purple-500/40 shadow-glow-amber'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700'
            }`}
            title="Masks candidate name, photos, and universities during screening to eliminate unconscious bias"
          >
            {blindMode ? <EyeOff className="w-4 h-4 text-purple-400" /> : <Eye className="w-4 h-4 text-slate-400" />}
            <span>Bias-Safe Mode: {blindMode ? 'ON' : 'OFF'}</span>
          </button>

          
          <div className="flex items-center bg-slate-900 border border-slate-800 p-1 rounded-xl">
            <button
              onClick={() => setViewMode('kanban')}
              className={`p-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                viewMode === 'kanban' ? 'bg-[#FFB020] text-black font-extrabold' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Kanban className="w-3.5 h-3.5" />
              <span>Board</span>
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                viewMode === 'table' ? 'bg-[#FFB020] text-black font-extrabold' : 'text-slate-400 hover:text-white'
              }`}
            >
              <TableIcon className="w-3.5 h-3.5" />
              <span>Table</span>
            </button>
          </div>
        </div>
      </div>

      
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-[#0E152A] border border-[#1E293B]">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by candidate or job..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-900 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-[#FFB020]"
          />
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <select
            value={selectedJobId}
            onChange={(e) => setSelectedJobId(e.target.value)}
            className="text-xs bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-[#FFB020]"
          >
            <option value="all">All Job Posts ({jobs.length})</option>
            {jobs.map((j) => (
              <option key={j._id} value={j._id}>
                {j.title}
              </option>
            ))}
          </select>

          <select
            value={selectedStage}
            onChange={(e) => setSelectedStage(e.target.value)}
            className="text-xs bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-[#FFB020] capitalize"
          >
            <option value="all">All Stages</option>
            {STAGES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      
      {viewMode === 'kanban' ? (
        <KanbanPipeline
          applicants={filteredApplicants}
          onSelectApplicant={handleOpenReview}
          onMoveStage={(app, nextStage) => {
            setReviewApplicant(app);
            setTargetStage(nextStage);
          }}
        />
      ) : (

        <div className="bg-[#131D38] border border-[#1E293B] rounded-3xl shadow-xl overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-xs text-slate-400">Loading applicants...</div>
          ) : filteredApplicants.length === 0 ? (
            <div className="p-12 text-center text-xs text-slate-400 space-y-2">
              <Users className="h-10 w-10 text-slate-600 mx-auto" />
              <p className="font-bold text-white">No applicants matching filter criteria.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#0B1020] border-b border-[#1E293B] text-slate-400 font-bold uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="py-4 px-6">Candidate</th>
                    <th className="py-4 px-4">Job Post</th>
                    <th className="py-4 px-4">Stage</th>
                    <th className="py-4 px-4">Score & Match</th>
                    <th className="py-4 px-4">Reply Timer</th>
                    <th className="py-4 px-6 text-right">Profile</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#1E293B]">
                  {filteredApplicants.map((app) => (
                    <tr key={app._id} className="hover:bg-slate-900/60 transition-colors">
                      <td className="py-4 px-6">
                        <p className="font-bold text-white">{app.candidateId?.name || 'Candidate'}</p>
                        <p className="text-[11px] text-slate-400">{app.candidateId?.email}</p>
                      </td>

                      <td className="py-4 px-4">
                        <p className="font-semibold text-white">{app.job?.title || 'Job Opening'}</p>
                        <p className="text-[11px] text-slate-400">{app.job?.company?.name || 'Company'}</p>
                      </td>

                      <td className="py-4 px-4">
                        <StageBadge stage={app.stage} />
                      </td>

                      <td className="py-4 px-4 text-slate-200">
                        {app.matchAnalysis?.score ? (
                          <span className="font-bold text-[#FFB020]">{app.matchAnalysis.score}% Match</span>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                        {app.challengeSubmission?.completed && (
                          <span className="block text-[10px] text-teal-400 font-medium">
                            Proof: {app.challengeSubmission.percentage}%
                          </span>
                        )}
                      </td>

                      <td className="py-4 px-4">
                        {app.slaBreached ? (
                          <span className="text-rose-400 font-bold text-[11px]">Breached</span>
                        ) : app.slaRemainingHours !== undefined ? (
                          <span className="text-slate-300 font-mono text-[11px]">{app.slaRemainingHours}h</span>
                        ) : (
                          <span className="text-slate-500">—</span>
                        )}
                      </td>

                      <td className="py-4 px-6 text-right">
                        <button
                          onClick={() => handleOpenReview(app)}
                          className="px-3.5 py-1.5 text-xs font-bold font-heading text-black bg-[#FFB020] hover:bg-amber-400 rounded-xl shadow-glow-amber transition-all"
                        >
                          Inspect
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      
      <Modal
        isOpen={!!reviewApplicant}
        onClose={() => setReviewApplicant(null)}
        title="Candidate Profile & Hiring Stage"
        maxWidth="max-w-3xl"
      >
        {reviewApplicant && (
          <div className="space-y-6 text-left">
            
            <div className="p-4 rounded-2xl bg-[#0E152A] border border-[#1E293B] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-heading font-bold text-base text-white">
                    {reviewApplicant.candidateId?.name}
                  </h3>
                  {reviewApplicant.blindMasked && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-500/20 text-purple-300">
                      Blind Reviewed
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400">
                  Applied for <strong className="text-white">{reviewApplicant.job?.title}</strong>
                </p>
              </div>

              
              <button
                type="button"
                onClick={() => handleViewResume(reviewApplicant)}
                className="px-3 py-1.5 rounded-xl border border-teal-500/30 text-teal-300 bg-teal-500/10 hover:bg-teal-500/20 text-xs font-bold flex items-center gap-1.5 transition-all self-start sm:self-auto"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Stream Verified PDF</span>
              </button>
            </div>

            
            {reviewApplicant.matchAnalysis && (
              <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-heading font-bold text-white flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-[#FFB020]" />
                    Explainable Match Analysis
                  </span>
                  <span className="font-mono font-bold text-[#FFB020] text-sm">
                    {reviewApplicant.matchAnalysis.score}% Match
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {reviewApplicant.matchAnalysis.summary}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {reviewApplicant.matchAnalysis.matchingSkills?.map((ms, idx) => (
                    <span key={idx} className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-teal-500/20 text-teal-300">
                      ✓ {ms}
                    </span>
                  ))}
                  {reviewApplicant.matchAnalysis.missingSkills?.map((ms, idx) => (
                    <span key={idx} className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-slate-800 text-slate-400">
                      - {ms}
                    </span>
                  ))}
                </div>
              </div>
            )}

            
            <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">
                Move Candidate Along the Path (FSM Pipeline)
              </label>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {STAGES.map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setTargetStage(st)}
                    className={`p-2.5 rounded-xl text-xs font-bold capitalize transition-all border ${
                      targetStage === st
                        ? 'bg-[#FFB020] text-black border-[#FFB020] shadow-glow-amber'
                        : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:bg-slate-700'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              <textarea
                rows={2}
                placeholder="Optional feedback note for candidate timeline..."
                value={stageNote}
                onChange={(e) => setStageNote(e.target.value)}
                className="w-full p-2.5 text-xs bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500"
              />

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setInterviewModalOpen(true)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-sky-400 bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/30 transition-all flex items-center gap-1.5"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Propose Interview Slots</span>
                </button>

                <button
                  type="button"
                  disabled={updatingStage || targetStage === reviewApplicant.stage}
                  onClick={handleStageTransition}
                  className="px-5 py-2.5 rounded-xl font-heading text-xs font-bold text-black bg-[#FFB020] hover:bg-amber-400 disabled:opacity-40 shadow-glow-amber transition-all"
                >
                  {updatingStage ? 'Transitioning...' : `Confirm Move to ${targetStage.toUpperCase()}`}
                </button>
              </div>
            </div>

            
            <div className="space-y-3">
              <h4 className="font-heading font-bold text-xs text-white uppercase tracking-wider flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4 text-[#FFB020]" />
                Internal Evaluation Notes
              </h4>

              <form onSubmit={handleAddNote} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Append internal hiring note..."
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  className="flex-1 p-2.5 text-xs bg-slate-900 border border-slate-800 rounded-xl text-white placeholder-slate-500"
                />
                <button
                  type="submit"
                  disabled={addingNote || !newNote.trim()}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-black bg-[#FFB020] hover:bg-amber-400 disabled:opacity-40"
                >
                  Post Note
                </button>
              </form>

              <div className="space-y-2 max-h-40 overflow-y-auto">
                {reviewApplicant.recruiterNotes?.map((n, idx) => (
                  <div key={idx} className="p-3 bg-slate-900 border border-slate-800 rounded-xl text-xs">
                    <p className="text-slate-200">{n.note}</p>
                    <p className="text-[10px] text-slate-500 mt-1">
                      — {n.authorName} ({new Date(n.createdAt).toLocaleDateString()})
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>

      
      <Modal
        isOpen={interviewModalOpen}
        onClose={() => setInterviewModalOpen(false)}
        title="Propose Interview Slots (Anti-Ghosting Integration)"
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleProposeInterview} className="space-y-4 text-left">
          <p className="text-xs text-slate-400 leading-relaxed">
            Provide up to 3 time slots. The candidate chooses one and both of you receive an automated calendar invite with .ics download.
          </p>

          <div className="space-y-3">
            {proposeSlots.map((slot, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                <span className="text-[11px] font-bold text-[#FFB020]">Slot #{idx + 1}</span>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="date"
                    value={slot.date}
                    onChange={(e) => {
                      const updated = [...proposeSlots];
                      updated[idx].date = e.target.value;
                      setProposeSlots(updated);
                    }}
                    className="p-2 text-xs bg-slate-800 border border-slate-700 rounded-lg text-white"
                  />
                  <input
                    type="time"
                    value={slot.startTime}
                    onChange={(e) => {
                      const updated = [...proposeSlots];
                      updated[idx].startTime = e.target.value;
                      setProposeSlots(updated);
                    }}
                    className="p-2 text-xs bg-slate-800 border border-slate-700 rounded-lg text-white"
                  />
                  <input
                    type="time"
                    value={slot.endTime}
                    onChange={(e) => {
                      const updated = [...proposeSlots];
                      updated[idx].endTime = e.target.value;
                      setProposeSlots(updated);
                    }}
                    className="p-2 text-xs bg-slate-800 border border-slate-700 rounded-lg text-white"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setInterviewModalOpen(false)}
              className="px-4 py-2 text-xs text-slate-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submittingSlots}
              className="px-5 py-2.5 rounded-xl font-heading text-xs font-bold text-black bg-[#FFB020] hover:bg-amber-400 transition-all shadow-glow-amber"
            >
              {submittingSlots ? 'Sending...' : 'Dispatch Slots to Candidate'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ApplicantPipelinePage;
