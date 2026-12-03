import React from 'react';
import { cn } from '@/lib/utils';
import { Crown, Radio, Sparkles, Mic2 } from 'lucide-react';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'level' | 'vip' | 'live' | 'host' | 'party' | 'category' | 'outline' | 'success';
  level?: number;
  size?: 'xs' | 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({
  className,
  variant = 'category',
  level = 1,
  size = 'sm',
  children,
  ...props
}) => {
  // Determine level color gradient dynamically based on wealth scale
  const getLevelGradient = (lvl: number) => {
    if (lvl >= 70) return 'from-[#9B4DFF] via-[#7928CA] to-[#00E5FF] text-white'; // God / Royal Tier
    if (lvl >= 40) return 'from-[#9333EA] to-[#3B82F6] text-white';              // Diamond Tier
    if (lvl >= 20) return 'from-[#FFB800] to-[#FF8C00] text-black font-extrabold'; // Gold Tier
    if (lvl >= 10) return 'from-[#94A3B8] to-[#475569] text-white';              // Silver Tier
    return 'from-[#78350F] to-[#B45309] text-amber-100';                         // Bronze Tier
  };

  const sizes = {
    xs: 'text-[9px] px-1.5 py-0.5 rounded-full font-bold',
    sm: 'text-[11px] px-2.5 py-0.5 rounded-full font-bold',
    md: 'text-xs px-3 py-1 rounded-full font-bold',
  };

  if (variant === 'level') {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1 bg-gradient-to-r shadow-sm select-none',
          getLevelGradient(level),
          sizes[size],
          className
        )}
        {...props}
      >
        <Sparkles className="w-2.5 h-2.5 shrink-0" />
        <span>Lv.{level}</span>
      </span>
    );
  }

  if (variant === 'vip') {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1 bg-popo-gold text-textPrimary font-black shadow-glow-gold select-none uppercase tracking-wide',
          sizes[size],
          className
        )}
        {...props}
      >
        <Crown className="w-3 h-3 fill-textPrimary shrink-0" />
        <span>{children || 'VIP'}</span>
      </span>
    );
  }

  if (variant === 'live') {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1.5 bg-liveBadge text-white font-extrabold uppercase tracking-wider shadow-sm select-none',
          sizes[size],
          className
        )}
        {...props}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-white animate-live-pulse shrink-0" />
        <span>{children || 'LIVE'}</span>
      </span>
    );
  }

  if (variant === 'host') {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1 bg-primary/10 text-primary border border-primary/25 uppercase tracking-wider',
          sizes[size],
          className
        )}
        {...props}
      >
        <Mic2 className="w-2.5 h-2.5" />
        <span>{children || 'HOST'}</span>
      </span>
    );
  }

  if (variant === 'party') {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1 bg-cta-gradient text-white font-bold',
          sizes[size],
          className
        )}
        {...props}
      >
        <Radio className="w-2.5 h-2.5" />
        <span>{children || '9-SEAT'}</span>
      </span>
    );
  }

  if (variant === 'success') {
    return (
      <span
        className={cn('inline-flex items-center gap-1 bg-emerald-500/10 text-emerald-700 border border-emerald-500/25', sizes[size], className)}
        {...props}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
        <span>{children}</span>
      </span>
    );
  }

  return (
    <span
      className={cn(
        'inline-flex items-center bg-searchFill hover:bg-divider/70 text-textSecondary border border-divider transition-colors',
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
};
