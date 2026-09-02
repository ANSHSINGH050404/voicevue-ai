"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

const InterviewHeader = () => {
  const pathname = usePathname() || "";
  const isLiveSession = pathname.includes("/start");

  return (
    <header className="sticky top-0 z-50 bg-gray-950/95 backdrop-blur-sm border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center space-x-3">
            <Image
              src="/ai-avatar.jpg"
              alt="VoiceVue AI"
              width={140}
              height={40}
              className="rounded-full h-10 w-auto object-contain"
              priority
            />
          </Link>

          {isLiveSession ? (
            <div className="hidden sm:flex items-center space-x-2">
              <div className="flex items-center space-x-2 px-3 py-1.5 bg-white/10 text-gray-200 rounded-full text-sm font-medium">
                <div className="w-2 h-2 bg-purple-400 rounded-full" />
                <span>Voice interview</span>
              </div>
            </div>
          ) : (
            <div className="hidden sm:flex items-center space-x-2">
              <div className="flex items-center space-x-2 px-3 py-1.5 bg-white/5 text-gray-400 rounded-full text-sm font-medium">
                <span>Ready to join</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default InterviewHeader;
