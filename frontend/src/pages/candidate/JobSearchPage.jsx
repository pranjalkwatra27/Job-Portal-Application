import React, { useState, useEffect } from 'react';
import { useLocation, Link, useNavigate, useSearchParams } from 'react-router-dom';
import { apiClient } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { WorkModeBadge, StatusBadge } from '../../components/common/Badge';
import { CardSkeleton } from '../../components/common/SkeletonLoader';
import {
  Search,
  MapPin,
  Briefcase,
  DollarSign,
  Clock,
  Bookmark,
  CheckCircle2,
  AlertCircle,
  Filter,
  X,
  ArrowRight,
  Sparkles,
  LayoutGrid,
  List,
  Building2,
  ChevronRight,
  Award,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';

const COMMON_SKILLS = [
  'React',
  'Node.js',
  'TypeScript',
  'JavaScript',
  'Express',
  'MongoDB',
  'Python',
  'Tailwind CSS',
  'Docker',
  'AWS',
];

export const JobSearchPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, isJobSaved, toggleSavedJob } = useAuth();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalJobs, setTotalJobs] = useState(0);

  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [locationFilter, setLocationFilter] = useState(searchParams.get('location') || '');
  const [workMode, setWorkMode] = useState(searchParams.get('workMode') || 'All');
  const [minExp, setMinExp] = useState(searchParams.get('minExp') || '');
  const [ctcMin, setCtcMin] = useState(searchParams.get('ctcMin') || '');
  const [hasChallengeOnly, setHasChallengeOnly] = useState(false);
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [sortBy, setSortBy] = useState('newest');
  const [viewMode, setViewMode] = useState('grid');

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchQuery.trim()) params.append('q', searchQuery.trim());
      if (locationFilter.trim()) params.append('location', locationFilter.trim());
      if (workMode !== 'All') params.append('workMode', workMode);
      if (minExp !== '') params.append('minExp', minExp);
      if (ctcMin !== '') params.append('ctcMin', ctcMin);
      if (hasChallengeOnly) params.append('hasChallenge', 'true');
      if (selectedSkills.length > 0) params.append('skills', selectedSkills.join(','));
      params.append('sort', sortBy);
      params.append('status', 'active');

      const data = await apiClient(`/jobs?${params.toString()}`);
      if (data.success) {
        setJobs(data.jobs || []);
        setTotalJobs(data.total || 0);
      }
    } catch (err) {
      console.error('Failed to load jobs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [workMode, minExp, ctcMin, hasChallengeOnly, selectedSkills, sortBy]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchJobs();
  };

  const toggleSkill = (skill) => {
    setSelectedSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const handleBookmark = async (e, jobId) => {
    e.stopPropagation();
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      await toggleSavedJob(jobId);
    } catch (err) {
      console.error('Failed to toggle bookmark:', err);
    }
  };

  const clearAllFilters = () => {
    setSearchQuery('');
    setLocationFilter('');
    setWorkMode('All');
    setMinExp('');
    setCtcMin('');
    setHasChallengeOnly(false);
    setSelectedSkills([]);
  };

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    locationFilter.trim() !== '' ||
    workMode !== 'All' ||
    minExp !== '' ||
    ctcMin !== '' ||
    hasChallengeOnly ||
    selectedSkills.length > 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      
      <div className="mb-8 max-w-3xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#FFB020]/15 text-[#FFB020] border border-[#FFB020]/30 mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Transparent, Skill-First Openings</span>
        </div>
        <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          Find Your New Path
        </h1>
      </div>

      
      <div className="mb-8">
        <form
          onSubmit={handleSearchSubmit}
          className="bg-slate-900/90 border border-slate-800 rounded-2xl p-2 sm:p-2.5 shadow-xl hover:border-slate-700 transition-all flex flex-col sm:flex-row items-center gap-2 backdrop-blur-sm"
        >
          <div className="flex-1 flex items-center gap-3 px-3.5 py-2 w-full">
            <Search className="h-5 w-5 text-[#FFB020] shrink-0" />
            <input
              type="text"
              placeholder="Job title, technical skills, or company name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none bg-transparent"
            />
          </div>

          <div className="sm:border-l border-slate-800 flex-1 flex items-center gap-3 px-3.5 py-2 w-full">
            <MapPin className="h-5 w-5 text-slate-400 shrink-0" />
            <input
              type="text"
              placeholder="City, region, or 'Remote'..."
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              className="w-full text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none bg-transparent"
            />
          </div>

          <button
            type="submit"
            className="w-full sm:w-auto px-6 py-3 bg-[#FFB020] hover:bg-[#F59E0B] text-slate-950 font-heading font-bold text-xs sm:text-sm rounded-xl shadow-md transition-all shrink-0 flex items-center justify-center gap-2 active:scale-[0.98]"
          >
            <Search className="h-4 w-4" />
            Find Openings
          </button>
        </form>
      </div>

      
      {hasActiveFilters && (
        <div className="mb-6 flex flex-wrap items-center gap-2 p-3 bg-slate-900/80 rounded-xl border border-slate-800 text-xs">
          <span className="font-bold text-slate-400">Active Filters:</span>
          {searchQuery && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 text-[#FFB020] border border-slate-700">
              Query: "{searchQuery}"
              <X className="w-3 h-3 cursor-pointer hover:text-white" onClick={() => setSearchQuery('')} />
            </span>
          )}
          {locationFilter && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 text-white border border-slate-700">
              Location: "{locationFilter}"
              <X className="w-3 h-3 cursor-pointer hover:text-white" onClick={() => setLocationFilter('')} />
            </span>
          )}
          {workMode !== 'All' && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 text-[#14B8A6] border border-slate-700">
              Mode: {workMode}
              <X className="w-3 h-3 cursor-pointer hover:text-white" onClick={() => setWorkMode('All')} />
            </span>
          )}
          {minExp !== '' && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 text-white border border-slate-700">
              Exp &le; {minExp} yrs
              <X className="w-3 h-3 cursor-pointer hover:text-white" onClick={() => setMinExp('')} />
            </span>
          )}
          {ctcMin !== '' && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 text-emerald-400 border border-slate-700">
              CTC &ge; ₹{ctcMin} LPA
              <X className="w-3 h-3 cursor-pointer hover:text-white" onClick={() => setCtcMin('')} />
            </span>
          )}
          {hasChallengeOnly && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FFB020]/20 text-[#FFB020] border border-[#FFB020]/40">
              ⚡ Proof-of-Skill Only
              <X className="w-3 h-3 cursor-pointer hover:text-white" onClick={() => setHasChallengeOnly(false)} />
            </span>
          )}
          {selectedSkills.map((skill) => (
            <span key={skill} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
              {skill}
              <X className="w-3 h-3 cursor-pointer hover:text-white" onClick={() => toggleSkill(skill)} />
            </span>
          ))}

          <button
            onClick={clearAllFilters}
            className="ml-auto text-xs font-bold text-[#FFB020] hover:underline"
          >
            Clear All
          </button>
        </div>
      )}

      
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <span className="font-heading font-bold text-sm text-white flex items-center gap-2">
                <Filter className="w-4 h-4 text-[#FFB020]" />
                Filter Roles
              </span>
              {hasActiveFilters && (
                <button
                  onClick={clearAllFilters}
                  className="text-[11px] font-semibold text-slate-400 hover:text-[#FFB020]"
                >
                  Reset
                </button>
              )}
            </div>

            
            <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-[#FFB020]" />
                  Proof-of-Skill
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">Has micro-challenge</div>
              </div>
              <input
                type="checkbox"
                checked={hasChallengeOnly}
                onChange={(e) => setHasChallengeOnly(e.target.checked)}
                className="w-4 h-4 accent-[#FFB020] rounded cursor-pointer"
              />
            </div>

            
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Work Mode
              </label>
              <div className="space-y-1.5">
                {['All', 'Remote', 'Hybrid', 'On-site'].map((mode) => (
                  <label
                    key={mode}
                    className="flex items-center gap-2.5 text-xs text-slate-300 hover:text-white cursor-pointer py-1"
                  >
                    <input
                      type="radio"
                      name="workMode"
                      value={mode}
                      checked={workMode === mode}
                      onChange={(e) => setWorkMode(e.target.value)}
                      className="accent-[#FFB020]"
                    />
                    <span>{mode}</span>
                  </label>
                ))}
              </div>
            </div>

            
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Min CTC (₹ LPA)
              </label>
              <select
                value={ctcMin}
                onChange={(e) => setCtcMin(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-700 bg-slate-800 text-white focus:outline-none focus:ring-1 focus:ring-[#FFB020]"
              >
                <option value="">Any CTC</option>
                <option value="10">₹10+ LPA</option>
                <option value="15">₹15+ LPA</option>
                <option value="20">₹20+ LPA</option>
                <option value="30">₹30+ LPA</option>
                <option value="40">₹40+ LPA</option>
              </select>
            </div>

            
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Max Experience Required
              </label>
              <select
                value={minExp}
                onChange={(e) => setMinExp(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-700 bg-slate-800 text-white focus:outline-none focus:ring-1 focus:ring-[#FFB020]"
              >
                <option value="">Any Experience</option>
                <option value="1">Entry Level (&le; 1 yr)</option>
                <option value="3">Junior / Mid (&le; 3 yrs)</option>
                <option value="5">Mid-Senior (&le; 5 yrs)</option>
                <option value="8">Senior (&le; 8 yrs)</option>
              </select>
            </div>

            
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Tech Stack
              </label>
              <div className="flex flex-wrap gap-1.5">
                {COMMON_SKILLS.map((skill) => {
                  const isSelected = selectedSkills.includes(skill);
                  return (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => toggleSkill(skill)}
                      className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg border transition-all ${
                        isSelected
                          ? 'bg-[#FFB020] text-slate-950 border-[#FFB020]'
                          : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:border-slate-600 hover:text-white'
                      }`}
                    >
                      {skill}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        
        <div className="lg:col-span-3 space-y-5">
          
          <div className="flex items-center justify-between bg-slate-900/90 border border-slate-800 rounded-2xl px-4 py-3 shadow-sm">
            <span className="text-xs font-bold text-slate-300">
              Showing <strong className="text-white">{jobs.length}</strong> of{' '}
              <strong className="text-white">{totalJobs}</strong> positions
            </span>

            <div className="flex items-center gap-3">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-1.5 text-xs rounded-xl border border-slate-700 bg-slate-800 text-slate-200 focus:outline-none focus:ring-1 focus:ring-[#FFB020]"
              >
                <option value="newest">Newest First</option>
                <option value="salary_high">Highest Salary</option>
                <option value="salary_low">Lowest Salary</option>
                <option value="experience_low">Entry Friendly</option>
              </select>

              <div className="hidden sm:flex items-center bg-slate-800 rounded-xl p-1 border border-slate-700">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-1.5 rounded-lg ${
                    viewMode === 'grid' ? 'bg-slate-700 text-[#FFB020]' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-1.5 rounded-lg ${
                    viewMode === 'list' ? 'bg-slate-700 text-[#FFB020]' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <List className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <CardSkeleton count={4} />
            </div>
          ) : jobs.length === 0 ? (
            <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-12 text-center space-y-4">
              <Briefcase className="w-12 h-12 text-slate-600 mx-auto" />
              <h3 className="font-heading text-lg font-bold text-white">No Matching Roles Found</h3>
              <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto">
                No active openings matched your current filter criteria. Try broadening your salary or work mode parameters.
              </p>
              <button
                onClick={clearAllFilters}
                className="px-4 py-2 bg-[#FFB020] text-slate-950 text-xs font-bold rounded-xl"
              >
                Reset Filters
              </button>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {jobs.map((job) => {
                const saved = isJobSaved(job._id);
                return (
                  <Link
                    key={job._id}
                    to={`/jobs/${job._id}`}
                    className="group bg-slate-900/90 border border-slate-800 hover:border-[#FFB020]/40 rounded-2xl p-5 shadow-lg hover:shadow-xl hover:shadow-[#FFB020]/5 transition-all flex flex-col justify-between relative overflow-hidden"
                  >
                    
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center font-heading font-extrabold text-[#FFB020] text-sm shrink-0">
                            {job.company?.name ? job.company.name.slice(0, 2).toUpperCase() : 'TC'}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-semibold text-slate-400 truncate max-w-[150px]">
                                {job.company?.name || 'TechCorp Global'}
                              </span>
                              {job.company?.isLightsOn && (
                                <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded text-[10px] font-bold bg-[#FFB020]/15 text-[#FFB020] border border-[#FFB020]/30" title="Lights On: Recruiter SLA Compliant">
                                  ⚡ Lights On
                                </span>
                              )}
                            </div>
                            <h3 className="font-heading font-bold text-base text-white group-hover:text-[#FFB020] transition-colors line-clamp-1 mt-0.5">
                              {job.title}
                            </h3>
                          </div>
                        </div>

                        <button
                          onClick={(e) => handleBookmark(e, job._id)}
                          className={`p-2 rounded-xl transition-all ${
                            saved
                              ? 'bg-[#FFB020]/20 text-[#FFB020]'
                              : 'bg-slate-800 text-slate-400 hover:text-white'
                          }`}
                        >
                          <Bookmark className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
                        </button>
                      </div>

                      
                      <div className="flex flex-wrap items-center gap-1.5 mt-3.5">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 border border-slate-700">
                          {job.workMode || 'Hybrid'}
                        </span>

                        {job.marketFairness && (
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                            job.marketFairness.status === 'Above Market'
                              ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                              : 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30'
                          }`}>
                            <TrendingUp className="w-2.5 h-2.5 inline mr-1" />
                            {job.marketFairness.status || 'Fair Market'}
                          </span>
                        )}

                        {job.challenge?.enabled && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#FFB020]/15 text-[#FFB020] border border-[#FFB020]/30">
                            <Award className="w-2.5 h-2.5 inline mr-1" />
                            Proof-of-Skill
                          </span>
                        )}

                        <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-slate-800/60 text-slate-400 border border-slate-700/60">
                          <Clock className="w-2.5 h-2.5 inline mr-1" />
                          {job.slaDays || 7}d SLA
                        </span>
                      </div>

                      
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {(job.skills || []).slice(0, 4).map((skill) => (
                          <span
                            key={skill}
                            className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800/80 text-slate-300 border border-slate-700/80"
                          >
                            {skill}
                          </span>
                        ))}
                        {(job.skills || []).length > 4 && (
                          <span className="text-[10px] text-slate-500 self-center">
                            +{job.skills.length - 4} more
                          </span>
                        )}
                      </div>
                    </div>

                    
                    <div className="pt-4 mt-4 border-t border-slate-800 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
                        <DollarSign className="w-3.5 h-3.5" />
                        <span>
                          ₹{job.ctcRange?.min || 12} - {job.ctcRange?.max || 25} LPA
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-slate-400">
                        <MapPin className="w-3.5 h-3.5" />
                        <span className="truncate max-w-[120px]">{job.location || 'India'}</span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (

            <div className="space-y-3">
              {jobs.map((job) => {
                const saved = isJobSaved(job._id);
                return (
                  <Link
                    key={job._id}
                    to={`/jobs/${job._id}`}
                    className="group bg-slate-900/90 border border-slate-800 hover:border-[#FFB020]/40 rounded-2xl p-4 sm:p-5 shadow-lg transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center font-heading font-extrabold text-[#FFB020] text-sm shrink-0">
                        {job.company?.name ? job.company.name.slice(0, 2).toUpperCase() : 'TC'}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-slate-400">
                            {job.company?.name || 'TechCorp Global'}
                          </span>
                          {job.company?.isLightsOn && (
                            <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-[#FFB020]/15 text-[#FFB020] border border-[#FFB020]/30">
                              ⚡ Lights On
                            </span>
                          )}
                          <span className="text-[10px] text-slate-500 font-medium">
                            {job.slaDays || 7}d SLA Guarantee
                          </span>
                        </div>
                        <h3 className="font-heading font-bold text-base text-white group-hover:text-[#FFB020] transition-colors mt-0.5">
                          {job.title}
                        </h3>
                        <div className="flex flex-wrap items-center gap-2 mt-2">
                          <span className="text-xs font-bold text-emerald-400">
                            ₹{job.ctcRange?.min || 12} - {job.ctcRange?.max || 25} LPA
                          </span>
                          <span className="text-slate-600">&bull;</span>
                          <span className="text-xs text-slate-400">{job.location || 'India'}</span>
                          <span className="text-slate-600">&bull;</span>
                          <span className="text-xs text-slate-400">{job.workMode || 'Hybrid'}</span>
                          {job.challenge?.enabled && (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#FFB020]/15 text-[#FFB020]">
                              ⚡ Proof-of-Skill
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 self-end sm:self-center shrink-0">
                      <button
                        onClick={(e) => handleBookmark(e, job._id)}
                        className={`p-2 rounded-xl transition-all ${
                          saved ? 'bg-[#FFB020]/20 text-[#FFB020]' : 'bg-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        <Bookmark className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
                      </button>
                      <span className="px-4 py-2 rounded-xl bg-slate-800 group-hover:bg-[#FFB020] group-hover:text-slate-950 text-slate-200 text-xs font-bold transition-all flex items-center gap-1.5">
                        <span>Details</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
