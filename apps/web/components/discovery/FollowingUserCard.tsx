'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Bell, BellRing, Radio } from 'lucide-react';

export interface FollowedUserItem {
  id: string;
  userId: string;
  nickname: string;
  poppoId?: string;
  avatarUrl: string;
  isLive: boolean;
  roomId?: string | null;
  roomNumber?: string | null;
  roomTitle?: string | null;
  viewerCount?: number;
  viewersFormatted?: string;
  liveNotificationsEnabled?: boolean;
}

interface FollowingUserCardProps {
  user: FollowedUserItem;
  onToggleNotification?: (userId: string, enabled: boolean) => void;
  className?: string;
}

export default function FollowingUserCard({
  user,
  onToggleNotification,
  className = '',
}: FollowingUserCardProps) {
  const router = useRouter();
  const [bellActive, setBellActive] = useState<boolean>(
    user.liveNotificationsEnabled !== false
  );
  const [toggling, setToggling] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const handleBellClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (toggling) return;

    const nextState = !bellActive;
    setBellActive(nextState);
    setToggling(true);

    const msg = nextState
      ? `Live alerts turned ON for ${user.nickname}`
      : `Live alerts turned OFF for ${user.nickname}`;
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2500);

    try {
      if (onToggleNotification) {
        onToggleNotification(user.userId || user.id, nextState);
      } else {
        await fetch('/api/discovery/following', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            targetUserId: user.userId || user.id,
            enabled: nextState,
          }),
        }).catch(() => null);
      }
    } finally {
      setToggling(false);
    }
  };

  const handleCardClick = () => {
    const targetRoom = user.roomNumber || user.roomId;
    if (targetRoom) {
      router.push(`/live/room/${targetRoom}`);
    }
  };

  return (
    <div
      data-testid={`following-user-card-${user.userId || user.id}`}
      className={`relative flex items-center justify-between w-full py-3.5 sm:py-4 px-3 sm:px-4 bg-surface hover:bg-bgPage border border-divider rounded-2xl transition-all ${className}`}
    >
      {/* LEFT & MIDDLE: Circular Avatar with purple ring + Nickname + Watching Count */}
      <div
        role="button"
        tabIndex={0}
        onClick={handleCardClick}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') handleCardClick();
        }}
        className="flex items-center gap-3.5 sm:gap-4 min-w-0 flex-1 cursor-pointer group"
      >
        <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-full shrink-0 ring-2 ring-primary/80 p-[2px] bg-gradient-to-tr from-ctaStart via-primary to-ctaEnd shadow-sm">
          <img
            src={user.avatarUrl || '/avatars/default.png'}
            alt={user.nickname}
            className="w-full h-full rounded-full object-cover bg-searchFill"
            loading="lazy"
          />
          {user.isLive && (
            <span className="absolute bottom-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 ring-2 ring-surface" />
          )}
        </div>

        {/* User Nickname & Watching Count */}
        <div className="min-w-0 space-y-1">
          <h3 className="text-base sm:text-lg font-bold text-textPrimary tracking-tight truncate group-hover:text-primary transition-colors">
            {user.nickname}
          </h3>

          <p className="text-xs sm:text-sm text-textSecondary font-medium tracking-wide">
            {user.isLive ? (
              <span>
                {user.viewersFormatted || `${user.viewerCount || 0}`}{' '}
                <span className="text-textSecondary/80">watching</span>
              </span>
            ) : (
              <span className="text-textSecondary/70">Offline</span>
            )}
          </p>
        </div>
      </div>

      {/* RIGHT: LIVE Badge + Notification Bell Icon */}
      <div className="flex items-center gap-3 sm:gap-4 shrink-0 pl-3">
        {user.isLive && (user.roomNumber || user.roomId) && (
          <Link
            href={`/live/room/${user.roomNumber || user.roomId}`}
            className="px-3.5 sm:px-4 py-1 sm:py-1.5 rounded-full bg-liveBadge hover:brightness-110 active:scale-95 text-white text-xs sm:text-sm font-extrabold tracking-wider uppercase shadow-sm transition-all flex items-center justify-center cursor-pointer"
          >
            LIVE
          </Link>
        )}

        <button
          type="button"
          onClick={handleBellClick}
          aria-label={bellActive ? 'Disable live alerts' : 'Enable live alerts'}
          title={bellActive ? 'Live notifications enabled' : 'Live notifications disabled'}
          className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition-all cursor-pointer ${
            bellActive
              ? 'text-primary hover:bg-searchFill'
              : 'text-textSecondary hover:text-textPrimary hover:bg-searchFill'
          }`}
        >
          {bellActive ? (
            <Bell className="w-5 h-5 sm:w-5.5 sm:h-5.5" />
          ) : (
            <Bell className="w-5 h-5 sm:w-5.5 sm:h-5.5 opacity-50" />
          )}
        </button>
      </div>

      {/* Feedback Toast */}
      {toastMsg && (
        <div className="absolute -top-3 right-4 z-20 px-3 py-1 rounded-full bg-textPrimary border border-primary/40 text-[11px] text-white font-bold shadow-lg animate-fadeIn pointer-events-none">
          {toastMsg}
        </div>
      )}
    </div>
  );
}
