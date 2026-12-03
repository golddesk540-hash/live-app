'use client';

import React from 'react';
import Link from 'next/link';

export interface KigioLogoProps {
  className?: string;
  isDark?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const KigioLogo: React.FC<KigioLogoProps> = ({
  className = '',
  isDark = false,
  size = 'md',
}) => {
  const boxDimensions =
    size === 'lg'
      ? 'w-10 h-10 rounded-xl'
      : size === 'sm'
      ? 'w-7 h-7 rounded-md'
      : 'w-8 h-8 rounded-lg';
  const textMainSize =
    size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-lg' : 'text-xl';
  const liveSize =
    size === 'lg' ? 'text-base' : size === 'sm' ? 'text-xs' : 'text-sm';

  return (
    <Link
      href="/"
      className={`inline-flex items-center gap-2.5 group select-none shrink-0 ${className}`}
    >
      {/* Official Kigio Live Brand Mark */}
      <img
        src="/assets/brand/kigio-logo.png"
        alt="Kigio Live"
        className={`${boxDimensions} object-contain shrink-0 shadow-sm transition-transform duration-200 group-hover:scale-105`}
      />

      {/* Brand Text: "Kigio LIVE" */}
      <div className="flex items-baseline gap-1 whitespace-nowrap">
        <span
          className={`font-black ${textMainSize} tracking-tight leading-none ${
            isDark ? 'text-white' : 'text-textPrimary'
          }`}
        >
          Kigio
        </span>
        <span
          className={`font-bold ${liveSize} tracking-widest uppercase leading-none ${
            isDark ? 'text-white/80' : 'text-primary'
          }`}
        >
          LIVE
        </span>
      </div>
    </Link>
  );
};
