import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, ArrowRight, Search, Home } from 'lucide-react';
import { PathlitLogo } from '../../components/common/PathlitLogo';

export const NotFoundPage = () => {
  return (
    <div className="min-h-[80vh] flex items-center justify-center p-6 bg-[#0B1020] text-slate-100">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="flex justify-center mb-4">
          <PathlitLogo size="md" />
        </div>

        <div className="relative inline-block">
          <div className="w-24 h-24 rounded-3xl bg-amber-500/10 border border-[#FFB020]/30 text-[#FFB020] flex items-center justify-center mx-auto shadow-glow-amber">
            <Compass className="w-12 h-12 animate-spin" style={{ animationDuration: '20s' }} />
          </div>
          <span className="absolute -bottom-2 -right-2 px-2.5 py-0.5 rounded-full text-xs font-heading font-black bg-[#FFB020] text-black">
            404
          </span>
        </div>

        <div className="space-y-2">
          <h1 className="font-heading text-3xl font-extrabold tracking-tight text-white">
            Trail Ended in the Dark
          </h1>
          <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
            The page or requisition you are looking for has been relocated or does not exist. Let's get you back on the lit path.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
          <Link
            to="/jobs"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-heading text-xs font-bold text-black bg-[#FFB020] hover:bg-amber-400 shadow-glow-amber transition-all"
          >
            <Search className="w-4 h-4" />
            Explore Transparent Jobs
          </Link>
          <Link
            to="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-heading text-xs font-semibold text-slate-300 bg-slate-800/80 hover:bg-slate-700 border border-slate-700 transition-all"
          >
            <Home className="w-4 h-4" />
            Return Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
