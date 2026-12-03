import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Briefcase,
  AlertCircle,
  ArrowRight,
  UserCheck,
  Shield,
  Eye,
  EyeOff,
  Sparkles,
  CheckCircle2,
  Building2,
  User,
  Clock,
  Award,
} from 'lucide-react';
import { PathlitLogo } from '../../components/common/PathlitLogo';

export const LoginPage = () => {
  const { login, demoLogin } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const user = await login(email, password);
      if (user.role === 'recruiter') {
        navigate(user.recruiterVerification?.status === 'approved' ? '/recruiter/dashboard' : '/recruiter/verification');
      }
      else if (user.role === 'admin') navigate('/admin/analytics');
      else navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoSignIn = async (role) => {
    setLoading(true);
    setError(null);
    try {
      const user = await demoLogin(role);
      if (role === 'recruiter') {
        navigate(user.recruiterVerification?.status === 'approved' ? '/recruiter/dashboard' : '/recruiter/verification');
      }
      else if (role === 'admin') navigate('/admin/analytics');
      else navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Demo login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex flex-col lg:flex-row bg-[#0B1020]">
      
      <div className="lg:w-5/12 bg-gradient-to-br from-[#0B1020] via-[#111827] to-[#1E293B] text-white p-8 sm:p-12 lg:p-16 flex flex-col justify-between relative overflow-hidden border-b lg:border-b-0 lg:border-r border-slate-800">
        <div className="absolute top-0 right-0 w-80 h-80 bg-[#FFB020]/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-[#14B8A6]/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 space-y-8">
          <Link to="/" className="inline-block">
            <PathlitLogo size="md" />
          </Link>

          <div className="space-y-4">
            <span className="inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#FFB020]/15 text-[#FFB020] border border-[#FFB020]/30">
              Transparent, Skill-First Hiring
            </span>
            <h1 className="font-heading text-3xl sm:text-4xl font-extrabold leading-tight text-white">
              Hiring, lit from both sides.
            </h1>
            <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
              Pathlit is not a resume black hole. Candidates prove what they can do through micro-challenges, and recruiters are held to strict Anti-Ghosting response SLAs.
            </p>
          </div>

          <div className="space-y-3 pt-4 border-t border-slate-800">
            <div className="flex items-center gap-3 text-xs sm:text-sm text-slate-300">
              <div className="p-1.5 rounded-lg bg-[#FFB020]/20 text-[#FFB020]">
                <Award className="w-4 h-4" />
              </div>
              <span><strong>Proof-of-Skill</strong> micro-challenges replace resume-only screening</span>
            </div>
            <div className="flex items-center gap-3 text-xs sm:text-sm text-slate-300">
              <div className="p-1.5 rounded-lg bg-[#14B8A6]/20 text-[#14B8A6]">
                <Clock className="w-4 h-4" />
              </div>
              <span><strong>Anti-Ghosting SLA</strong> with live countdown and Lights-On badges</span>
            </div>
            <div className="flex items-center gap-3 text-xs sm:text-sm text-slate-300">
              <div className="p-1.5 rounded-lg bg-indigo-500/20 text-indigo-400">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <span><strong>Path View Pipeline</strong> for live stages and feedback transparency</span>
            </div>
          </div>
        </div>

        <div className="relative z-10 pt-8 mt-8 border-t border-slate-800/80 text-xs text-slate-400 flex items-center justify-between">
          <span>&copy; {new Date().getFullYear()} Pathlit Inc.</span>
          <span className="font-mono text-slate-500">v2.0.0</span>
        </div>
      </div>

      
      <div className="lg:w-7/12 p-6 sm:p-12 lg:p-16 flex items-center justify-center">
        <div className="w-full max-w-md space-y-8">
          <div>
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Sign in to your account
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-slate-400">
              Don't have an account?{' '}
              <Link to="/register" className="font-bold text-[#FFB020] hover:underline">
                Create one now
              </Link>
            </p>
          </div>

          {error && (
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-3 text-rose-400 text-xs sm:text-sm">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                Work Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full px-4 py-3 rounded-xl border border-slate-700 bg-slate-900/80 text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFB020] focus:border-transparent transition-all"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                  Password
                </label>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="&bull;&bull;&bull;&bull;&bull;&bull;"
                  className="w-full px-4 py-3 rounded-xl border border-slate-700 bg-slate-900/80 text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFB020] focus:border-transparent transition-all pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-6 rounded-xl bg-[#FFB020] hover:bg-[#F59E0B] text-slate-950 font-heading font-bold text-sm shadow-lg shadow-[#FFB020]/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50 active:scale-[0.99]"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          
          <div className="pt-6 border-t border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Instant Evaluator Access
              </span>
              <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded font-mono">
                PW: 123456
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => handleDemoSignIn('candidate')}
                disabled={loading}
                className="p-3 rounded-xl border border-slate-800 bg-slate-900/60 hover:bg-slate-800/80 hover:border-[#FFB020]/50 transition-all text-left flex flex-col justify-between group"
              >
                <div className="flex items-center justify-between w-full">
                  <User className="w-4 h-4 text-[#FFB020]" />
                  <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                    Candidate
                  </span>
                </div>
                <div className="mt-2">
                  <div className="text-xs font-bold text-white group-hover:text-[#FFB020] truncate">David Chen</div>
                  <div className="text-[10px] text-slate-400 font-mono truncate">david.candidate@...</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleDemoSignIn('recruiter')}
                disabled={loading}
                className="p-3 rounded-xl border border-slate-800 bg-slate-900/60 hover:bg-slate-800/80 hover:border-[#14B8A6]/50 transition-all text-left flex flex-col justify-between group"
              >
                <div className="flex items-center justify-between w-full">
                  <Building2 className="w-4 h-4 text-[#14B8A6]" />
                  <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                    Recruiter
                  </span>
                </div>
                <div className="mt-2">
                  <div className="text-xs font-bold text-white group-hover:text-[#14B8A6] truncate">Rupali Mangla</div>
                  <div className="text-[10px] text-slate-400 font-mono truncate">ruplaimangla.9842@...</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleDemoSignIn('admin')}
                disabled={loading}
                className="p-3 rounded-xl border border-slate-800 bg-slate-900/60 hover:bg-slate-800/80 hover:border-indigo-400/50 transition-all text-left flex flex-col justify-between group"
              >
                <div className="flex items-center justify-between w-full">
                  <Shield className="w-4 h-4 text-indigo-400" />
                  <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                    Admin
                  </span>
                </div>
                <div className="mt-2">
                  <div className="text-xs font-bold text-white group-hover:text-indigo-400 truncate">Pranjal Kwatra</div>
                  <div className="text-[10px] text-slate-400 font-mono truncate">pranjal.kwatra@...</div>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
