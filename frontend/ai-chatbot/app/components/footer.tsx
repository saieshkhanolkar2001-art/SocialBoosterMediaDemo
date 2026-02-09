"use client";

import React from 'react';

export default function Footer() {
  return (
    <footer className="py-16 flex flex-col items-center gap-8 border-t border-white/5 bg-black">

      <div className="flex gap-4">
        {[...Array(6)].map((_, i) => (
          <div 
            key={i} 
            className={`w-4 h-4 border border-white rotate-45 transition-all duration-700 ${
              i % 2 === 0 ? 'opacity-100 shadow-[0_0_8px_white]' : 'opacity-20'
            }`} 
          />
        ))}
      </div>
      

      <div className="w-full max-w-4xl flex items-center gap-4 px-10">
        <div className="h-[1px] flex-grow bg-gradient-to-r from-transparent to-white/20" />
                
        <div className="h-[1px] flex-grow bg-gradient-to-l from-transparent to-white/20" />
      </div>
    </footer>
  );
}