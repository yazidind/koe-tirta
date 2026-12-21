'use client';

/**
 * Modul: Manajemen Katalog (Daeven Natan S M)
 * AI Prompt: "Buatkan komponen wrapper PageTransition.tsx untuk transisi halus saat berpindah halaman di Next.js App Router."
 */

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [isTransitioning, setIsTransitioning] = useState(false);

  useEffect(() => {
    const startTimer = setTimeout(() => {
      setIsTransitioning(true);
    }, 0);
    const endTimer = setTimeout(() => {
      setIsTransitioning(false);
    }, 450);

    return () => {
      clearTimeout(startTimer);
      clearTimeout(endTimer);
    };
  }, [pathname]);

  return (
    <>
      {/* Top Route Progress Bar */}
      <div
        className={`fixed top-0 left-0 right-0 z-50 h-1 pointer-events-none transition-opacity duration-300 ${
          isTransitioning ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div
          className={`h-full bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-600 shadow-[0_0_12px_rgba(245,158,11,0.85)] transition-all duration-500 ease-out ${
            isTransitioning ? 'w-full' : 'w-0'
          }`}
        />
      </div>

      {/* Animated Page Container */}
      <div
        key={pathname}
        className="flex-1 flex flex-col animate-page-enter"
      >
        {children}
      </div>
    </>
  );
}
