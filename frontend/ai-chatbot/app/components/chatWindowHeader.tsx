import React from 'react';
import Image from 'next/image';
import { getLiveMarketData } from '@/app/lib/market';
import MarketRefresher from './marketRefresher';

// Ensures the entire page segment revalidates every 5m
export const revalidate = 300; 

export default async function ChatWindowHeader() {
  const marketData = await getLiveMarketData();

  return (
    <div className="flex items-center gap-10 h-10">
      {/* Invisible timer component */}
      <MarketRefresher />

      {/* Logo */}
      <div className="relative w-18 h-18 overflow-hidden border border-white/10 group hover:border-white/40 transition-all duration-500">
        <Image
          src="/assets/logo.jpeg"
          alt="Zero Shot Logo"
          fill
          className="object-contain p-1"
          priority
        />
      </div>

      {/* Vertical Divider */}
      <div className="h-10 w-[1px] bg-white/10" />

      {/* Market Data Nodes */}
      <div className="flex gap-12">
        <div className="flex flex-col gap-1">
          <p className="text-[9px] text-zinc-500 uppercase tracking-[0.2em] font-bold">Nifty 50</p>
          <div className="flex items-baseline gap-2">
            <p className="text-sm font-mono text-white tracking-tighter">{marketData?.nifty.price}</p>
            <p className="text-[10px] font-mono text-green-400">{marketData?.nifty.change}</p>
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <p className="text-[9px] text-zinc-500 uppercase tracking-[0.2em] font-bold">Sensex</p>
          <div className="flex items-baseline gap-2">
            <p className="text-sm font-mono text-white tracking-tighter">{marketData?.sensex.price}</p>
            <p className="text-[10px] font-mono text-green-400">{marketData?.sensex.change}</p>
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <p className="text-[9px] text-zinc-500 uppercase tracking-[0.2em] font-bold">Market Mood</p>
          <p className="text-sm font-bold text-orange-400 font-mono tracking-widest">
            {marketData?.mood?.toUpperCase()}
          </p>
        </div>
      </div>
    </div>
  );
}