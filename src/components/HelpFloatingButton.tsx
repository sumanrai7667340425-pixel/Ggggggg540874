import React, { useState } from 'react';
import { TELEGRAM_SUPPORT_URL } from '../services/storage';

export const HelpFloatingButton: React.FC = () => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <aside aria-label="Support and Help" className="fixed bottom-20 right-4 z-40 flex flex-col items-end">
      {isHovered && (
        <div className="mb-2 bg-slate-900/95 backdrop-blur-md border border-emerald-500/40 text-emerald-400 text-xs px-3 py-1.5 rounded-xl shadow-xl whitespace-nowrap animate-in fade-in slide-in-from-bottom-2">
          <span>24/7 Telegram Support</span>
        </div>
      )}
      <a
        href={TELEGRAM_SUPPORT_URL}
        target="_blank"
        rel="noopener noreferrer"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="group relative flex items-center justify-center w-13 h-13 rounded-full bg-gradient-to-tr from-emerald-600 via-teal-500 to-emerald-400 p-0.5 shadow-lg shadow-emerald-500/30 hover:scale-105 active:scale-95 transition-all duration-200"
        title="Help & Telegram Support"
      >
        <div className="w-full h-full rounded-full bg-[#0a1118] flex items-center justify-center p-2">
          {/* Custom Robot Support Head matching the screenshot */}
          <svg
            viewBox="0 0 48 48"
            fill="none"
            className="w-8 h-8 text-emerald-400 group-hover:text-emerald-300 transition-colors"
          >
            {/* Antenna */}
            <circle cx="24" cy="6" r="3" fill="#10B981" />
            <path d="M24 9V14" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" />
            {/* Robot Head */}
            <rect x="8" y="14" width="32" height="24" rx="8" fill="#10B981" fillOpacity="0.2" stroke="#10B981" strokeWidth="2.5" />
            {/* Headset Earcups */}
            <rect x="4" y="21" width="4" height="10" rx="2" fill="#10B981" />
            <rect x="40" y="21" width="4" height="10" rx="2" fill="#10B981" />
            {/* Eyes */}
            <circle cx="18" cy="24" r="3.5" fill="#34D399" />
            <circle cx="30" cy="24" r="3.5" fill="#34D399" />
            {/* Smile / mouth */}
            <path d="M18 31C20 33.5 28 33.5 30 31" stroke="#34D399" strokeWidth="2.5" strokeLinecap="round" />
            {/* Microphone piece */}
            <path d="M40 28H36C34 28 33 29 33 31" stroke="#10B981" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
        {/* Pulsing indicator */}
        <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500 border-2 border-[#070a0f]"></span>
        </span>
      </a>
    </aside>
  );
};
