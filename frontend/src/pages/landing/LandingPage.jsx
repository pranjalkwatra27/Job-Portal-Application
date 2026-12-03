import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiClient } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { PathlitLogo } from '../../components/common/PathlitLogo';
import {
  Search,
  MapPin,
  Briefcase,
  DollarSign,
  Clock,
  Bookmark,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  TrendingUp,
  ShieldCheck,
  Building2,
  Users,
  Compass,
  Code2,
  Palette,
  Database,
  Lock,
  Megaphone,
  Coins,
  Cpu,
  UserCheck,
  Star,
  ChevronRight,
  Send,
  ArrowUp,
  ExternalLink,
  Award,
  Eye,
  Calendar,
} from 'lucide-react';

const CATEGORIES = [
  { id: 'dev', name: 'Software Engineering', icon: Code2, count: '1,420+ Roles', query: 'Engineering' },
  { id: 'design', name: 'Product & Design', icon: Palette, count: '380+ Roles', query: 'Design' },
  { id: 'data', name: 'Data Architecture & AI', icon: Database, count: '510+ Roles', query: 'Data' },
  { id: 'security', name: 'Infrastructure & Security', icon: Lock, count: '290+ Roles', query: 'Security' },
];

const SIGNATURE_PILLARS = [
  {
    icon: Award,
    title: 'Proof-of-Skill Challenges',
    desc: 'Recruiters attach 15-30 minute micro-challenges. Prove what you can build with code and architecture rather than keyword-stuffed resumes.',
    accent: 'text-[#FFB020] bg-[#FFB020]/15 border-[#FFB020]/30',
  },
  {
    icon: Clock,
    title: 'Anti-Ghosting Guarantee',
    desc: 'Every application has a strict recruiter response SLA countdown (e.g. 7 days). If breached, company responsiveness scores drop publicly.',
    accent: 'text-[#14B8A6] bg-[#14B8A6]/15 border-[#14B8A6]/30',
  },
  {
    icon: Sparkles,
    title: 'Explainable Match %',
    desc: 'No black-box algorithms. See exact competency overlap ("Matches 6 of 8 skills; missing: Docker, AWS") with targeted prep resources.',
    accent: 'text-indigo-400 bg-indigo-500/15 border-indigo-500/30',
  },
  {
    icon: TrendingUp,
    title: 'Salary Transparency',
    desc: 'Mandatory CTC ranges on every opening with automated market fairness benchmarking against live database medians.',
    accent: 'text-emerald-400 bg-emerald-500/15 border-emerald-500/30',
  },
  {
    icon: Compass,
    title: 'Live Path Timeline',
    desc: 'Horizontal visual route tracking your candidacy across FSM stages: Applied, Challenge Screened, Interview, and Offer.',
    accent: 'text-amber-400 bg-amber-500/15 border-amber-500/30',
  },
  {
    icon: Eye,
    title: 'Blind First-Round Screening',
    desc: 'Recruiters can toggle bias-safe mode to evaluate challenge submissions with anonymized names, photos, and colleges.',
    accent: 'text-purple-400 bg-purple-500/15 border-purple-500/30',
  },
];

const TESTIMONIALS = [
  {
    name: 'David Chen',
    role: 'Senior Full-Stack Engineer',
    company: 'Candidate on Pathlit',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&h=120&fit=crop&q=80',
    review: 'Pathlit completely changed hiring for me. Taking a 20-minute architecture challenge got me an interview at Stripe in 48 hours without sending cold InMails.',
    rating: 5,
  },
  {
    name: 'Rupali Mangla',
    role: 'Lead Technical Recruiter',
    company: 'TechCorp Global',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=120&h=120&fit=crop&q=80',
    review: 'The Anti-Ghosting SLA keeps our hiring team accountable and our Lights-On badge attracts top 1% engineering talent. We review verified challenges, not keyword soup.',
    rating: 5,
  },
  {
    name: 'Pranjal Kwatra',
    role: 'Platform Architect & Admin',
    company: 'Pathlit System Lead',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=120&h=120&fit=crop&q=80',
    review: 'With real-time SSE notifications, drag-and-drop recruiter Kanban, and verified PDF resume streaming, Pathlit sets the gold standard for full-stack ATS engineering.',
    rating: 5,
  },
];

