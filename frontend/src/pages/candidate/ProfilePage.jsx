import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  User,
  Mail,
  MapPin,
  Briefcase,
  GraduationCap,
  Sparkles,
  FileText,
  Upload,
  Download,
  Trash2,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  BookOpen,
  Plus,
  Lock,
  Award,
  Globe,
  Share2,
  RefreshCw,
} from 'lucide-react';
import { api, downloadAuthenticatedBlob } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { SignalScoreBreakdownModal } from '../../components/profile/SignalScoreBreakdownModal';

export const ProfilePage = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);

  const [uploadingResume, setUploadingResume] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  const [signalModalOpen, setSignalModalOpen] = useState(false);

  const [headline, setHeadline] = useState('');
  const [bio, setBio] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [skills, setSkills] = useState('');
  const [experienceYears, setExperienceYears] = useState(0);
  const [expectedCtc, setExpectedCtc] = useState(0);
  const [currentCtc, setCurrentCtc] = useState(0);
  const [noticePeriod, setNoticePeriod] = useState('30 Days');
  const [portfolioLinks, setPortfolioLinks] = useState({ github: '', linkedin: '', portfolio: '' });
  const [isPublic, setIsPublic] = useState(true);
  const [showResumePublicly, setShowResumePublicly] = useState(false);

  const [journalEntries, setJournalEntries] = useState([]);
  const [newJournalCompany, setNewJournalCompany] = useState('');
  const [newJournalRole, setNewJournalRole] = useState('');
  const [newJournalReflection, setNewJournalReflection] = useState('');
  const [newJournalOutcome, setNewJournalOutcome] = useState('active');
  const [savingJournal, setSavingJournal] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const data = await api.get('/profile/me');
      if (data.success && data.profile) {
        setProfile(data.profile);
        setHeadline(data.profile.headline || '');
        setBio(data.profile.bio || '');
        setPhone(data.profile.phone || '');
        setLocation(data.profile.location || '');
        setSkills((data.profile.skills || []).join(', '));
        setExperienceYears(data.profile.experienceYears || 0);
        setExpectedCtc(data.profile.expectedCtc || 0);
        setCurrentCtc(data.profile.currentCtc || 0);
        setNoticePeriod(data.profile.noticePeriod || '30 Days');
        setPortfolioLinks(data.profile.portfolioLinks || { github: '', linkedin: '', portfolio: '' });
        setIsPublic(data.profile.isPublic !== false);
        setShowResumePublicly(Boolean(data.profile.showResumePublicly));
        setJournalEntries(data.profile.careerJournal || []);
      }
    } catch (err) {
      console.error('Failed to load profile:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatusMessage(null);

    const formData = {
      headline,
      bio,
      phone,
      location,
      skills: skills.split(',').map((s) => s.trim()).filter(Boolean),
      experienceYears: Number(experienceYears),
      expectedCtc: Number(expectedCtc),
      currentCtc: Number(currentCtc),
      noticePeriod,
      portfolioLinks,
      isPublic,
      showResumePublicly,
    };

    try {
      const res = await api.put('/profile/me', formData);
      if (res.success) {
        setProfile(res.profile);
        setStatusMessage({ type: 'success', text: 'Profile and Profile Score updated!' });
      }
    } catch (err) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to update profile.' });
    } finally {
      setSaving(false);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processResumeUpload(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e) => {
    if (e.target.files && e.target.files[0]) {
      processResumeUpload(e.target.files[0]);
    }
  };

  const processResumeUpload = async (file) => {
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.pdf') || file.type !== 'application/pdf') {
      setUploadError('Invalid file format. Only PDF documents (.pdf) up to 5 MB are permitted.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setUploadError('File exceeds 5 MB limit. Please upload a smaller PDF.');
      return;
    }

    setUploadingResume(true);
    setUploadError(null);
    setUploadProgress(20);

    const formData = new FormData();
    formData.append('resume', file);

    try {
      const interval = setInterval(() => {
        setUploadProgress((prev) => (prev < 90 ? prev + 15 : prev));
      }, 150);

      const res = await api.post('/profile/resume', formData);
      clearInterval(interval);
      setUploadProgress(100);

      if (res.success) {
        await fetchProfile();
        setStatusMessage({ type: 'success', text: 'PDF resume verified and saved securely.' });
      }
    } catch (err) {
      setUploadError(err.message || 'Failed to upload resume document.');
    } finally {
      setTimeout(() => {
        setUploadingResume(false);
        setUploadProgress(0);
      }, 500);
    }
  };

  const handleDeleteResume = async () => {
    if (!window.confirm('Are you sure you want to remove your uploaded resume?')) return;
    try {
      const res = await api.delete('/profile/resume');
      if (res.success) {
        await fetchProfile();
        setStatusMessage({ type: 'success', text: 'Resume deleted.' });
      }
    } catch (err) {
      alert(`Delete error: ${err.message}`);
    }
  };

  const handleStreamResume = async () => {
    try {
      await downloadAuthenticatedBlob('/profile/resume', 'My_Verified_Resume.pdf');
    } catch (err) {
      alert(`Download error: ${err.message}`);
    }
  };

  const handleAddJournalEntry = async (e) => {
    e.preventDefault();
    if (!newJournalCompany || !newJournalRole || !newJournalReflection) return;

    setSavingJournal(true);
    try {
      const res = await api.post('/profile/journal', {
        company: newJournalCompany,
        role: newJournalRole,
        outcome: newJournalOutcome,
        reflection: newJournalReflection,
        stageReached: 'interview',
      });
      if (res.success) {
        setJournalEntries(res.journal || []);
        setNewJournalCompany('');
        setNewJournalRole('');
        setNewJournalReflection('');
      }
    } catch (err) {
      alert(`Journal error: ${err.message}`);
    } finally {
      setSavingJournal(false);
    }
  };

  const signal = profile?.signalScore || { total: 35 };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center text-xs text-slate-400">
        Loading your profile...
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      <div className="bg-[#131D38] border border-[#1E293B] rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#FFB020] bg-[#FFB020]/15 px-3 py-1 rounded-md border border-[#FFB020]/25">
            My Profile
          </span>
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-white mt-2 tracking-tight">
            {user?.name || 'Candidate'}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-400">
            A transparent, skill-first profile where you showcase verified benchmarks and prove what you can do.
          </p>

          {user?.username && (
            <div className="mt-3 flex items-center gap-2">
              <Link
                to={`/p/${user.username}`}
                target="_blank"
                className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium text-teal-300 bg-teal-500/15 border border-teal-500/30 rounded-xl hover:bg-teal-500/25 transition-all"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>Public Shareable URL: pathlit.io/p/{user.username}</span>
                <ExternalLink className="w-3 h-3 ml-0.5" />
              </Link>
            </div>
          )}
        </div>

        
        <button
          onClick={() => setSignalModalOpen(true)}
          className="bg-slate-900/90 border border-[#1E293B] hover:border-[#FFB020]/40 rounded-2xl p-4 flex items-center gap-4 shrink-0 transition-all text-left shadow-lg group"
        >
          <div className="relative w-16 h-16 flex items-center justify-center shrink-0">
            <svg className="w-16 h-16 -rotate-90">
              <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="6" className="text-slate-800" fill="transparent" />
              <circle
                cx="32"
                cy="32"
                r="28"
                stroke="#FFB020"
                strokeWidth="6"
                strokeDasharray={175.9}
                strokeDashoffset={175.9 - (signal.total / 100) * 175.9}
                strokeLinecap="round"
                className="text-[#FFB020] transition-all duration-700"
                fill="transparent"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center font-heading">
              <span className="text-base font-black text-white">{signal.total}</span>
              <span className="text-[8px] font-bold uppercase text-slate-400">PTS</span>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-1 text-xs font-heading font-bold text-white group-hover:text-[#FFB020] transition-colors">
              <Sparkles className="w-3.5 h-3.5 text-[#FFB020]" />
              <span>Profile Score</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">Click for transparent breakdown</p>
            <span className="inline-block mt-1 text-[10px] text-teal-400 font-semibold underline">
              How it is calculated →
            </span>
          </div>
        </button>
      </div>

      {statusMessage && (
        <div
          className={`p-4 rounded-2xl text-xs font-medium flex items-center gap-2.5 ${
            statusMessage.type === 'success'
              ? 'bg-teal-500/15 border border-teal-500/30 text-teal-300'
              : 'bg-rose-500/15 border border-rose-500/30 text-rose-300'
          }`}
        >
          {statusMessage.type === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
          <span>{statusMessage.text}</span>
        </div>
      )}

      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        <div className="lg:col-span-2 space-y-6">
          <form onSubmit={handleProfileSubmit} className="bg-[#131D38] border border-[#1E293B] rounded-3xl p-6 sm:p-8 shadow-xl space-y-6 text-left">
            <h2 className="font-heading font-bold text-base text-white pb-3 border-b border-slate-800 flex items-center gap-2">
              <User className="h-4 w-4 text-[#FFB020]" />
              Core Candidate Profile
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Professional Headline
                </label>
                <input
                  type="text"
                  placeholder="e.g. Senior Full-Stack Engineer | Distributed Systems & Node.js"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  className="w-full text-xs border border-[#1E293B] rounded-xl p-3 focus:outline-none focus:border-[#FFB020] bg-slate-900 text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Professional Summary
                </label>
                <textarea
                  rows={4}
                  placeholder="Describe your technical wins, architecture principles, and passion..."
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full text-xs border border-[#1E293B] rounded-xl p-3 focus:outline-none focus:border-[#FFB020] bg-slate-900 text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Location</label>
                  <input
                    type="text"
                    placeholder="e.g. Bangalore, India (Hybrid)"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full text-xs border border-[#1E293B] rounded-xl p-3 focus:outline-none focus:border-[#FFB020] bg-slate-900 text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Years of Experience</label>
                  <input
                    type="number"
                    min="0"
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(e.target.value)}
                    className="w-full text-xs border border-[#1E293B] rounded-xl p-3 focus:outline-none focus:border-[#FFB020] bg-slate-900 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Technical Competency Stack (Comma Separated)
                </label>
                <input
                  type="text"
                  placeholder="Node.js, React, MongoDB, TypeScript, Docker, Redis"
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                  className="w-full text-xs border border-[#1E293B] rounded-xl p-3 focus:outline-none focus:border-[#FFB020] bg-slate-900 text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Expected CTC (₹ Lakhs/yr)
                  </label>
                  <input
                    type="number"
                    value={expectedCtc}
                    onChange={(e) => setExpectedCtc(e.target.value)}
                    className="w-full text-xs border border-[#1E293B] rounded-xl p-3 focus:outline-none focus:border-[#FFB020] bg-slate-900 text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Notice Period</label>
                  <select
                    value={noticePeriod}
                    onChange={(e) => setNoticePeriod(e.target.value)}
                    className="w-full text-xs border border-[#1E293B] rounded-xl p-3 focus:outline-none focus:border-[#FFB020] bg-slate-900 text-white"
                  >
                    <option value="Immediate">Immediate</option>
                    <option value="15 Days">15 Days</option>
                    <option value="30 Days">30 Days</option>
                    <option value="60 Days">60 Days</option>
                    <option value="90 Days">90 Days</option>
                  </select>
                </div>
              </div>

              
              <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-white">Public Profile Enabled</p>
                    <p className="text-[11px] text-slate-400">Share your verified skill portfolio at /p/{user?.username}</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={isPublic}
                    onChange={(e) => setIsPublic(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-700 text-[#FFB020] focus:ring-[#FFB020]"
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 font-heading text-xs font-bold text-black bg-[#FFB020] hover:bg-amber-400 disabled:opacity-50 rounded-xl shadow-glow-amber transition-all"
              >
                {saving ? 'Saving...' : 'Save Profile Changes'}
              </button>
            </div>
          </form>

          
          <div className="bg-[#131D38] border border-[#1E293B] rounded-3xl p-6 sm:p-8 shadow-xl space-y-6 text-left">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-[#FFB020]" />
                <h2 className="font-heading font-bold text-base text-white">Private Career Journal</h2>
              </div>
              <span className="text-[10px] text-slate-400">Private only to you</span>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Log interview takeaways, technical hurdles, and learnings. Pathlit surfaces continuous improvement patterns.
            </p>

            
            <form onSubmit={handleAddJournalEntry} className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Target Company (e.g. Stripe)"
                  value={newJournalCompany}
                  onChange={(e) => setNewJournalCompany(e.target.value)}
                  required
                  className="p-2.5 text-xs bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500"
                />
                <input
                  type="text"
                  placeholder="Role (e.g. Senior Backend)"
                  value={newJournalRole}
                  onChange={(e) => setNewJournalRole(e.target.value)}
                  required
                  className="p-2.5 text-xs bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500"
                />
              </div>

              <textarea
                rows={2}
                placeholder="What did you learn? (e.g. Tripped on Raft leader election edge cases during system design)"
                value={newJournalReflection}
                onChange={(e) => setNewJournalReflection(e.target.value)}
                required
                className="w-full p-2.5 text-xs bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500"
              />

              <div className="flex items-center justify-end">
                <button
                  type="submit"
                  disabled={savingJournal}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-black bg-[#FFB020] hover:bg-amber-400 transition-all flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Log Reflection</span>
                </button>
              </div>
            </form>

            
            <div className="space-y-3">
              {journalEntries.map((entry, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <p className="font-heading font-bold text-white">
                      {entry.role} at {entry.company}
                    </p>
                    <span className="text-[10px] text-slate-500">
                      {new Date(entry.loggedAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-slate-300 italic">"{entry.reflection}"</p>
                  {entry.learnings && entry.learnings.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-1">
                      {entry.learnings.map((l, lIdx) => (
                        <span key={lIdx} className="px-2 py-0.5 rounded-md text-[10px] bg-slate-800 text-teal-300">
                          {l}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        
        <div className="space-y-6">
          <div className="bg-[#131D38] border border-[#1E293B] rounded-3xl p-6 shadow-xl space-y-5 text-left">
            <h2 className="text-sm font-bold font-heading text-white pb-3 border-b border-slate-800 flex items-center gap-2">
              <FileText className="h-4 w-4 text-[#FFB020]" />
              Verified PDF Resume Vault
            </h2>

            
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all ${
                dragActive
                  ? 'border-[#FFB020] bg-[#FFB020]/10 scale-[1.01]'
                  : 'border-slate-700 bg-slate-900/60 hover:border-slate-600'
              }`}
            >
              <Upload className={`h-8 w-8 mx-auto mb-2 transition-colors ${dragActive ? 'text-[#FFB020]' : 'text-slate-400'}`} />
              <p className="text-xs font-bold text-white">Drag & drop your PDF resume here</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Strictly PDF only (.pdf), maximum 5 MB</p>

              <label className="mt-4 inline-block cursor-pointer px-4 py-2 text-xs font-bold text-black bg-[#FFB020] hover:bg-amber-400 rounded-xl shadow-glow-amber transition-all">
                <span>{uploadingResume ? 'Uploading...' : 'Browse Computer'}</span>
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={handleFileInput}
                  disabled={uploadingResume}
                  className="hidden"
                />
              </label>

              {uploadingResume && (
                <div className="mt-4 space-y-1">
                  <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-[#FFB020] h-full rounded-full transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-amber-300 font-mono">Uploading & verifying encryption...</span>
                </div>
              )}

              {uploadError && (
                <p className="text-[11px] text-rose-400 font-semibold mt-3 p-2 rounded-lg bg-rose-500/10 border border-rose-500/30">
                  {uploadError}
                </p>
              )}
            </div>

            
            <div className="space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Attached Document
              </p>

              {profile?.resumes && profile.resumes.length > 0 ? (
                profile.resumes.map((resItem, idx) => (
                  <div key={idx} className="p-3.5 bg-slate-900 border border-slate-800 rounded-xl space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <div className="truncate pr-2">
                        <p className="font-bold text-white truncate">{resItem.originalName || resItem.filename}</p>
                        <p className="text-[10px] text-slate-400">
                          {new Date(resItem.uploadedAt).toLocaleDateString()} • {Math.round((resItem.size || 0) / 1024)} KB
                        </p>
                      </div>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-teal-500/20 text-teal-300">
                        Active
                      </span>
                    </div>

                    <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={handleStreamResume}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-[#FFB020] bg-[#FFB020]/10 hover:bg-[#FFB020]/20 rounded-lg transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>View Verified PDF</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleDeleteResume}
                        className="p-1.5 text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                        title="Delete resume"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-500 italic">No resume attached yet. Upload above to unlock higher Signal Score.</p>
              )}
            </div>

            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-[11px] text-slate-400 flex items-center gap-2">
              <Lock className="w-3.5 h-3.5 text-teal-400 shrink-0" />
              <span>Resumes protected against IDOR via authenticated blob streaming.</span>
            </div>
          </div>
        </div>
      </div>

      
      <SignalScoreBreakdownModal
        isOpen={signalModalOpen}
        onClose={() => setSignalModalOpen(false)}
        signalScore={signal}
      />
    </div>
  );
};

export default ProfilePage;
