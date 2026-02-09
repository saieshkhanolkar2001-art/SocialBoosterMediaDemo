"use client";

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';

export default function Header() {
    const [currentId, setCurrentId] = useState<string>("B00T-UP");
    const router = useRouter();
    const pathname = usePathname();

    const generateRandomId = () => {
       const fullUuid = window.crypto.randomUUID();
       return fullUuid
    };

    const handleChatClick = () => {
        const newId = generateRandomId();
        setCurrentId(newId);
        router.push(`/chat/${newId}`);
    };

    useEffect(() => {
        setCurrentId(generateRandomId());
    }, []);

    const isActive = (path: string) => {
        return pathname?.startsWith(path);
    };

    const navLinkClass = (path: string) => {
        return `text-sm font-medium transition-colors px-4 py-2 rounded ${
            isActive(path)
                ? "text-white bg-blue-600/30 border border-blue-500"
                : "text-zinc-400 hover:text-white hover:bg-white/5"
        }`;
    };

    return (
        <nav className="h-auto md:h-20 flex flex-col md:flex-row items-center justify-between px-6 md:px-10 py-4 md:py-0 relative border-b border-white/5 bg-black/50 backdrop-blur-md z-50 gap-4 md:gap-0">
            {/* Left Side: Logo & Navigation */}
            <div className="flex items-center gap-8 w-full md:w-auto justify-between md:justify-start">
                {/* Logo */}
                <div className="flex items-center gap-4 group cursor-pointer">
                    <div className="relative w-16 h-16 md:w-20 md:h-20 overflow-hidden border border-white/10 group-hover:border-white/40 transition-all duration-500">
                        <Image
                            src="/assets/logo.jpeg"
                            alt="Zero Shot Logo"
                            fill
                            className="object-contain p-1"
                            priority
                        />
                    </div>
                </div>

                {/* Navigation Links - Mobile (Hamburger) */}
                <div className="md:hidden flex items-center gap-2">
                    <Link href="/chat">
                        <button className={navLinkClass("/chat")}>Chat</button>
                    </Link>
                    <Link href="/assets">
                        <button className={navLinkClass("/assets")}>Assets</button>
                    </Link>
                    <Link href="/portfolio">
                        <button className={navLinkClass("/portfolio")}>Portfolio</button>
                    </Link>
                </div>
            </div>

            {/* Center: Navigation Links - Desktop */}
            <div className="hidden md:flex items-center gap-4">
                <Link href="/chat">
                    <button className={navLinkClass("/chat")}>Chat</button>
                </Link>
                <Link href="/assets">
                    <button className={navLinkClass("/assets")}>Assets</button>
                </Link>
                <Link href="/portfolio">
                    <button className={navLinkClass("/portfolio")}>Portfolio</button>
                </Link>
            </div>

            {/* Right Side: Chat Trigger */}
            <div className="flex items-center gap-6">
                <button
                    onClick={handleChatClick}
                    className="group flex items-center gap-3 text-xs md:text-[10px] uppercase tracking-[0.2em] font-medium text-zinc-400 hover:text-white transition-all active:scale-95"
                >
                    <span className="hidden sm:inline">New Chat</span>
                    <div className="w-8 h-8 border border-white/20 flex items-center justify-center group-hover:border-white group-hover:bg-white/5 transition-all">
                        <div className="w-1.5 h-1.5 bg-white rotate-45 group-hover:scale-125 transition-transform" />
                    </div>
                </button>
            </div>
        </nav>
    );
}