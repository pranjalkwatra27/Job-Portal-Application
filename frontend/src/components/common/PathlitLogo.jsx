import React from 'react';

export const PathlitLogo = ({ size = 'md', light = false, showTagline = false }) => {
  const iconSizes = {
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16',
  };

  const textSizes = {
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-3xl',
    xl: 'text-4xl',
  };

  return (
    <div className="flex items-center gap-3 select-none">
      
      <div className={`relative ${iconSizes[size]} flex items-center justify-center shrink-0`}>
        <svg viewBox="0 0 40 40" fill="none" className="w-full h-full drop-shadow-md">
          
          <rect width="40" height="40" rx="10" fill={light ? '#0B1020' : '#0B1020'} stroke="#1E293B" strokeWidth="1.5" />
          
          
          <path
            d="M8 30C12 30 16 23 20 20C24 17 28 12 30 10"
            stroke="#334155"
            strokeWidth="3.5"
            strokeLinecap="round"
          />

          
          <path
            d="M8 30C12 30 16 23 20 20C24 17 28 12 30 10"
            stroke="url(#amberGradient)"
            strokeWidth="3"
            strokeLinecap="round"
          />

          
          <circle cx="30" cy="10" r="4.5" fill="#FFB020" />
          <circle cx="30" cy="10" r="2" fill="#FFFFFF" />

          
          <circle cx="16" cy="23" r="2.2" fill="#14B8A6" />

          <defs>
            <linearGradient id="amberGradient" x1="8" y1="30" x2="30" y2="10" gradientUnits="userSpaceOnUse">
              <stop stopColor="#14B8A6" />
              <stop offset="0.5" stopColor="#FFB020" />
              <stop offset="1" stopColor="#FFA000" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      <div className="flex flex-col">
        <span className={`font-heading font-extrabold ${textSizes[size]} tracking-tight leading-none ${light ? 'text-[#0B1020]' : 'text-white'}`}>
          Path<span className="text-[#FFB020]">lit</span>
        </span>
        {showTagline && (
          <span className="text-[10px] font-medium tracking-wider uppercase text-slate-400 mt-0.5">
            Hiring, lit from both sides
          </span>
        )}
      </div>
    </div>
  );
};

export default PathlitLogo;
