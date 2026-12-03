'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Crown, ChevronRight, Sparkles, ShieldCheck } from 'lucide-react';

export interface RankedUser {
  rank: number;
  id: string;
  poppoId: string;
  nickname: string;
  avatarUrl: string;
  country: string;
  countryCode: string;
  flagEmoji: string;
  hostLevel: number;
  wealthLevel: number;
  isVerified: boolean;
  score: number;
  scoreFormatted: string;
  profileUrl: string;
}

interface RankingPreviewSectionProps {
  className?: string;
}

export default function RankingPreviewSection({ className = '' }: RankingPreviewSectionProps) {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState<'host' | 'wealth' | 'popularity' | 'gifts' | 'country'>('host');
  const [podium, setPodium] = useState<{
    first: RankedUser | null;
    second: RankedUser | null;
    third: RankedUser | null;
  }>({ first: null, second: null, third: null });
  const [rankings, setRankings] = useState<RankedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isComingSoon, setIsComingSoon] = useState(false);

  const loadRankingPreview = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/discovery/rankings/preview?category=${selectedCategory}`);
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = await res.json();
      if (data.isComingSoon) {
        setIsComingSoon(true);
        setPodium({ first: null, second: null, third: null });
        setRankings([]);
      } else {
        setIsComingSoon(false);
        setPodium(data.podium || { first: null, second: null, third: null });
        setRankings(Array.isArray(data.rankings) ? data.rankings : []);
      }
    } catch (err: any) {
      setError(err?.message || 'Unable to load top hosts');
      setPodium({ first: null, second: null, third: null });
      setRankings([]);
    } finally {
      setLoading(false);
    }
  }, [selectedCategory]);

  useEffect(() => {
    loadRankingPreview();
  }, [loadRankingPreview]);

  const categories = [
    { id: 'host', label: 'Host' },
    { id: 'wealth', label: 'Wealth' },
    { id: 'popularity', label: 'Popularity' },
    { id: 'country', label: 'Country' },
    { id: 'gifts', label: 'Gifts' },
  ];

  return (
    <div
      className={`w-full rounded-2xl sm:rounded-3xl bg-surface border border-divider p-4 sm:p-5 shadow-sm select-none ${className}`}
      data-testid="ranking-preview-section"
    >
      {/* HEADER: Title & View All Link */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <h3 className="text-base sm:text-lg font-black text-textPrimary tracking-tight">
            Top Hosts
          </h3>
          <span className="text-[10px] uppercase font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full border border-primary/20">
            Monthly
          </span>
        </div>

        <Link
          href={`/ranking/${selectedCategory}`}
          className="text-xs text-textSecondary hover:text-primary flex items-center gap-0.5 transition-colors font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg px-1"
        >
          <span>View All</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* CATEGORY SWITCHER CHIPS */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-2">
        {categories.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setSelectedCategory(c.id as any)}
            className={`text-[10px] sm:text-[11px] font-bold px-3 py-1 rounded-full transition-all shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              selectedCategory === c.id
                ? 'bg-primary text-white shadow-xs'
                : 'bg-searchFill text-textSecondary hover:bg-divider hover:text-textPrimary'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* PODIUM DISPLAY */}
      {isComingSoon ? (
        <div className="py-8 text-center space-y-2">
          <Sparkles className="w-6 h-6 text-primary/60 mx-auto animate-pulse" />
          <p className="text-xs font-bold text-textPrimary">Gift Ranking Coming Soon</p>
          <p className="text-[10px] text-textSecondary max-w-xs mx-auto">
            Gift leaderboard analytics are being calculated in the upcoming phase.
          </p>
        </div>
      ) : error ? (
        <div
          data-testid="top-hosts-error"
          className="py-6 px-4 text-center rounded-2xl bg-bgPage border border-danger/30 space-y-2"
        >
          <p className="text-xs font-bold text-danger">Unable to load Top Hosts ({error})</p>
          <p className="text-[11px] text-textSecondary">
            Real host leaderboard data could not be retrieved right now.
          </p>
          <button
            type="button"
            onClick={loadRankingPreview}
            className="px-3.5 py-1.5 rounded-full bg-primary hover:bg-primaryDeep text-white text-xs font-bold transition-colors"
          >
            Retry
          </button>
        </div>
      ) : loading ? (
        <div className="py-6 flex items-center justify-center gap-6">
          <div className="w-16 h-16 rounded-full bg-searchFill animate-pulse" />
          <div className="w-20 h-20 rounded-full bg-searchFill animate-pulse" />
          <div className="w-16 h-16 rounded-full bg-searchFill animate-pulse" />
        </div>
      ) : (
        <div className="space-y-4">
          <div className="pt-4 pb-2 flex items-end justify-center gap-4 sm:gap-8 md:gap-12">
            {/* RANK 2 (Silver) - LEFT */}
            {podium.second && (
              <Link
                href={podium.second.profileUrl}
                className="flex flex-col items-center space-y-1 group hover:scale-105 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl p-1"
              >
                <span className="text-xl sm:text-2xl select-none leading-none drop-shadow">🥈</span>
                <div className="relative">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden ring-2 ring-slate-300 shadow-md bg-searchFill">
                    <img
                      src={podium.second.avatarUrl}
                      alt={podium.second.nickname}
                      onError={(e) => { (e.currentTarget as HTMLImageElement).src = '/assets/brand/kigio-logo.png'; }}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 bg-slate-300 text-slate-900 font-black text-[10px] px-2 py-0.2 rounded-full shadow-md">
                    2
                  </div>
                </div>
                <div className="text-center pt-1">
                  <p className="text-[11px] sm:text-xs font-bold text-textPrimary truncate max-w-[80px]">
                    {podium.second.nickname}
                  </p>
                  <div className="flex items-center justify-center gap-1 text-[10px] font-bold text-amber-600">
                    <span>🪙</span>
                    <span>{podium.second.scoreFormatted}</span>
                  </div>
                </div>
              </Link>
            )}

            {/* RANK 1 (Gold) - CENTER & LARGEST */}
            {podium.first && (
              <Link
                href={podium.first.profileUrl}
                className="flex flex-col items-center space-y-1 group hover:scale-105 transition-transform -mt-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl p-1"
              >
                <span className="text-2xl sm:text-3xl select-none leading-none drop-shadow-[0_4px_10px_rgba(245,158,11,0.4)]">
                  👑
                </span>
                <div className="relative">
                  <div className="w-[72px] h-[72px] sm:w-20 sm:h-20 rounded-full overflow-hidden ring-4 ring-[#FFB800] shadow-lg bg-searchFill">
                    <img
                      src={podium.first.avatarUrl}
                      alt={podium.first.nickname}
                      onError={(e) => { (e.currentTarget as HTMLImageElement).src = '/assets/brand/kigio-logo.png'; }}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 bg-[#FFB800] text-textPrimary font-black text-xs px-2.5 py-0.5 rounded-full shadow-md">
                    1
                  </div>
                </div>
                <div className="text-center pt-1">
                  <div className="flex items-center justify-center gap-1">
                    <p className="text-xs sm:text-sm font-extrabold text-textPrimary truncate max-w-[100px]">
                      {podium.first.nickname}
                    </p>
                    {podium.first.isVerified && (
                      <ShieldCheck className="w-3.5 h-3.5 text-primary shrink-0" />
                    )}
                  </div>
                  <div className="flex items-center justify-center gap-1 text-xs font-extrabold text-amber-600">
                    <span>🪙</span>
                    <span>{podium.first.scoreFormatted}</span>
                  </div>
                </div>
              </Link>
            )}

            {/* RANK 3 (Bronze) - RIGHT */}
            {podium.third && (
              <Link
                href={podium.third.profileUrl}
                className="flex flex-col items-center space-y-1 group hover:scale-105 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl p-1"
              >
                <span className="text-xl sm:text-2xl select-none leading-none drop-shadow">🥉</span>
                <div className="relative">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden ring-2 ring-amber-600 shadow-md bg-searchFill">
                    <img
                      src={podium.third.avatarUrl}
                      alt={podium.third.nickname}
                      onError={(e) => { (e.currentTarget as HTMLImageElement).src = '/assets/brand/kigio-logo.png'; }}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 bg-amber-600 text-white font-black text-[10px] px-2 py-0.2 rounded-full shadow-md">
                    3
                  </div>
                </div>
                <div className="text-center pt-1">
                  <p className="text-[11px] sm:text-xs font-bold text-textPrimary truncate max-w-[80px]">
                    {podium.third.nickname}
                  </p>
                  <div className="flex items-center justify-center gap-1 text-[10px] font-bold text-amber-600">
                    <span>🪙</span>
                    <span>{podium.third.scoreFormatted}</span>
                  </div>
                </div>
              </Link>
            )}
          </div>

          {/* HORIZONTAL HOST STRIP (Ranks 4–10 from real API) */}
          {rankings.length > 3 && (
            <div
              data-testid="top-hosts-horizontal-list"
              className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pt-3 border-t border-divider"
            >
              {rankings.slice(3).map((host) => (
                <Link
                  key={host.id}
                  href={host.profileUrl}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-2xl bg-bgPage hover:bg-searchFill border border-divider shrink-0 transition-colors group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <span className="text-[11px] font-black text-primary w-4 text-center">
                    #{host.rank}
                  </span>
                  <img
                    src={host.avatarUrl}
                    alt={host.nickname}
                    onError={(e) => { (e.currentTarget as HTMLImageElement).src = '/assets/brand/kigio-logo.png'; }}
                    className="w-8 h-8 rounded-full object-cover ring-1 ring-divider bg-surface"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-textPrimary group-hover:text-primary truncate max-w-[90px]">
                      {host.nickname}
                    </p>
                    <p className="text-[10px] text-textSecondary font-medium">
                      {host.flagEmoji} Lv.{host.hostLevel} · {host.scoreFormatted}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
