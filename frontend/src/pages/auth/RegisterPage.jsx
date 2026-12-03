import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  User,
  Briefcase,
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Building2,
  Sparkles,
  Award,
  Clock,
  ShieldCheck,
  FileText,
} from 'lucide-react';
import { PathlitLogo } from '../../components/common/PathlitLogo';

export const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState('candidate');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [companyName, setCompanyName] = useState('');
  const [companyWebsite, setCompanyWebsite] = useState('');
  const [companyDocument, setCompanyDocument] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const payload = role === 'recruiter' ? new FormData() : {
      name,
      email,
      password,
      role,
    };

    if (role === 'recruiter') {
      payload.append('name', name);
      payload.append('email', email);
      payload.append('password', password);
      payload.append('role', role);
      payload.append('companyName', companyName);
      payload.append('companyWebsite', companyWebsite);
      payload.append('companyDocument', companyDocument);
    }

    try {
      const user = await register(payload);
      if (user.role === 'recruiter') navigate('/recruiter/verification');
      else navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Registration failed. Please check your details.');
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
              Join the Movement
            </span>
            <h1 className="font-heading text-3xl sm:text-4xl font-extrabold leading-tight text-white">
              Get matched by proof, not pedigree.
            </h1>
            <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
              Create your Pathlit profile to showcase verified micro-challenge scores, track application SLAs in real time, and eliminate ghosting forever.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-[#FFB020]">
              Why Engineering Teams Choose Pathlit
            </div>
            <ul className="text-xs text-slate-300 space-y-2">
              <li className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-[#FFB020]"></div>
                Transparent Signal Score (0-100) combining skills & speed
              </li>
              <li className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-[#14B8A6]"></div>
                Recruiter response SLA countdown on every single stage
              </li>
              <li className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-indigo-400"></div>
                Blind-screening mode for bias-safe first-round evaluations
              </li>
            </ul>
          </div>
        </div>

        <div className="relative z-10 pt-8 mt-8 border-t border-slate-800 text-xs text-slate-400 flex items-center justify-between">
          <span>&copy; {new Date().getFullYear()} Pathlit Inc.</span>
          <span className="font-mono text-slate-500">v2.0.0</span>
        </div>
      </div>

      
      <div className="lg:w-7/12 p-6 sm:p-12 lg:p-16 flex items-center justify-center">
        <div className="w-full max-w-md space-y-8">
          <div>
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Create your Pathlit account
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-slate-400">
              Already have an account?{' '}
              <Link to="/login" className="font-bold text-[#FFB020] hover:underline">
                Sign in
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
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
                I am joining as a
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole('candidate')}
                  className={`p-3.5 rounded-xl border flex items-center justify-center gap-2.5 text-xs font-bold transition-all ${
                    role === 'candidate'
                      ? 'border-[#FFB020] bg-[#FFB020]/15 text-[#FFB020]'
                      : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:text-white'
                  }`}
                >
                  <User className="w-4 h-4" />
                  <span>Job Seeker</span>
                </button>

                <button
                  type="button"
                  onClick={() => setRole('recruiter')}
                  className={`p-3.5 rounded-xl border flex items-center justify-center gap-2.5 text-xs font-bold transition-all ${
                    role === 'recruiter'
                      ? 'border-[#14B8A6] bg-[#14B8A6]/15 text-[#14B8A6]'
                      : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:text-white'
                  }`}
                >
                  <Building2 className="w-4 h-4" />
                  <span>Hiring Team / Recruiter</span>
                </button>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                  Company registration document (PDF, max 5 MB)
                </label>
                <label className="flex items-center gap-3 p-3 rounded-xl border border-slate-700 bg-slate-900/80 text-sm text-slate-300 cursor-pointer hover:border-[#14B8A6]">
                  <FileText className="w-5 h-5 text-[#14B8A6]" />
                  <span className="min-w-0 flex-1 truncate">
                    {companyDocument?.name || 'Choose company registration PDF'}
                  </span>
                  <input
                    type="file"
                    required
                    accept="application/pdf,.pdf"
                    onChange={(e) => setCompanyDocument(e.target.files?.[0] || null)}
                    className="sr-only"
                  />
                </label>
                <p className="text-[11px] text-slate-500 mt-1.5">
                  An admin will review this private document before recruiter tools are enabled.
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                Full Legal Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="David Chen"
                className="w-full px-4 py-3 rounded-xl border border-slate-700 bg-slate-900/80 text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFB020] focus:border-transparent transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                Work Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="david.chen@example.com"
                className="w-full px-4 py-3 rounded-xl border border-slate-700 bg-slate-900/80 text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFB020] focus:border-transparent transition-all"
              />
            </div>

            {role === 'recruiter' && (
              <div className="space-y-4 pt-1 border-t border-slate-800">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                    Company Name
                  </label>
                  <input
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Stripe, Razorpay, Linear..."
                    className="w-full px-4 py-3 rounded-xl border border-slate-700 bg-slate-900/80 text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-[#14B8A6] focus:border-transparent transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                    Company Website (Optional)
                  </label>
                  <input
                    type="url"
                    value={companyWebsite}
                    onChange={(e) => setCompanyWebsite(e.target.value)}
                    placeholder="https://company.com"
                    className="w-full px-4 py-3 rounded-xl border border-slate-700 bg-slate-900/80 text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-[#14B8A6] focus:border-transparent transition-all"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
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
                  <span>Create Account</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
