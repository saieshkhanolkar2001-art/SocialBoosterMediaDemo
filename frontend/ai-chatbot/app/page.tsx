import React from 'react';
import Header from './components/header';
import Footer from './components/footer';

export default function GeometricLanding() {
  return (
    <div className="min-h-screen bg-black text-white selection:bg-zinc-500 overflow-x-hidden flex flex-col justify-between font-sans">
      <Header />

      {/* Main Content */}
      <main className="relative flex-grow flex flex-col items-center justify-center py-10">
        
        {/* Geometric Background Structure */}
        <div className="absolute inset-0 flex justify-center items-center opacity-5 pointer-events-none">
          <div className="w-[600px] h-[600px] border-[2px] border-white rotate-45 animate-[spin_60s_linear_infinite]" />
          <div className="absolute w-[400px] h-[400px] border-[1px] border-white -rotate-45" />
        </div>

        <div className="relative z-10 flex flex-col items-center w-full max-w-6xl px-4">

          {/* TOP SECTION: RAG & SYSTEM STATUS */}
          <div className="w-full grid grid-cols-2 mb-8 px-10">
            {/* Left Node: RAG Status */}
            <div className="flex flex-col items-start gap-2 border-l border-white/20 pl-4">
              <span className="text-[9px] uppercase tracking-[0.3em] text-zinc-500">AI_Core_Status</span>
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <span className="text-xs font-mono">RAG_BOT_ACTIVE</span>
              </div>
              <div className="text-[10px] text-zinc-600 font-mono mt-1">
                Vectors: 1.2M indexed <br /> Latency: 42ms
              </div>
            </div>

            {/* Right Node: Trend Micro-Graph */}
            <div className="flex flex-col items-end gap-2 border-r border-white/20 pr-4">
              <span className="text-[9px] uppercase tracking-[0.3em] text-zinc-500">Asset_Trend_V4</span>
              <svg width="100" height="30" className="opacity-80">
                <path 
                  d="M0 25 L10 20 L25 22 L40 10 L60 15 L80 5 L100 8" 
                  fill="none" 
                  stroke="white" 
                  strokeWidth="1.5" 
                  className="animate-[dash_2s_ease-in-out]"
                />
              </svg>
              <span className="text-xs font-mono text-green-400">+12.4% VOL_INCR</span>
            </div>
          </div>

          {/* Central Hero Text Section */}
          <div className="flex flex-col items-center">
            <div className="w-[1px] h-24 bg-gradient-to-b from-transparent via-white/50 to-white" />

            <div className="py-12 flex flex-col items-center gap-6 relative">
              {/* Floating Orbiting Nodes */}
              <div className="absolute -left-32 top-1/2 -translate-y-1/2 w-20 h-20 border border-white/10 rounded-full flex items-center justify-center animate-bounce">
                 <span className="text-[8px] text-zinc-500 rotate-90">FIN_BOT</span>
              </div>

              <div className="w-2 h-2 bg-white rotate-45 shadow-[0_0_15px_white]" />
              <h1 className="text-5xl md:text-9xl font-black uppercase tracking-tighter text-center drop-shadow-[0_0_30px_rgba(255,255,255,0.3)]">
                FinSight AI
              </h1>
              <div className="w-2 h-2 bg-white rotate-45 shadow-[0_0_15px_white]" />
              
              <p className="text-[10px] uppercase tracking-[1em] text-zinc-500 mt-4">
                Neural Asset Intelligence
              </p>
            </div>

            <div className="w-[1px] h-24 bg-gradient-to-t from-transparent via-white/50 to-white" />
          </div>

          {/* BOTTOM SECTION: LIVE LOGS */}
          <div className="mt-12 w-full max-w-sm">
            <div className="bg-white/5 border border-white/10 p-4 font-mono text-[10px] text-zinc-400">
              <div className="flex justify-between border-b border-white/10 pb-2 mb-2 text-zinc-500 uppercase tracking-widest">
                <span>System_Logs</span>
                <span className="animate-pulse">Live</span>
              </div>
              <p className="text-white/60"> {'>'} Executing sentiment analysis...</p>
              <p> {'>'} Understand Market's Mood: SUCCESS</p>
              <p className="text-green-500/70"> {'>'} Vector DB re-route complete.</p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}