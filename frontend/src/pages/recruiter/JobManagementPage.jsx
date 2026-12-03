import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { apiClient } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { JobEditorModal } from './JobEditorModal';
import {
  Briefcase,
  Plus,
  Edit,
  Eye,
  CheckCircle,
  XCircle,
  Users,
  Search,
  Filter,
  ArrowRight,
  Sparkles,
  Award,
  Clock,
  DollarSign,
} from 'lucide-react';

export const JobManagementPage = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchFilter, setSearchFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [editorModalOpen, setEditorModalOpen] = useState(searchParams.get('action') === 'create');
  const [jobToEdit, setJobToEdit] = useState(null);

  useEffect(() => {
    fetchRecruiterJobs();
  }, [user]);

  const fetchRecruiterJobs = async () => {
    setLoading(true);
    try {
      const recruiterId = user?.id || user?._id;
      let data = await apiClient(`/jobs?recruiterId=${recruiterId}&status=all`);
      let recruiterJobs = data.jobs || [];

      if (recruiterJobs.length === 0) {
        const allRes = await apiClient('/jobs?status=all');
        recruiterJobs = allRes.jobs || [];
      }

      setJobs(recruiterJobs);
    } catch (err) {
      console.error('Failed to load jobs:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleJobStatus = async (job) => {
    const nextStatus = job.status === 'active' ? 'closed' : 'active';
    try {
      const res = await apiClient(`/jobs/${job._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.success) {
        setJobs((prev) =>
          prev.map((j) => (j._id === job._id ? { ...j, status: nextStatus } : j))
        );
      }
    } catch (err) {
      alert(`Failed to update status: ${err.message}`);
    }
  };

  const handleJobSaved = (savedJob) => {
    setJobs((prev) => {
      const exists = prev.some((j) => j._id === savedJob._id);
      if (exists) {
        return prev.map((j) => (j._id === savedJob._id ? savedJob : j));
      }
      return [savedJob, ...prev];
    });
  };

  const filteredJobs = jobs.filter((j) => {
    const matchesSearch =
      j.title.toLowerCase().includes(searchFilter.toLowerCase()) ||
      j.location.toLowerCase().includes(searchFilter.toLowerCase());
    const matchesStatus = statusFilter === 'all' || j.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#FFB020]/15 text-[#FFB020] border border-[#FFB020]/30 mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>My Jobs</span>
          </div>
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Job Posts & Skill Quizzes
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-400">
            Post jobs, add short skill quizzes, and set how fast you will reply.
          </p>
        </div>

        <button
          onClick={() => {
            setJobToEdit(null);
            setEditorModalOpen(true);
          }}
          className="inline-flex items-center gap-2 px-5 py-3 text-xs font-bold font-heading text-slate-950 bg-[#FFB020] hover:bg-[#F59E0B] rounded-xl shadow-lg shadow-[#FFB020]/20 transition-all self-start sm:self-auto active:scale-[0.98]"
        >
          <Plus className="h-4 w-4" />
          <span>Publish New Opening</span>
        </button>
      </div>

      
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-lg flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-3 w-full sm:w-auto flex-1">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search openings by title or location..."
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            className="w-full text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none bg-transparent"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full sm:w-auto px-3 py-2 text-xs rounded-xl border border-slate-700 bg-slate-800 text-slate-200 focus:outline-none focus:ring-1 focus:ring-[#FFB020]"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active Only</option>
            <option value="closed">Closed Only</option>
          </select>
        </div>
      </div>

      
      {loading ? (
        <div className="min-h-[40vh] flex items-center justify-center">
          <div className="w-8 h-8 border-3 border-[#FFB020] border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : filteredJobs.length === 0 ? (
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-12 text-center space-y-4">
          <Briefcase className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="font-heading font-bold text-base text-white">No Openings Found</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            You don't have any job posts matching this filter.
          </p>
          <button
            onClick={() => {
              setJobToEdit(null);
              setEditorModalOpen(true);
            }}
            className="px-4 py-2 bg-[#FFB020] text-slate-950 text-xs font-bold rounded-xl"
          >
            Create Job Opening
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredJobs.map((job) => (
            <div
              key={job._id}
              className="bg-slate-900/90 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 shadow-lg flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition-all"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                    job.status === 'active'
                      ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                      : 'bg-slate-800 text-slate-400 border border-slate-700'
                  }`}>
                    {job.status}
                  </span>
                  <span className="text-xs font-mono font-bold text-emerald-400">
                    ₹{job.ctcRange?.min} - {job.ctcRange?.max} LPA
                  </span>
                  <span className="text-slate-600">&bull;</span>
                  <span className="text-xs text-slate-400">{job.workMode || 'Hybrid'}</span>
                  {job.challenge?.enabled && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#FFB020]/15 text-[#FFB020] border border-[#FFB020]/30">
                      ⚡ Micro-Challenge ({job.challenge.timeLimitMinutes || 20}m)
                    </span>
                  )}
                </div>

                <h3 className="font-heading font-bold text-base text-white mt-1.5">
                  {job.title}
                </h3>

                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 mt-2">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-500" />
                    Response SLA: <strong className="text-slate-300">{job.slaDays || 7} Days</strong>
                  </span>
                  <span className="text-slate-600">&bull;</span>
                  <span>Location: {job.location || 'India'}</span>
                  <span className="text-slate-600">&bull;</span>
                  <span>Experience: {job.minExp} - {job.maxExp} yrs</span>
                </div>
              </div>

              
              <div className="flex items-center gap-2 self-end lg:self-center shrink-0">
                <Link
                  to={`/recruiter/applicants?jobId=${job._id}`}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition-colors flex items-center gap-1.5"
                >
                  <Users className="w-3.5 h-3.5 text-[#14B8A6]" />
                  <span>Pipeline</span>
                </Link>

                <button
                  onClick={() => {
                    setJobToEdit(job);
                    setEditorModalOpen(true);
                  }}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-colors"
                  title="Edit Opening"
                >
                  <Edit className="w-4 h-4" />
                </button>

                <button
                  onClick={() => handleToggleJobStatus(job)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold border transition-colors ${
                    job.status === 'active'
                      ? 'border-rose-500/30 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20'
                      : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
                  }`}
                >
                  {job.status === 'active' ? 'Close Opening' : 'Reactivate'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      
      <JobEditorModal
        isOpen={editorModalOpen}
        onClose={() => setEditorModalOpen(false)}
        jobToEdit={jobToEdit}
        onJobSaved={handleJobSaved}
      />
    </div>
  );
};
