import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Briefcase,
  Search,
  FileText,
  User,
  Bookmark,
  LayoutDashboard,
  Users,
  Shield,
  LogOut,
  Menu,
  X,
  ChevronDown,
  Building2,
  BookOpen,
  PlusCircle,
  Sparkles,
  Award,
  Command,
} from 'lucide-react';
import { PathlitLogo } from './PathlitLogo';
import { NotificationDrawer } from './NotificationDrawer';
import { CommandPalette } from './CommandPalette';

export const Navbar = () => {
  const { user, logout, demoLogin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [candidatePersonaName, setCandidatePersonaName] = useState(
    () => localStorage.getItem('pathlit_persona_candidate') || 'Ayushi'
  );
  const [recruiterPersonaName, setRecruiterPersonaName] = useState(
    () => localStorage.getItem('pathlit_persona_recruiter') || 'Rupali'
  );
  const [adminPersonaName, setAdminPersonaName] = useState(
    () => localStorage.getItem('pathlit_persona_admin') || 'Pranjal'
  );

  useEffect(() => {
    if (user && user.name) {
      const cleanName = user.name.split(' (')[0].trim();
      if (user.role === 'candidate') {
        setCandidatePersonaName(cleanName);
        localStorage.setItem('pathlit_persona_candidate', cleanName);
      } else if (user.role === 'recruiter') {
        setRecruiterPersonaName(cleanName);
        localStorage.setItem('pathlit_persona_recruiter', cleanName);
      } else if (user.role === 'admin') {
        setAdminPersonaName(cleanName);
        localStorage.setItem('pathlit_persona_admin', cleanName);
      }
    }
  }, [user]);

  const isDemoEnabled = import.meta.env.VITE_DEMO_MODE === 'true';
  const isRecruiterApproved =
    user?.role !== 'recruiter' ||
    !user.recruiterVerification?.status ||
    user.recruiterVerification.status === 'approved';

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 15);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  const handleDemoSwitch = async (role) => {
    try {
      await demoLogin(role);
      setProfileDropdownOpen(false);
      setMobileMenuOpen(false);
      if (role === 'candidate') navigate('/dashboard');
      else if (role === 'recruiter') navigate('/recruiter/dashboard');
      else if (role === 'admin') navigate('/admin/analytics');
    } catch (err) {
      console.error('Demo switch error:', err);
    }
  };

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-all duration-200 ${
          scrolled
            ? 'bg-[#0B1020]/95 backdrop-blur-md shadow-lg border-b border-[#1E293B]'
            : 'bg-[#0B1020] border-b border-[#1E293B]'
        }`}
      >
        
        {isDemoEnabled && (
          <div className="bg-[#070B16] text-slate-300 text-xs px-4 py-1.5 flex items-center justify-between border-b border-slate-900">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-slate-800 text-slate-300 border border-slate-700">
                <Sparkles className="w-3 h-3 mr-1 text-slate-400" />
                Demo Mode Active
              </span>
              <span className="hidden sm:inline text-slate-400">
                Current Role: <strong className="text-white capitalize">{user?.role || 'Visitor'}</strong> {user ? `(${user.name})` : '(Guest Mode)'}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="hidden md:inline text-slate-400 text-[11px]">Quick Switch:</span>

              <button
                onClick={() => handleDemoSwitch('admin')}
                className={`px-2.5 py-0.5 rounded text-[11px] font-medium transition-all ${
                  user?.role === 'admin'
                    ? 'bg-slate-200 text-slate-950 font-bold shadow-sm'
                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white border border-slate-700/50'
                }`}
              >
                Admin ({user?.role === 'admin' ? user.name.split(' (')[0].trim() : adminPersonaName})
              </button>

              <button
                onClick={() => handleDemoSwitch('recruiter')}
                className={`px-2.5 py-0.5 rounded text-[11px] font-medium transition-all ${
                  user?.role === 'recruiter'
                    ? 'bg-slate-200 text-slate-950 font-bold shadow-sm'
                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white border border-slate-700/50'
                }`}
              >
                Recruiter ({user?.role === 'recruiter' ? user.name.split(' (')[0].trim() : recruiterPersonaName})
              </button>

              <button
                onClick={() => handleDemoSwitch('candidate')}
                className={`px-2.5 py-0.5 rounded text-[11px] font-medium transition-all ${
                  user?.role === 'candidate'
                    ? 'bg-slate-200 text-slate-950 font-bold shadow-sm'
                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white border border-slate-700/50'
                }`}
              >
                Candidate ({user?.role === 'candidate' ? user.name.split(' (')[0].trim() : candidatePersonaName})
              </button>
            </div>
          </div>
        )}

        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            
            <div className="flex items-center gap-8">
              <Link to="/" className="flex items-center group transition-transform duration-150 hover:scale-[1.01]">
                <PathlitLogo size="md" />
              </Link>

              
              <nav className="hidden lg:flex items-center gap-1 shrink-0">
                <Link
                  to="/"
                  className={`px-3 py-2 text-sm font-medium rounded-xl transition-all whitespace-nowrap ${
                    isActive('/') && location.pathname === '/'
                      ? 'text-white bg-slate-800/90 font-semibold shadow-sm border border-slate-700/80'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
                  }`}
                >
                  Home
                </Link>

                
                {user?.role === 'candidate' && (
                  <Link
                    to="/dashboard"
                    className={`px-3 py-2 text-sm font-medium rounded-xl transition-all whitespace-nowrap ${
                      isActive('/dashboard') || isActive('/candidate/dashboard')
                        ? 'text-white bg-slate-800/90 font-semibold shadow-sm border border-slate-700/80'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
                    }`}
                  >
                    Dashboard
                  </Link>
                )}

                
                {user?.role === 'recruiter' && isRecruiterApproved && (
                  <>
                    <Link
                      to="/recruiter/dashboard"
                      className={`px-3 py-2 text-sm font-medium rounded-xl transition-all whitespace-nowrap ${
                        isActive('/recruiter/dashboard')
                          ? 'text-white bg-slate-800/90 font-semibold shadow-sm border border-slate-700/80'
                          : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
                      }`}
                    >
                      Dashboard
                    </Link>
                    <Link
                      to="/recruiter/jobs"
                      className={`px-3 py-2 text-sm font-medium rounded-xl transition-all whitespace-nowrap ${
                        isActive('/recruiter/jobs')
                          ? 'text-white bg-slate-800/90 font-semibold shadow-sm border border-slate-700/80'
                          : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
                      }`}
                    >
                      My Jobs
                    </Link>
                    <Link
                      to="/recruiter/applicants"
                      className={`px-3 py-2 text-sm font-medium rounded-xl transition-all whitespace-nowrap ${
                        isActive('/recruiter/applicants')
                          ? 'text-white bg-slate-800/90 font-semibold shadow-sm border border-slate-700/80'
                          : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
                      }`}
                    >
                      Applicants
                    </Link>
                  </>
                )}

                
                {user?.role === 'admin' && (
                  <>
                    <Link
                      to="/admin/analytics"
                      className={`px-3 py-2 text-sm font-medium rounded-xl transition-all whitespace-nowrap ${
                        isActive('/admin/analytics') || isActive('/admin/dashboard')
                          ? 'text-white bg-slate-800/90 font-semibold shadow-sm border border-slate-700/80'
                          : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
                      }`}
                    >
                      Analytics
                    </Link>
                    <Link
                      to="/admin/jobs"
                      className={`px-3 py-2 text-sm font-medium rounded-xl transition-all whitespace-nowrap ${
                        isActive('/admin/jobs')
                          ? 'text-white bg-slate-800/90 font-semibold shadow-sm border border-slate-700/80'
                          : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
                      }`}
                    >
                      Approve Jobs
                    </Link>
                    <Link
                      to="/admin/verifications"
                      className={`px-3 py-2 text-sm font-medium rounded-xl transition-all whitespace-nowrap ${
                        isActive('/admin/verifications')
                          ? 'text-white bg-slate-800/90 font-semibold shadow-sm border border-slate-700/80'
                          : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
                      }`}
                    >
                      Recruiter Approvals
                    </Link>
                    <Link
                      to="/admin/users"
                      className={`px-3 py-2 text-sm font-medium rounded-xl transition-all whitespace-nowrap ${
                        isActive('/admin/users')
                          ? 'text-white bg-slate-800/90 font-semibold shadow-sm border border-slate-700/80'
                          : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
                      }`}
                    >
                      Users
                    </Link>
                  </>
                )}

                
                <Link
                  to="/jobs"
                  className={`px-3 py-2 text-sm font-medium rounded-xl transition-all whitespace-nowrap ${
                    isActive('/jobs')
                      ? 'text-white bg-slate-800/90 font-semibold shadow-sm border border-slate-700/80'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
                  }`}
                >
                  Find Jobs
                </Link>

              </nav>
            </div>

            
            <div className="flex items-center gap-2.5 shrink-0">
              
              <button
                onClick={() => setCommandPaletteOpen(true)}
                className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700 text-xs transition-all whitespace-nowrap shrink-0"
                title="Search anything (Ctrl+K)"
              >
                <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="hidden xl:inline">Search...</span>
                <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-[10px] font-mono text-slate-400 border border-slate-700">
                  ⌘K
                </kbd>
              </button>

              
              {user?.role === 'candidate' && (
                <div className="hidden md:flex items-center gap-1 mr-1 border-r border-[#1E293B] pr-3 shrink-0">
                  <Link
                    to="/applications"
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl transition-colors whitespace-nowrap ${
                      isActive('/applications')
                        ? 'text-white bg-slate-800 border border-slate-700/60'
                        : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5" />
                    My Applications
                  </Link>
                  <Link
                    to="/saved-jobs"
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl transition-colors whitespace-nowrap ${
                      isActive('/saved-jobs')
                        ? 'text-white bg-slate-800 border border-slate-700/60'
                        : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                    }`}
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    Saved
                  </Link>
                </div>
              )}

              
              {user && <NotificationDrawer />}

              
              {(user?.role === 'recruiter' && isRecruiterApproved) && (
                <button
                  onClick={() => navigate('/recruiter/jobs?action=create')}
                  className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-slate-950 bg-slate-100 hover:bg-white shadow-sm border border-slate-200 transition-all active:scale-[0.98] whitespace-nowrap shrink-0"
                >
                  <PlusCircle className="w-4 h-4 shrink-0" />
                  <span>Post a Job</span>
                </button>
              )}

              
              {user ? (
                <div className="relative">
                  <button
                    onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                    className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl border border-slate-800 hover:border-slate-700 bg-slate-900/90 hover:bg-slate-800/80 transition-all text-left"
                    aria-expanded={profileDropdownOpen}
                  >
                    <div className="h-8 w-8 rounded-lg bg-slate-700 text-slate-100 font-heading font-extrabold flex items-center justify-center text-xs shrink-0 border border-slate-600">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="hidden md:block text-left pr-1">
                      <p className="text-xs font-semibold text-slate-100 whitespace-nowrap leading-none">{user.name}</p>
                      <p className="text-[10px] font-medium text-slate-400 capitalize leading-none mt-1.5">{user.role}</p>
                    </div>
                    <ChevronDown className="h-4 w-4 text-slate-400 shrink-0" />
                  </button>

                  {profileDropdownOpen && (
                    <>
                      <div className="fixed inset-0 z-40 bg-transparent" onClick={() => setProfileDropdownOpen(false)} />

                      <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-[#0E152A] py-2 shadow-2xl border border-[#1E293B] z-50 animate-in fade-in slide-in-from-top-2 duration-150 text-slate-100">
                        <div className="px-4 py-3 border-b border-slate-800 bg-slate-900/60 rounded-t-2xl">
                          <p className="text-xs font-bold text-white whitespace-nowrap truncate">{user.name}</p>
                          <p className="text-[11px] text-slate-400 truncate">{user.email}</p>
                          <span className="inline-block mt-1.5 px-2 py-0.5 rounded text-[10px] font-medium uppercase tracking-wider bg-slate-800 text-slate-300 border border-slate-700">
                            {user.role} workspace
                          </span>
                        </div>

                        
                        {user.role === 'candidate' && (
                          <div className="py-1">
                            <Link
                              to="/dashboard"
                              onClick={() => setProfileDropdownOpen(false)}
                              className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 hover:text-white transition-colors"
                            >
                              <LayoutDashboard className="h-4 w-4 text-slate-300" />
                              My Dashboard
                            </Link>
                            <Link
                              to="/profile"
                              onClick={() => setProfileDropdownOpen(false)}
                              className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 hover:text-white transition-colors"
                            >
                              <User className="h-4 w-4 text-slate-400" />
                              My Profile & Score
                            </Link>
                            {user.username && (
                              <Link
                                to={`/p/${user.username}`}
                                target="_blank"
                                onClick={() => setProfileDropdownOpen(false)}
                                className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-teal-400 hover:bg-slate-800 transition-colors"
                              >
                                <Award className="h-4 w-4 text-teal-400" />
                                View Public Profile
                              </Link>
                            )}
                            <Link
                              to="/applications"
                              onClick={() => setProfileDropdownOpen(false)}
                              className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 hover:text-white transition-colors"
                            >
                              <FileText className="h-4 w-4 text-slate-400" />
                              My Applications
                            </Link>
                          </div>
                        )}

                        
                        {user.role === 'recruiter' && isRecruiterApproved && (
                          <div className="py-1">
                            <Link
                              to="/recruiter/dashboard"
                              onClick={() => setProfileDropdownOpen(false)}
                              className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 hover:text-white transition-colors"
                            >
                              <LayoutDashboard className="h-4 w-4 text-slate-300" />
                              Recruiter Dashboard
                            </Link>
                            <Link
                              to="/recruiter/applicants"
                              onClick={() => setProfileDropdownOpen(false)}
                              className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 hover:text-white transition-colors"
                            >
                              <Users className="h-4 w-4 text-slate-400" />
                              Applicants
                            </Link>
                            <Link
                              to="/recruiter/jobs"
                              onClick={() => setProfileDropdownOpen(false)}
                              className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 hover:text-white transition-colors"
                            >
                              <Briefcase className="h-4 w-4 text-slate-400" />
                              My Jobs
                            </Link>
                          </div>
                        )}

                        
                        {user.role === 'admin' && (
                          <div className="py-1">
                            <Link
                              to="/admin/verifications"
                              onClick={() => setProfileDropdownOpen(false)}
                              className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 hover:text-white transition-colors"
                            >
                              <Building2 className="h-4 w-4 text-indigo-400" />
                              Recruiter Approvals
                            </Link>
                            <Link
                              to="/admin/analytics"
                              onClick={() => setProfileDropdownOpen(false)}
                              className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 hover:text-white transition-colors"
                            >
                              <Shield className="h-4 w-4 text-slate-300" />
                              System Health & Stats
                            </Link>
                            <Link
                              to="/admin/jobs"
                              onClick={() => setProfileDropdownOpen(false)}
                              className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 hover:text-white transition-colors"
                            >
                              <Briefcase className="h-4 w-4 text-slate-400" />
                              Approve Jobs
                            </Link>
                            <Link
                              to="/admin/users"
                              onClick={() => setProfileDropdownOpen(false)}
                              className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 hover:text-white transition-colors"
                            >
                              <Users className="h-4 w-4 text-slate-400" />
                              User Directory
                            </Link>
                          </div>
                        )}

                        <button
                          onClick={() => {
                            setProfileDropdownOpen(false);
                            logout();
                            navigate('/');
                          }}
                          className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-rose-400 hover:bg-rose-500/10 text-left transition-colors border-t border-slate-800 rounded-b-2xl"
                        >
                          <LogOut className="h-4 w-4 text-rose-400" />
                          Sign Out
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Link
                    to="/login"
                    className="px-4 py-2 text-xs font-semibold text-slate-200 hover:text-white hover:bg-slate-800 rounded-xl transition-colors"
                  >
                    Sign In
                  </Link>

                  <Link
                    to="/register"
                    className="px-4 py-2 text-xs font-heading font-bold text-slate-950 bg-slate-100 hover:bg-white rounded-xl shadow-sm border border-slate-200 transition-all"
                  >
                    Create Account
                  </Link>
                </div>
              )}

              
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800"
              >
                {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#1E293B] bg-[#0B1020] px-4 pt-3 pb-6 space-y-2 shadow-2xl">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-xl text-sm font-semibold text-white hover:bg-slate-800"
            >
              Home
            </Link>
            <Link
              to="/jobs"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-xl text-sm font-semibold text-white hover:bg-slate-800"
            >
              Find Jobs
            </Link>

            {user ? (
              <div className="pt-2 border-t border-slate-800 space-y-1">
                <div className="px-3 py-1.5 text-xs text-slate-400 bg-slate-900 rounded-xl">
                  Signed in as <strong className="text-white">{user.name}</strong> ({user.role})
                </div>

                {user.role === 'candidate' && (
                  <>
                    <Link
                      to="/dashboard"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block px-3 py-2 rounded-xl text-sm font-medium text-white bg-slate-800 border border-slate-700/60"
                    >
                      Dashboard
                    </Link>
                    <Link
                      to="/applications"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block px-3 py-2 rounded-xl text-sm font-medium text-slate-300 hover:bg-slate-800"
                    >
                      My Applications
                    </Link>
                    <Link
                      to="/profile"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block px-3 py-2 rounded-xl text-sm font-medium text-slate-300 hover:bg-slate-800"
                    >
                      My Profile & Score
                    </Link>
                  </>
                )}

                {user.role === 'recruiter' && isRecruiterApproved && (
                  <>
                    <Link
                      to="/recruiter/dashboard"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block px-3 py-2 rounded-xl text-sm font-medium text-white bg-slate-800 border border-slate-700/60"
                    >
                      Dashboard
                    </Link>
                    <Link
                      to="/recruiter/applicants"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block px-3 py-2 rounded-xl text-sm font-medium text-slate-300 hover:bg-slate-800"
                    >
                      Applicants
                    </Link>
                    <Link
                      to="/recruiter/jobs"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block px-3 py-2 rounded-xl text-sm font-medium text-slate-300 hover:bg-slate-800"
                    >
                      My Jobs
                    </Link>
                  </>
                )}

                {user.role === 'admin' && (
                  <>
                    <Link
                      to="/admin/verifications"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block px-3 py-2 rounded-xl text-sm font-medium text-slate-300 hover:bg-slate-800"
                    >
                      Recruiter Approvals
                    </Link>
                    <Link
                      to="/admin/analytics"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block px-3 py-2 rounded-xl text-sm font-medium text-white bg-slate-800 border border-slate-700/60"
                    >
                      Platform Overview
                    </Link>
                  </>
                )}

                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logout();
                    navigate('/');
                  }}
                  className="w-full text-left px-3 py-2 text-sm font-semibold text-rose-400 hover:bg-rose-500/10 rounded-xl"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="pt-2 border-t border-slate-800 flex gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 text-center py-2 text-sm font-semibold text-white border border-slate-700 rounded-xl"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 text-center py-2 text-sm font-bold text-slate-950 bg-slate-100 rounded-xl border border-slate-200"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        )}
      </header>

      
      <CommandPalette isOpen={commandPaletteOpen} onClose={() => setCommandPaletteOpen(false)} />
    </>
  );
};

export default Navbar;
