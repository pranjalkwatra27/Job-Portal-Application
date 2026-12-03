import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Briefcase, User, FileText, Bookmark, Shield, PlusCircle, Compass, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';

export const CommandPalette = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const [jobs, setJobs] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      api.get('/jobs?limit=8').then((res) => {
        if (res.success && res.jobs) setJobs(res.jobs);
      }).catch(() => {});
    } else {
      setQuery('');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  const defaultActions = [
    { label: 'Explore Jobs', path: '/jobs', icon: Briefcase, category: 'Navigation' },
  ];

  if (user?.role === 'candidate') {
    defaultActions.push(
      { label: 'My Dashboard', path: '/dashboard', icon: User, category: 'Candidate' },
      { label: 'My Applications & Status', path: '/applications', icon: FileText, category: 'Candidate' },
      { label: 'Saved Jobs', path: '/saved-jobs', icon: Bookmark, category: 'Candidate' },
      { label: 'Edit Profile & Skills', path: '/profile', icon: User, category: 'Candidate' }
    );
  } else if (user?.role === 'recruiter') {
    defaultActions.push(
      { label: 'Recruiter Dashboard', path: '/recruiter/dashboard', icon: Briefcase, category: 'Recruiter' },
      { label: 'Applicants Board', path: '/recruiter/applicants', icon: User, category: 'Recruiter' },
      { label: 'Post a New Job', path: '/recruiter/jobs?action=create', icon: PlusCircle, category: 'Recruiter' }
    );
  } else if (user?.role === 'admin') {
    defaultActions.push(
      { label: 'Platform Stats & Health', path: '/admin/analytics', icon: Shield, category: 'Admin' },
      { label: 'Approve Job Posts', path: '/admin/jobs', icon: Briefcase, category: 'Admin' },
      { label: 'All Users', path: '/admin/users', icon: User, category: 'Admin' }
    );
  }

  const filteredActions = defaultActions.filter((a) =>
    a.label.toLowerCase().includes(query.toLowerCase())
  );

  const filteredJobs = jobs.filter(
    (j) =>
      j.title.toLowerCase().includes(query.toLowerCase()) ||
      j.company?.name.toLowerCase().includes(query.toLowerCase()) ||
      j.skills?.some((s) => s.toLowerCase().includes(query.toLowerCase()))
  );

  const combinedItems = [
    ...filteredActions.map((a) => ({ type: 'action', ...a })),
    ...filteredJobs.map((j) => ({
      type: 'job',
      label: `${j.title} (${j.company?.name})`,
      path: `/jobs/${j._id}`,
      icon: Briefcase,
      category: 'Job Opening',
    })),
  ];

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(1, combinedItems.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + combinedItems.length) % Math.max(1, combinedItems.length));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (combinedItems[selectedIndex]) {
        navigate(combinedItems[selectedIndex].path);
        onClose();
      }
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="fixed inset-0 bg-black/70 backdrop-blur-md transition-opacity" onClick={onClose} />

      <div className="flex min-h-full items-start justify-center p-4 sm:p-6 sm:pt-20">
        <div className="relative w-full max-w-xl overflow-hidden rounded-2xl bg-[#0E152A] border border-[#1E293B] shadow-2xl text-slate-100">
          
          <div className="flex items-center px-4 py-3.5 border-b border-[#1E293B]">
            <Search className="w-5 h-5 text-[#FFB020] mr-3 shrink-0" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSelectedIndex(0);
              }}
              onKeyDown={handleKeyDown}
              placeholder="Search jobs, skills, or jump to page... (ESC to close)"
              className="w-full bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none"
            />
            <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800">
              <X className="w-4 h-4" />
            </button>
          </div>

          
          <div className="max-h-80 overflow-y-auto p-2 divide-y divide-slate-800/40">
            {combinedItems.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">
                No matching results found for "{query}".
              </div>
            ) : (
              combinedItems.map((item, idx) => {
                const Icon = item.icon;
                const isSelected = idx === selectedIndex;
                return (
                  <button
                    key={idx}
                    onClick={() => {
                      navigate(item.path);
                      onClose();
                    }}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-left text-xs transition-all ${
                      isSelected
                        ? 'bg-[#FFB020]/15 text-[#FFB020] border border-[#FFB020]/30'
                        : 'text-slate-300 hover:bg-slate-800/60'
                    }`}
                  >
                    <div className="flex items-center gap-3 truncate">
                      <div className={`p-1.5 rounded-lg ${isSelected ? 'bg-[#FFB020]/20 text-[#FFB020]' : 'bg-slate-800 text-slate-400'}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="font-medium truncate">{item.label}</span>
                    </div>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 shrink-0 ml-2">
                      {item.category}
                    </span>
                  </button>
                );
              })
            )}
          </div>

          
          <div className="px-4 py-2 bg-slate-900/80 border-t border-[#1E293B] text-[11px] text-slate-400 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="px-1.5 py-0.5 rounded bg-slate-800 font-mono text-[10px]">↑↓</span>
              <span>to navigate</span>
              <span className="px-1.5 py-0.5 rounded bg-slate-800 font-mono text-[10px] ml-2">↵</span>
              <span>to open</span>
            </div>
            <span className="text-[10px] text-amber-400/80 font-heading">Pathlit Quick Jump</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CommandPalette;
