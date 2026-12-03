import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Building2,
  MapPin,
  ExternalLink,
  Users,
  Briefcase,
  Search,
  Star,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';

const COMPANIES_DATA = [
  {
    id: 'techcorp',
    name: 'TechCorp Global',
    industry: 'Cloud Infrastructure & Enterprise Systems',
    location: 'Bangalore (Hybrid) & SF',
    size: '12,000+ Employees',
    rating: '4.9',
    responsivenessScore: 98,
    isLightsOn: true,
    openRoles: 8,
    logo: 'TC',
    description: 'Tier-1 distributed computing platform powering mission-critical workflows across global fintech and enterprise cloud.',
    tags: ['React', 'Node.js', 'Distributed Systems', 'MongoDB', 'Kafka'],
  },
  {
    id: 'stripe',
    name: 'Stripe',
    industry: 'Financial Infrastructure & Payments',
    location: 'Bangalore & Global Remote',
    size: '7,000+ Employees',
    rating: '4.8',
    responsivenessScore: 96,
    isLightsOn: true,
    openRoles: 5,
    logo: 'ST',
    description: 'Financial infrastructure for the internet. Millions of companies use Stripe to accept payments and manage financial operations.',
    tags: ['Distributed Systems', 'TypeScript', 'Node.js', 'PCI-DSS'],
  },
  {
    id: 'linear',
    name: 'Linear',
    industry: 'Developer Tools & SaaS',
    location: 'Global Remote',
    size: '120+ Employees',
    rating: '4.9',
    responsivenessScore: 100,
    isLightsOn: true,
    openRoles: 3,
    logo: 'LN',
    description: 'Linear is built for high-performance software engineering teams. Obsessed with craft, zero-latency sync, and minimalist UI.',
    tags: ['TypeScript', 'React', 'Sync Engines', 'Full Remote'],
  },
  {
    id: 'google',
    name: 'Google',
    industry: 'Cloud & Large Language Models',
    location: 'Bangalore, Hyderabad & Remote',
    size: '150,000+ Employees',
    rating: '4.7',
    responsivenessScore: 94,
    isLightsOn: true,
    openRoles: 6,
    logo: 'GO',
    description: 'Organizing the world’s information and making it universally accessible. Hiring across cloud compute, search engines, and ML systems.',
    tags: ['Go', 'Kubernetes', 'TensorFlow', 'Large Systems'],
  },
  {
    id: 'figma',
    name: 'Figma',
    industry: 'Collaborative Design Tools',
    location: 'SF & Global Remote',
    size: '1,200+ Employees',
    rating: '4.8',
    responsivenessScore: 97,
    isLightsOn: true,
    openRoles: 4,
    logo: 'FG',
    description: 'The collaborative interface design tool that connects entire product teams in the browser using WebAssembly and real-time CRDTs.',
    tags: ['WebAssembly', 'C++', 'TypeScript', 'React', 'CRDTs'],
  },
  {
    id: 'razorpay',
    name: 'Razorpay',
    industry: 'Fintech & Neo-Banking',
    location: 'Bangalore, Mumbai',
    size: '3,000+ Employees',
    rating: '4.6',
    responsivenessScore: 95,
    isLightsOn: true,
    openRoles: 4,
    logo: 'RZ',
    description: 'The financial backbone for Indian digital commerce, supporting instant settlements, UPI rails, and automated corporate cards.',
    tags: ['Go', 'PHP', 'Node.js', 'Microservices', 'AWS'],
  },
];

export const CompaniesPage = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredCompanies = COMPANIES_DATA.filter((comp) => {
    const q = searchTerm.toLowerCase();
    return (
      comp.name.toLowerCase().includes(q) ||
      comp.industry.toLowerCase().includes(q) ||
      comp.tags.some((t) => t.toLowerCase().includes(q))
    );
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      <div className="max-w-3xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#14B8A6]/15 text-[#14B8A6] border border-[#14B8A6]/30 mb-2">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Anti-Ghosting Directory</span>
        </div>
        <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          Lights-On Certified Companies
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Organizations with verified recruiter response SLAs, transparent salary ranges, and active technical challenge pipelines.
        </p>
      </div>

      
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-2.5 shadow-xl flex items-center gap-3">
        <Search className="w-5 h-5 text-[#FFB020] ml-2 shrink-0" />
        <input
          type="text"
          placeholder="Filter by company name, industry, or technical stack..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full text-xs sm:text-sm text-white placeholder-slate-500 bg-transparent focus:outline-none"
        />
      </div>

      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCompanies.map((comp) => (
          <div
            key={comp.id}
            className="bg-slate-900/90 border border-slate-800 hover:border-slate-700 rounded-3xl p-6 shadow-xl flex flex-col justify-between transition-all group"
          >
            <div>
              
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center font-heading font-extrabold text-[#FFB020] text-sm shrink-0">
                    {comp.logo}
                  </div>
                  <div>
                    <h3 className="font-heading font-bold text-base text-white group-hover:text-[#FFB020] transition-colors">
                      {comp.name}
                    </h3>
                    <div className="text-[11px] text-slate-400">{comp.industry}</div>
                  </div>
                </div>

                {comp.isLightsOn && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FFB020]/15 text-[#FFB020] border border-[#FFB020]/30 shrink-0">
                    ⚡ Lights On
                  </span>
                )}
              </div>

              
              <p className="text-xs text-slate-300 mt-4 leading-relaxed line-clamp-3">
                {comp.description}
              </p>

              
              <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                <span className="text-slate-400">Responsiveness SLA:</span>
                <span className="font-bold text-[#14B8A6] font-mono">{comp.responsivenessScore}% (0 Ghosting)</span>
              </div>

              
              <div className="flex flex-wrap gap-1.5 mt-3">
                {comp.tags.map((t) => (
                  <span
                    key={t}
                    className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            
            <div className="pt-4 mt-4 border-t border-slate-800 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400">
                {comp.openRoles} Active Openings
              </span>
              <Link
                to={`/jobs?q=${encodeURIComponent(comp.name)}`}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FFB020] hover:underline"
              >
                <span>View Openings</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
