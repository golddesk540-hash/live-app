'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronLeft, ChevronRight, Crown, Sparkles } from 'lucide-react';

export interface BannerItem {
  id: string;
  title: string;
  description: string;
  desktopImageUrl: string;
  mobileImageUrl: string;
  destination: string;
  ctaText: string;
  badgeText?: string;
  displayOrder: number;
}

interface DiscoveryBannerCarouselProps {
  className?: string;
}

const FALLBACK_BANNER: BannerItem = {
  id: 'kigio-live-rankings',
  title: 'Live Creator Rankings',
  description: 'Discover top broadcasters and rising stars on Kigio Live.',
  desktopImageUrl: '/assets/brand/kigio-logo.png',
  mobileImageUrl: '/assets/brand/kigio-logo.png',
  destination: '/ranking',
  ctaText: 'View Now >',
  badgeText: 'FEATURED',
  displayOrder: 0,
};

export default function DiscoveryBannerCarousel({ className = '' }: DiscoveryBannerCarouselProps) {
  const router = useRouter();
  const [banners, setBanners] = useState<BannerItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  // Fetch banners from backend API
  useEffect(() => {
    let isMounted = true;
    async function loadBanners() {
      try {
        const res = await fetch('/api/discovery/banners');
        if (res.ok) {
          const data = await res.json();
          if (isMounted && data.success && Array.isArray(data.banners) && data.banners.length > 0) {
            setBanners(data.banners);
          } else if (isMounted) {
            setBanners([FALLBACK_BANNER]);
          }
        } else if (isMounted) {
          setBanners([FALLBACK_BANNER]);
        }
      } catch {
        if (isMounted) setBanners([FALLBACK_BANNER]);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    loadBanners();
    return () => { isMounted = false; };
  }, []);

  // Automatic sliding timer (4 seconds)
  useEffect(() => {
    if (banners.length <= 1 || isPaused) return;

    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % banners.length);
    }, 4500);

    return () => clearInterval(timer);
  }, [banners.length, isPaused]);

  const handlePrev = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setCurrentIndex((prev) => (prev === 0 ? banners.length - 1 : prev - 1));
  };

  const handleNext = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setCurrentIndex((prev) => (prev + 1) % banners.length);
  };

  // Touch swipe support for mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchEndX.current = null;
    setIsPaused(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = () => {
    setIsPaused(false);
    if (!touchStartX.current || !touchEndX.current) return;
    const distance = touchStartX.current - touchEndX.current;
    if (distance > 50) {
      handleNext();
    } else if (distance < -50) {
      handlePrev();
    }
    touchStartX.current = null;
    touchEndX.current = null;
  };

  const handleBannerClick = async (banner: BannerItem) => {
    // Record click analytics asynchronously
    try {
      fetch(`/api/discovery/banners/${banner.id}/click`, { method: 'POST' });
    } catch (e) {
      // ignore tracking error
    }
    const dest = banner.destination || '/ranking';
    router.push(dest);
  };

  if (loading) {
    return (
      <div className={`w-full aspect-[21/9] sm:aspect-[24/8] md:aspect-[28/8] max-h-56 rounded-2xl sm:rounded-3xl bg-searchFill border border-divider animate-pulse ${className}`} />
    );
  }

  if (banners.length === 0) return null;

  const current = banners[currentIndex] || banners[0];

  return (
    <div
      className={`relative w-full rounded-2xl sm:rounded-3xl overflow-hidden shadow-lg group select-none ${className}`}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      data-testid="discovery-banner-carousel"
    >
      {/* Banner Canvas Card */}
      <div
        onClick={() => handleBannerClick(current)}
        className="cursor-pointer relative w-full aspect-[21/9] sm:aspect-[24/8] md:aspect-[28/8] max-h-56 rounded-2xl sm:rounded-3xl overflow-hidden bg-gradient-to-r from-ctaStart via-primary to-ctaEnd border border-primary/20 flex items-center justify-between py-4 px-11 sm:py-6 sm:px-14 md:py-8 md:px-14"
      >
        {/* Subtle decorative purple glows */}
        <div className="absolute top-0 right-1/4 w-48 h-48 rounded-full bg-white/15 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 left-10 w-40 h-40 rounded-full bg-ctaStart/30 blur-2xl pointer-events-none" />

        {/* LEFT TEXT & CTA CONTENT */}
        <div className="relative z-10 flex flex-col justify-center items-start space-y-1.5 sm:space-y-2.5 max-w-[68%]">
          {current.badgeText && (
            <span className="px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-sm border border-white/25 text-[9px] sm:text-[10px] font-black uppercase tracking-wider text-white shadow-xs">
              {current.badgeText}
            </span>
          )}

          <h2 className="text-lg sm:text-2xl md:text-3xl font-black text-white tracking-tight leading-tight drop-shadow-sm">
            {current.title}
          </h2>

          <p className="text-xs sm:text-sm md:text-base text-white/85 font-medium truncate max-w-full">
            {current.description}
          </p>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleBannerClick(current);
            }}
            className="mt-1 sm:mt-2 px-3.5 py-1.5 sm:px-5 sm:py-2 rounded-full bg-surface hover:bg-bgPage active:scale-95 text-primary text-[11px] sm:text-xs md:text-sm font-extrabold shadow-md flex items-center gap-1 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <span>{current.ctaText || 'View Now >'}</span>
          </button>
        </div>

        {/* RIGHT REGAL ILLUSTRATION (Golden Crown matching first-viewport reference) */}
        <div className="relative z-10 flex items-center justify-center pr-2 sm:pr-6 shrink-0">
          <div className="relative flex items-center justify-center">
            {/* Crown Glow Aura */}
            <div className="absolute w-24 h-24 sm:w-32 sm:h-32 rounded-full bg-amber-400/25 blur-xl animate-pulse" />
            
            {/* Gold Crown graphic */}
            <div className="relative w-16 h-16 sm:w-24 sm:h-24 md:w-28 md:h-28 flex items-center justify-center drop-shadow-[0_10px_20px_rgba(245,158,11,0.4)]">
              <span className="text-5xl sm:text-7xl md:text-8xl select-none transform hover:scale-110 transition-transform">
                👑
              </span>
            </div>
          </div>
        </div>

        {/* Subtle Carousel Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-primaryDeep/15 via-transparent to-primaryDeep/10 pointer-events-none" />
      </div>

      {/* PREVIOUS & NEXT CONTROLS (Desktop & Tablet Hover) */}
      {banners.length > 1 && (
        <>
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous banner"
            className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 z-20 w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-surface/20 hover:bg-surface/35 backdrop-blur-md text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity border border-white/25"
          >
            <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Next banner"
            className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 z-20 w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-surface/20 hover:bg-surface/35 backdrop-blur-md text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity border border-white/25"
          >
            <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>

          {/* PAGINATION DOT INDICATORS */}
          <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 pointer-events-none">
            {banners.map((_, i) => (
              <span
                key={i}
                className={`transition-all duration-300 rounded-full ${
                  i === currentIndex
                    ? 'w-5 sm:w-6 h-1.5 bg-surface'
                    : 'w-1.5 h-1.5 bg-white/40'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
