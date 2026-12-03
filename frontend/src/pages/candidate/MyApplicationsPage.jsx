import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Clock,
  Building,
  MapPin,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  Calendar,
  Download,
  Sparkles,
  ArrowRight,
  Award,
} from 'lucide-react';
import { api, downloadAuthenticatedBlob } from '../../services/api';
import { StageBadge, WorkModeBadge } from '../../components/common/Badge';
import { PathTimeline } from '../../components/pipeline/PathTimeline';
import { Modal } from '../../components/common/Modal';

export const MyApplicationsPage = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAppForInterview, setSelectedAppForInterview] = useState(null);
  const [selectedSlotIndex, setSelectedSlotIndex] = useState(0);
  const [bookingSlot, setBookingSlot] = useState(false);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const data = await api.get('/applications/me');
      if (data.success) {
        setApplications(data.applications || []);
      }
    } catch (err) {
      console.error('Failed to load applications:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadResume = async (app) => {
    try {
      await downloadAuthenticatedBlob('/profile/resume', 'Submitted_Resume.pdf');
    } catch (err) {
      alert(`Download error: ${err.message}`);
    }
  };

  const handleDownloadIcs = async (app) => {
    try {
      await downloadAuthenticatedBlob(`/applications/${app._id}/ics`, `interview-${app._id}.ics`);
    } catch (err) {
      alert(`Calendar download error: ${err.message}`);
    }
  };

  const handleBookSlot = async () => {
    if (!selectedAppForInterview) return;
    setBookingSlot(true);
    try {
      const res = await api.post(`/applications/${selectedAppForInterview._id}/book-slot`, {
        slotIndex: selectedSlotIndex,
      });
      if (res.success) {
        alert('Interview confirmed! Calendar invite prepared.');
        setSelectedAppForInterview(null);
        fetchApplications();
      }
    } catch (err) {
      alert(`Booking error: ${err.message}`);
    } finally {
      setBookingSlot(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 text-left">
      
      <div className="max-w-3xl">
        <span className="text-xs font-bold uppercase tracking-widest text-[#FFB020] bg-[#FFB020]/15 px-3 py-1 rounded-md border border-[#FFB020]/25">
          Candidate Hub
        </span>
        <h1 className="font-heading text-3xl font-extrabold text-white mt-2 tracking-tight">
          My Applications & Status
        </h1>
        <p className="mt-1.5 text-xs sm:text-sm text-slate-400">
          Track every job you applied to with clear updates and a 7-day response promise.
        </p>
      </div>

      {loading ? (
        <div className="space-y-4">
          <div className="bg-[#131D38] border border-[#1E293B] rounded-2xl p-6 h-48 animate-pulse" />
          <div className="bg-[#131D38] border border-[#1E293B] rounded-2xl p-6 h-48 animate-pulse" />
        </div>
      ) : applications.length === 0 ? (
        <div className="bg-[#131D38] border border-[#1E293B] rounded-3xl p-12 text-center shadow-xl space-y-4">
          <FileText className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="font-heading text-lg font-bold text-white">No applications yet</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
            You haven't applied to any jobs yet. Browse open roles and take short skill quizzes.
          </p>
          <Link
            to="/jobs"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-heading text-xs font-bold text-black bg-[#FFB020] hover:bg-amber-400 shadow-glow-amber transition-all"
          >
            <span>Explore Jobs with Proof Challenges</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {applications.map((app) => (
            <div
              key={app._id}
              className="bg-[#131D38] border border-[#1E293B] rounded-3xl p-6 sm:p-8 shadow-xl space-y-6 transition-all"
            >
              
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5">
                    <h2 className="font-heading text-lg sm:text-xl font-bold text-white">
                      {app.jobId?.title || 'Job Opening'}
                    </h2>
                    <StageBadge stage={app.stage} />
                  </div>
                  <p className="text-xs text-slate-400 flex items-center gap-2">
                    <span className="font-medium text-slate-300">{app.jobId?.company?.name || 'Hiring Team'}</span>
                    <span>•</span>
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{app.jobId?.location || 'Remote'}</span>
                    <span>•</span>
                    <WorkModeBadge mode={app.jobId?.workMode} />
                  </p>
                </div>

                
                <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
                  
                  {app.interviewSlots && app.interviewSlots.length > 0 && !app.selectedInterviewSlot && (
                    <button
                      onClick={() => {
                        setSelectedAppForInterview(app);
                        setSelectedSlotIndex(0);
                      }}
                      className="px-3.5 py-1.5 rounded-xl font-heading text-xs font-bold text-black bg-[#FFB020] hover:bg-amber-400 shadow-glow-amber transition-all flex items-center gap-1.5 animate-pulse"
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Select Interview Slot</span>
                    </button>
                  )}

                  
                  {app.selectedInterviewSlot && (
                    <button
                      onClick={() => handleDownloadIcs(app)}
                      className="px-3 py-1.5 rounded-xl text-xs font-bold text-sky-300 bg-sky-500/15 border border-sky-500/30 hover:bg-sky-500/25 transition-all flex items-center gap-1.5"
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Download .ics Calendar</span>
                    </button>
                  )}

                  
                  <button
                    onClick={() => handleDownloadResume(app)}
                    className="px-3 py-1.5 rounded-xl text-xs font-medium text-slate-300 bg-slate-900 border border-slate-800 hover:text-white transition-all flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5 text-slate-400" />
                    <span>View Submitted Resume</span>
                  </button>
                </div>
              </div>

              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-[#0E152A] border border-[#1E293B] text-xs">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Match Score</span>
                  <span className="font-heading font-bold text-[#FFB020] text-sm mt-0.5 block">
                    {app.matchAnalysis?.score || 85}% Competency Match
                  </span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Proof-of-Skill</span>
                  {app.challengeSubmission?.completed ? (
                    <span className="font-bold text-teal-400 text-sm mt-0.5 flex items-center gap-1">
                      <Award className="w-3.5 h-3.5" />
                      {app.challengeSubmission.percentage}% Verified
                    </span>
                  ) : (
                    <span className="text-slate-400 text-sm mt-0.5 block">Direct Profile Review</span>
                  )}
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Applied Date</span>
                  <span className="text-slate-200 text-sm mt-0.5 block">
                    {new Date(app.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                </div>
              </div>

              
              <PathTimeline application={app} />
            </div>
          ))}
        </div>
      )}

      
      <Modal
        isOpen={!!selectedAppForInterview}
        onClose={() => setSelectedAppForInterview(null)}
        title="Confirm Your Technical Interview Slot"
        maxWidth="max-w-md"
      >
        {selectedAppForInterview && (
          <div className="space-y-4 text-left">
            <p className="text-xs text-slate-300 leading-relaxed">
              The hiring team at <strong>{selectedAppForInterview.jobId?.company?.name}</strong> has proposed the following interview times. Choose the slot that works best for you:
            </p>

            <div className="space-y-2.5">
              {selectedAppForInterview.interviewSlots?.map((slot, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedSlotIndex(idx)}
                  className={`w-full p-3.5 rounded-xl border text-left text-xs transition-all flex items-center justify-between ${
                    selectedSlotIndex === idx
                      ? 'bg-[#FFB020]/15 border-[#FFB020] text-white shadow-glow-amber'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="space-y-0.5">
                    <p className="font-heading font-bold text-white">
                      {new Date(slot.date).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {slot.startTime} – {slot.endTime} ({slot.timezone || 'IST'})
                    </p>
                  </div>
                  <span className="text-[10px] font-bold text-teal-400">{slot.location}</span>
                </button>
              ))}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedAppForInterview(null)}
                className="px-4 py-2 text-xs text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={bookingSlot}
                onClick={handleBookSlot}
                className="px-5 py-2.5 rounded-xl font-heading text-xs font-bold text-black bg-[#FFB020] hover:bg-amber-400 transition-all shadow-glow-amber"
              >
                {bookingSlot ? 'Confirming...' : 'Book Selected Slot'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default MyApplicationsPage;
