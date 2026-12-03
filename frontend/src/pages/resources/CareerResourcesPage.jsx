import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  FileCheck2,
  TrendingUp,
  Award,
  Terminal,
  Cpu,
  ArrowRight,
  ExternalLink,
  Code2,
  DollarSign,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';

const GUIDES = [
  {
    title: 'Modern Full-Stack Technical Challenge Blueprint',
    category: 'System Design & Node.js',
    readTime: '12 min read',
    icon: Terminal,
    desc: 'Deep-dive into event loop phases, Express stream pipeline piping, MongoDB compound indexing (ESR rule), and IDOR prevention asked in Pathlit challenges.',
    topics: ['Event Loop & Libuv', 'Compound Indexing (ESR Rule)', 'IDOR Stream Protection', 'Finite State Machines'],
  },
  {
    title: 'Bridging Your Skill Gap: Docker, AWS & Distributed Caching',
    category: 'Skill Gap Guides',
    readTime: '10 min read',
    icon: Cpu,
    desc: 'Targeted preparation for candidate skill gaps identified by Explainable Match %. Master containerization, cluster orchestration, and Redis caching.',
    topics: ['Docker Multi-stage Builds', 'AWS ECS / Fargate', 'Redis Cache-Aside', 'Connection Pooling'],
  },
  {
    title: 'Optimizing Your Profile Score: 0-100 Transparency',
    category: 'Pathlit Profile',
    readTime: '7 min read',
    icon: Award,
    desc: 'How the Pathlit Profile Score algorithm computes profile completeness, skill quiz results, and interview responsiveness.',
    topics: ['Skill Quiz Pass Marks', 'Verified Skill Badges', 'Response Time', 'Public Profile'],
  },
  {
    title: 'Engineering CTC & Compensation Negotiation in 2026',
    category: 'Career Growth & Fairness',
    readTime: '9 min read',
    icon: TrendingUp,
    desc: 'How to interpret Pathlit’s Market Fairness benchmark, calculate base vs variable compensation, and evaluate equity grants transparently.',
    topics: ['Median Benchmarking', 'Equity Vesting Schedules', 'Remote Geo-Arbitrage', 'Offer Evaluation'],
  },
];

export const CareerResourcesPage = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      <div className="max-w-3xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#FFB020]/15 text-[#FFB020] border border-[#FFB020]/30 mb-2">
          <BookOpen className="w-3.5 h-3.5" />
          <span>Curated Engineering Knowledge</span>
        </div>
        <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          Micro-Challenge Prep & Career Playbooks
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Targeted technical blueprints designed to close skill gaps, boost your Signal Score, and ace proctored micro-challenges.
        </p>
      </div>

      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {GUIDES.map((g, idx) => {
          const Icon = g.icon;
          return (
            <div
              key={idx}
              className="bg-slate-900/90 border border-slate-800 hover:border-slate-700 rounded-3xl p-6 shadow-xl flex flex-col justify-between transition-all group"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center text-[#FFB020]">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                      {g.category}
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">{g.readTime}</span>
                  </div>
                </div>

                <h3 className="font-heading font-bold text-lg text-white group-hover:text-[#FFB020] transition-colors">
                  {g.title}
                </h3>

                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                  {g.desc}
                </p>

                <div className="flex flex-wrap gap-1.5 pt-2">
                  {g.topics.map((t) => (
                    <span
                      key={t}
                      className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700/80"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-4 mt-6 border-t border-slate-800 flex items-center justify-between text-xs">
                <span className="text-slate-400 font-semibold">Verified Syllabus Aligned</span>
                <Link
                  to="/jobs"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FFB020] hover:underline"
                >
                  <span>Practice on Openings</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