export const LandingPage = () => {
  const navigate = useNavigate();
  const { user, isJobSaved, toggleSavedJob } = useAuth();

  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState('');

  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [activeTab, setActiveTab] = useState('All');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const loadFeatured = async () => {
      try {
        const res = await apiClient('/jobs?limit=6');
        if (res.jobs) {
          setFeaturedJobs(res.jobs);
        }
      } catch (err) {
        console.warn('Could not fetch featured jobs for landing page:', err);
      } finally {
        setLoadingJobs(false);
      }
    };
    loadFeatured();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (keyword.trim()) params.append('q', keyword.trim());
    if (location.trim()) params.append('location', location.trim());
    if (category) params.append('role', category);
    navigate(`/jobs?${params.toString()}`);
  };

  const filteredJobs = featuredJobs.filter((job) => {
    if (activeTab === 'All') return true;
    if (activeTab === 'Engineering') {
      return (
        job.role?.toLowerCase().includes('engineer') ||
        job.skills?.some((s) => ['React', 'Node.js', 'Python', 'Go'].includes(s))
      );
    }
    if (activeTab === 'Design') {
      return job.role?.toLowerCase().includes('design') || job.title?.toLowerCase().includes('ui');
    }
    if (activeTab === 'Remote') {
      return job.workMode === 'Remote';
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-[#0B1020] text-slate-100 overflow-x-hidden">
      
      <section className="relative pt-16 pb-24 lg:pt-24 lg:pb-36 overflow-hidden">
        
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 pointer-events-none opacity-50">
          <div className="absolute -top-24 left-1/4 w-96 h-96 bg-[#FFB020]/15 rounded-full blur-3xl"></div>
          <div className="absolute top-12 right-1/4 w-80 h-80 bg-[#14B8A6]/15 rounded-full blur-3xl"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900 border border-slate-800 shadow-lg">
              <span className="w-2 h-2 rounded-full bg-[#FFB020] animate-ping"></span>
              <span className="text-xs font-semibold text-slate-300">
                Transparent, Skill-First Hiring Journey
              </span>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase bg-[#FFB020]/20 text-[#FFB020]">
                Pathlit v2.0
              </span>
            </div>

            
            <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.15]">
              Hiring, lit from <br />
              <span className="text-[#FFB020] relative inline-block">
                both sides
                <svg
                  className="absolute -bottom-2 left-0 w-full h-3 text-[#14B8A6]/80"
                  viewBox="0 0 100 12"
                  preserveAspectRatio="none"
                >
                  <path d="M0,8 Q50,0 100,8" fill="none" stroke="currentColor" strokeWidth="3" />
                </svg>
              </span>
              .
            </h1>

            
            <p className="text-base sm:text-lg text-slate-400 leading-relaxed max-w-2xl mx-auto font-normal">
              Pathlit is not a job board. It’s a transparent hiring journey where candidates prove what they can do through micro-challenges, and recruiters can't ghost.
            </p>

            
            <div className="pt-4 max-w-4xl mx-auto">
              <form
                onSubmit={handleSearchSubmit}
                className="bg-slate-900/90 rounded-2xl p-2 sm:p-3 shadow-2xl border border-slate-800 hover:border-slate-700 transition-all grid grid-cols-1 md:grid-cols-12 gap-2 text-left backdrop-blur-md"
              >
                
                <div className="md:col-span-5 flex items-center gap-3 px-3 py-2 border-b md:border-b-0 md:border-r border-slate-800">
                  <Search className="w-5 h-5 text-[#FFB020] shrink-0" />
                  <div className="w-full">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Role or Technical Competency
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. React, Node.js, Distributed Systems"
                      value={keyword}
                      onChange={(e) => setKeyword(e.target.value)}
                      className="w-full text-xs sm:text-sm font-medium text-white placeholder-slate-500 bg-transparent focus:outline-none"
                    />
                  </div>
                </div>

                
                <div className="md:col-span-4 flex items-center gap-3 px-3 py-2 border-b md:border-b-0 md:border-r border-slate-800">
                  <MapPin className="w-5 h-5 text-slate-400 shrink-0" />
                  <div className="w-full">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Location / Remote
                    </label>
                    <input
                      type="text"
                      placeholder="Bangalore, Remote, Delhi..."
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="w-full text-xs sm:text-sm font-medium text-white placeholder-slate-500 bg-transparent focus:outline-none"
                    />
                  </div>
                </div>

                
                <div className="md:col-span-3 flex items-center justify-end">
                  <button
                    type="submit"
                    className="w-full h-full py-3 px-6 bg-[#FFB020] hover:bg-[#F59E0B] text-slate-950 font-heading font-bold text-xs sm:text-sm rounded-xl shadow-md transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
                  >
                    <Search className="w-4 h-4" />
                    <span>Find Openings</span>
                  </button>
                </div>
              </form>
            </div>

            
            <div className="pt-8 flex flex-wrap items-center justify-center gap-6 sm:gap-12 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#14B8A6]" />
                <span><strong>100%</strong> Salary Transparency</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#FFB020]" />
                <span><strong>7-Day SLA</strong> Recruiter Guarantee</span>
              </div>
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-indigo-400" />
                <span><strong>Proof-of-Skill</strong> Micro-Challenges</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      
      <section className="py-20 bg-slate-950/60 border-y border-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-bold uppercase tracking-widest text-[#FFB020]">
              The Pathlit Standard
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-white">
              Why Traditional Job Boards Are Broken
            </h2>
            <p className="text-sm text-slate-400">
              Candidates send 200 resumes into a void. Recruiters drown in AI-generated cover letters. Pathlit replaces both with transparency and verified proof.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {SIGNATURE_PILLARS.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={idx}
                  className="bg-slate-900/80 border border-slate-800 hover:border-slate-700 rounded-3xl p-6 shadow-xl transition-all space-y-4 group"
                >
                  <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center ${pillar.accent}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-heading font-bold text-lg text-white group-hover:text-[#FFB020] transition-colors">
                    {pillar.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                    {pillar.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#14B8A6]">
                Verified Openings
              </span>
              <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-white mt-1">
                Roles Ready For Proof-of-Skill
              </h2>
            </div>
            <Link
              to="/jobs"
              className="text-xs font-bold text-[#FFB020] hover:underline flex items-center gap-1 self-start sm:self-auto"
            >
              <span>Explore All 26 Openings</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {featuredJobs.map((job) => (
              <Link
                key={job._id}
                to={`/jobs/${job._id}`}
                className="group bg-slate-900/90 border border-slate-800 hover:border-[#FFB020]/40 rounded-2xl p-5 shadow-lg transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-400">
                      {job.company?.name || 'TechCorp Global'}
                    </span>
                    {job.company?.isLightsOn && (
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-[#FFB020]/15 text-[#FFB020]">
                        ⚡ Lights On
                      </span>
                    )}
                  </div>
                  <h3 className="font-heading font-bold text-base text-white group-hover:text-[#FFB020] transition-colors mt-1 line-clamp-1">
                    {job.title}
                  </h3>

                  <div className="flex flex-wrap items-center gap-1.5 mt-3">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                      {job.workMode || 'Hybrid'}
                    </span>
                    {job.challenge?.enabled && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#FFB020]/15 text-[#FFB020]">
                        ⚡ Micro-Challenge
                      </span>
                    )}
                    <span className="text-[10px] text-slate-500 font-mono">
                      {job.slaDays || 7}d SLA
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {(job.skills || []).slice(0, 3).map((s) => (
                      <span key={s} className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-emerald-400 font-bold font-mono">
                    ₹{job.ctcRange?.min} - {job.ctcRange?.max} LPA
                  </span>
                  <span className="text-slate-400 truncate max-w-[120px]">{job.location || 'India'}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      
      <section className="py-20 bg-slate-950/60 border-t border-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-[#FFB020]">
              Real Hiring Stories
            </span>
            <h2 className="font-heading text-3xl font-extrabold text-white">
              Lit From Both Sides
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t, idx) => (
              <div
                key={idx}
                className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-1 text-[#FFB020]">
                    {[...Array(t.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed italic">
                    "{t.review}"
                  </p>
                </div>

                <div className="flex items-center gap-3 pt-3 border-t border-slate-800">
                  <img
                    src={t.avatar}
                    alt={t.name}
                    className="w-10 h-10 rounded-full object-cover border border-slate-700"
                  />
                  <div>
                    <div className="text-xs font-bold text-white">{t.name}</div>
                    <div className="text-[11px] text-slate-400">{t.role} &bull; {t.company}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      
      <section className="py-20 relative overflow-hidden">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border border-slate-700 rounded-3xl p-8 sm:p-14 text-center space-y-6 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-80 h-80 bg-[#FFB020]/10 rounded-full blur-3xl pointer-events-none"></div>

            <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Ready for a transparent hiring journey?
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto">
              Join thousands of engineers showcasing proven skills and recruiters committed to zero ghosting.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <Link
                to="/register"
                className="px-6 py-3.5 rounded-xl bg-[#FFB020] hover:bg-[#F59E0B] text-slate-950 font-heading font-bold text-xs sm:text-sm shadow-lg shadow-[#FFB020]/20 transition-all"
              >
                Create Candidate Profile
              </Link>
              <Link
                to="/login"
                className="px-6 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-heading font-bold text-xs sm:text-sm border border-slate-700 transition-all"
              >
                Sign In with Demo Accounts
              </Link>
            </div>
          </div>
        </div>

        
        <footer className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 mt-16 border-t border-slate-900 text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <PathlitLogo size="sm" />
            <span>&bull;</span>
            <span>Hiring, lit from both sides.</span>
          </div>

          <div className="flex items-center gap-6 text-slate-400">
            <Link to="/jobs" className="hover:text-white">Openings</Link>
            <Link to="/companies" className="hover:text-white">Companies</Link>
            <Link to="/login" className="hover:text-white">Sign In</Link>
          </div>

          <div>
            &copy; {new Date().getFullYear()} Pathlit Inc. All rights reserved.
          </div>
        </footer>
      </section>
    </div>
  );
};
