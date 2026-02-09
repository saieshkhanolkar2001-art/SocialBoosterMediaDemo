"use client";
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function MarketRefresher() {
  const router = useRouter();

  useEffect(() => {
    // 300,000ms = 5 minutes
    const interval = setInterval(() => {
      router.refresh();
    }, 300000);

    return () => clearInterval(interval);
  }, [router]);

  return null; 
}