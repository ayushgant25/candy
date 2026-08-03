import React from 'react';

interface LoadingScreenProps {
  message?: string;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ message = 'INITIALIZING SYSTEM...' }) => {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#02020a]">
      {/* Glow Backdrops */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-purple-500/10 rounded-full blur-[100px] pointer-events-none animate-pulse-slow"></div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-cyan-500/10 rounded-full blur-[80px] pointer-events-none animate-pulse-slow"></div>

      {/* Cyber Core Loading Spinner */}
      <div className="relative w-28 h-28 flex items-center justify-center">
        {/* Outer Tech Ring */}
        <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-cyan-400 border-b-cyan-400 animate-spin" style={{ animationDuration: '2s' }}></div>
        {/* Middle Tech Ring */}
        <div className="absolute inset-2 rounded-full border border-dashed border-purple-500/60 animate-spin" style={{ animationDuration: '4s', animationDirection: 'reverse' }}></div>
        {/* Inner Core */}
        <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-cyan-500 to-purple-600 animate-pulse flex items-center justify-center shadow-lg shadow-cyan-500/30">
          <div className="w-8 h-8 rounded-full bg-[#02020a] flex items-center justify-center">
            <div className="w-3 h-3 rounded-full bg-cyan-400 animate-ping"></div>
          </div>
        </div>
      </div>

      {/* Futuristic Status Text */}
      <div className="mt-8 flex flex-col items-center gap-1.5 font-cyber">
        <p className="text-cyan-400 tracking-[0.25em] text-sm font-semibold animate-pulse">
          {message}
        </p>
        <div className="flex gap-1 mt-1 justify-center">
          <span className="w-2 h-1 bg-cyan-500 rounded-sm animate-bounce" style={{ animationDelay: '0ms' }}></span>
          <span className="w-2 h-1 bg-cyan-500 rounded-sm animate-bounce" style={{ animationDelay: '150ms' }}></span>
          <span className="w-2 h-1 bg-cyan-500 rounded-sm animate-bounce" style={{ animationDelay: '300ms' }}></span>
        </div>
      </div>

      {/* Side bar decorations */}
      <div className="absolute bottom-4 left-6 text-[10px] text-slate-600 font-mono tracking-widest hidden md:block">
        SYSTEM: ACTIVE // STACK: REACT_TS_TAILWIND_SUPABASE
      </div>
      <div className="absolute bottom-4 right-6 text-[10px] text-slate-600 font-mono tracking-widest hidden md:block">
        SECURE_CONNECTION: ESTABLISHED
      </div>
    </div>
  );
};
