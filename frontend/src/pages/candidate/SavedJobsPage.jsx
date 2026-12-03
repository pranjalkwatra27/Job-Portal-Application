import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { apiClient } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { Bookmark, Briefcase, MapPin, DollarSign, Trash2, ArrowRight, Sparkles, Clock, Award } from 'lucide-react';

export const SavedJobsPage = () => {
  const { toggleSavedJob } = useAuth();
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSavedJobs();
  }, []);

  const fetchSavedJobs = async () => {
    setLoading(true);
    try {
      const data = await apiClient('/profile/saved-jobs');
      if (data.success) {
        setSavedJobs(data.savedJobs || []);
      }
    } catch (err) {
      console.error('Failed to load saved jobs:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (jobId) => {
    try {
      await toggleSavedJob(jobId);
      setSavedJobs((prev) => prev.filter((j) => j._id !== jobId));
    } catch (err) {
      console.error('Failed to remove bookmark:', err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="max-w-3xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#FFB020]/15 text-[#FFB020] border border-[#FFB020]/30 mb-2">
          <Bookmark className="w-3.5 h-3.5" />
          <span>Curated Targets</span>
        </div>
        <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          Saved Job Openings
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Bookmarked roles to prepare micro-challenges for or review transparent compensation models.
        </p>
      </div>

      {loading ? (
        <div className="min-h-[40vh] flex items-center justify-center">
          <div className="w-8 h-8 border-3 border-[#FFB020] border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : savedJobs.length === 0 ? (
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-12 text-center space-y-4">
          <Bookmark className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="font-heading font-bold text-lg text-white">No Saved Openings</h3>
          <p className="text-xs sm:text-sm text-slate-400 max-w-sm mx-auto">
            Browse verified openings and click the bookmark icon to save them for later review.
          </p>
          <Link
            to="/jobs"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#FFB020] text-slate-950 text-xs font-bold rounded-xl"
          >
            Explore Openings
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {savedJobs.map((job) => (
            <div
              key={job._id}
              className="bg-slate-900/90 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 shadow-lg flex flex-col justify-between transition-all group"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-400">
                    {job.company?.name || 'TechCorp Global'}
                  </span>
                  <button
                    onClick={() => handleRemove(job._id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 transition-colors"
                    title="Remove from saved"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <h3 className="font-heading font-bold text-base text-white group-hover:text-[#FFB020] transition-colors mt-1 line-clamp-1">
                  {job.title}
                </h3>

                <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                    {job.workMode || 'Hybrid'}
                  </span>
                  {job.challenge?.enabled && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#FFB020]/15 text-[#FFB020]">
                      ⚡ Micro-Challenge
                    </span>
                  )}
                  <span className="text-[10px] text-slate-500 font-mono">
                    {job.slaDays || 7}d SLA
                  </span>
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-800 flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-400 font-mono">
                  ₹{job.ctcRange?.min} - {job.ctcRange?.max} LPA
                </span>
                <Link
                  to={`/jobs/${job._id}`}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#FFB020] hover:underline"
                >
                  <span>Apply Now</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
