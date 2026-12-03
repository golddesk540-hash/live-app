'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Search,
  Coins,
  Download,
  Monitor,
  X,
  User,
  HelpCircle,
  Settings,
  LogOut,
  Shield,
  ChevronDown,
  Globe,
  Bell,
  Sparkles,
  ExternalLink,
} from 'lucide-react';
import { DesignFixtures } from '@/lib/design/designFixtures';

export interface WebTopNavProps {
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  onSearchSubmit?: (query: string) => void;
  onOpenAppModal?: () => void;
  onOpenDesktopModal?: () => void;
  isUr?: boolean;
  onToggleLang?: () => void;
  className?: string;
}

export const WebTopNav: React.FC<WebTopNavProps> = ({
  searchQuery = '',
  onSearchChange,
  onSearchSubmit,
  onOpenAppModal,
  onOpenDesktopModal,
  isUr = false,
  onToggleLang,
  className = '',
}) => {
  const router = useRouter();
  const [localSearch, setLocalSearch] = useState(searchQuery);
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Sync internal search state with external prop
  useEffect(() => {
    setLocalSearch(searchQuery);
  }, [searchQuery]);

  // Click outside listener for user dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowUserDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Use DesignFixtures for deterministic current user & wallet data
  const user = DesignFixtures.currentUserProfile;
  const coinBalance = DesignFixtures.wallet.coinBalance;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const q = localSearch.trim();
      if (onSearchSubmit) {
        onSearchSubmit(q);
      } else if (q) {
        router.push(`/search?q=${encodeURIComponent(q)}`);
      }
    }
  };

  const handleClearSearch = () => {
    setLocalSearch('');
    if (onSearchChange) onSearchChange('');
  };

  return (
    <header
      className={`sticky top-0 z-40 bg-surface/95 backdrop-blur-md border-b border-divider h-16 px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-3 shadow-xs ${className}`}
      dir={isUr ? 'rtl' : 'ltr'}
    >
      {/* 1. BRAND LOGO */}
      <div className="flex items-center gap-3 shrink-0">
        <Link href="/live" className="flex items-center gap-2.5 group">
          <img
            src="/assets/brand/kigio-logo.png"
            alt="Kigio Live"
            className="w-9 h-9 rounded-xl object-contain shrink-0 shadow-sm group-hover:scale-105 transition-transform"
          />
          <span className="font-extrabold text-lg sm:text-xl tracking-tight text-textPrimary flex items-center gap-1">
            Kigio <span className="text-primary">Live</span>
          </span>
        </Link>
      </div>

      {/* 2. CENTER SEARCH CONTROL (Desktop & Tablet) */}
      <div className="flex-1 max-w-md mx-2 sm:mx-4 hidden md:block">
        <div className="relative">
          <Search
            className={`absolute ${
              isUr ? 'right-3.5' : 'left-3.5'
            } top-1/2 -translate-y-1/2 w-4 h-4 text-textSecondary`}
          />
          <input
            type="text"
            value={localSearch}
            onChange={(e) => {
              setLocalSearch(e.target.value);
              if (onSearchChange) onSearchChange(e.target.value);
            }}
            onKeyDown={handleKeyDown}
            placeholder={
              isUr
                ? 'اسٹریمرز، لائیو رومز یا آئی ڈی تلاش کریں...'
                : 'Search streamers, live rooms, user ID...'
            }
            className={`w-full ${
              isUr ? 'pr-10 pl-9' : 'pl-10 pr-9'
            } py-2 bg-searchFill hover:bg-divider/60 focus:bg-surface text-sm text-textPrimary placeholder-textSecondary border border-transparent focus:border-primary focus:ring-2 focus:ring-primary/10 rounded-full outline-none transition-all`}
          />
          {localSearch && (
            <button
              type="button"
              onClick={handleClearSearch}
              className={`absolute ${
                isUr ? 'left-3' : 'right-3'
              } top-1/2 -translate-y-1/2 text-textSecondary hover:text-textPrimary`}
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* 3. RIGHT ACTIONS: GET COINS, GET THE APP, DESKTOP ICON, USER AVATAR */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        {/* Mobile Search Trigger Button */}
        <button
          type="button"
          onClick={() => setShowMobileSearch(!showMobileSearch)}
          className="md:hidden w-8 h-8 rounded-full bg-searchFill hover:bg-divider flex items-center justify-center text-textSecondary transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          aria-label="Search"
        >
          <Search className="w-4 h-4" />
        </button>

        {/* Action: Get Coins */}
        <Link
          href="/recharge"
          className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-gradient-to-r from-amber-50 to-yellow-50 hover:from-amber-100 hover:to-yellow-100 border border-amber-200/80 text-amber-800 text-xs font-bold shadow-xs transition-all whitespace-nowrap shrink-0"
          title="Top up coins"
        >
          <Coins className="w-3.5 h-3.5 text-amber-500 fill-amber-400 shrink-0" />
          <span className="hidden md:inline">{isUr ? 'کوائنز لیں' : 'Get Coins'}</span>
          <span className="font-extrabold text-amber-900">{coinBalance.toLocaleString()}</span>
        </Link>

        {/* Action: Download APK for Testing (hidden unless NEXT_PUBLIC_USE_DIRECT_APK=true) */}
        {process.env.NEXT_PUBLIC_USE_DIRECT_APK === 'true' && (
          <a
            href="/popo-live.apk"
            download="popo-live.apk"
            className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white text-xs font-bold shadow-sm hover:shadow transition-all whitespace-nowrap shrink-0"
            title="Download Android APK for Mobile Testing"
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            <span>{isUr ? 'ٹیسٹنگ APK' : 'Download APK for Testing'}</span>
          </a>
        )}

        {/* Action: Get the App */}
        <button
          type="button"
          onClick={onOpenAppModal}
          className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-bgPage to-purple-50 hover:from-purple-100 hover:to-purple-200 border border-divider text-primary text-xs font-bold shadow-xs transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <Download className="w-3.5 h-3.5 text-primary shrink-0" />
          <span>{isUr ? 'ایپ حاصل کریں' : 'Get the App'}</span>
        </button>

        {/* Action: Desktop Icon */}
        <button
          type="button"
          onClick={onOpenDesktopModal || onOpenAppModal}
          className="hidden lg:flex w-8 h-8 rounded-full bg-searchFill hover:bg-divider text-textSecondary hover:text-textPrimary items-center justify-center transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          title="Kigio Live Desktop Client"
          aria-label="Desktop App"
        >
          <Monitor className="w-4 h-4 text-textPrimary" />
        </button>

        {/* Language Toggle */}
        {onToggleLang && (
          <button
            type="button"
            onClick={onToggleLang}
            className="px-2.5 py-1 rounded-full bg-searchFill hover:bg-divider text-[11px] font-bold text-textPrimary transition-colors border border-divider whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            title="Toggle language"
          >
            {isUr ? 'English' : 'اردو'}
          </button>
        )}

        {/* User Avatar with VIP Badge & Dropdown */}
        <div className="relative shrink-0" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setShowUserDropdown(!showUserDropdown)}
            className="flex items-center gap-1.5 p-0.5 rounded-full hover:bg-searchFill transition-colors focus:outline-none"
            aria-expanded={showUserDropdown}
            aria-label="User Profile Menu"
          >
            <div className="relative">
              <img
                src={user.avatarUrl}
                alt={user.nickname}
                className="w-8 h-8 rounded-full object-cover ring-2 ring-primary/40"
              />
              {/* Online Green Indicator */}
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-surface" />
            </div>

            {/* Nickname & VIP badge on desktop */}
            <div className="hidden lg:flex items-center gap-1.5 pl-1">
              <span className="text-xs font-bold text-textPrimary max-w-[85px] truncate">
                {user.nickname}
              </span>
              <span className="bg-gradient-to-r from-amber-400 to-amber-500 text-white text-[9px] font-black px-1.5 py-0.2 rounded-full shadow-2xs">
                VIP {user.vipLevel}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-textSecondary" />
            </div>
          </button>

          {/* User Dropdown Menu */}
          {showUserDropdown && (
            <div
              className={`absolute ${
                isUr ? 'left-0' : 'right-0'
              } mt-2 w-64 rounded-2xl bg-surface border border-divider shadow-2xl p-2 z-50 text-xs space-y-1 animate-in fade-in slide-in-from-top-2 duration-150`}
            >
              {/* Profile Card Header */}
              <div className="p-3 bg-gradient-to-br from-bgPage to-purple-50/40 rounded-xl border border-divider mb-1">
                <div className="flex items-center gap-2.5">
                  <img
                    src={user.avatarUrl}
                    alt={user.nickname}
                    className="w-10 h-10 rounded-full object-cover ring-1 ring-primary"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-extrabold text-textPrimary truncate">{user.nickname}</p>
                    <p className="text-[10px] text-textSecondary">ID: {user.poppoId}</p>
                  </div>
                  <span className="bg-amber-100 text-amber-800 text-[10px] font-black px-2 py-0.5 rounded-full">
                    VIP {user.vipLevel}
                  </span>
                </div>
                <div className="mt-2.5 pt-2 border-t border-divider flex items-center justify-between text-[11px]">
                  <span className="text-textSecondary">{isUr ? 'سکے بیلنس' : 'Coin Balance'}:</span>
                  <span className="font-extrabold text-amber-600 flex items-center gap-1">
                    <Coins className="w-3 h-3" />
                    {coinBalance.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Menu Links */}
              <Link
                href="/profile"
                onClick={() => setShowUserDropdown(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-textPrimary hover:bg-searchFill transition-colors font-medium"
              >
                <User className="w-4 h-4 text-primary" />
                <span>{isUr ? 'میری پروفائل' : 'My Profile'}</span>
              </Link>

              <Link
                href="/recharge"
                onClick={() => setShowUserDropdown(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-textPrimary hover:bg-searchFill transition-colors font-medium"
              >
                <Coins className="w-4 h-4 text-amber-500" />
                <span>{isUr ? 'کوائنز ریچارج' : 'Recharge Coins'}</span>
              </Link>

              <Link
                href="/help"
                onClick={() => setShowUserDropdown(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-textPrimary hover:bg-searchFill transition-colors font-medium"
              >
                <HelpCircle className="w-4 h-4 text-primary" />
                <span>{isUr ? 'ہیلپ سینٹر' : 'Help Center'}</span>
              </Link>

              <Link
                href="/settings"
                onClick={() => setShowUserDropdown(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-textPrimary hover:bg-searchFill transition-colors font-medium"
              >
                <Settings className="w-4 h-4 text-primary" />
                <span>{isUr ? 'سیٹنگز' : 'Settings'}</span>
              </Link>

              <div className="pt-1 border-t border-divider">
                <button
                  type="button"
                  onClick={() => {
                    setShowUserDropdown(false);
                    router.push('/login');
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-rose-600 hover:bg-rose-50 transition-colors font-bold text-left"
                >
                  <LogOut className="w-4 h-4" />
                  <span>{isUr ? 'لاگ آؤٹ' : 'Log Out'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 4. EXPANDABLE MOBILE SEARCH BAR */}
      {showMobileSearch && (
        <div className="absolute top-16 inset-x-0 bg-surface border-b border-divider p-3 shadow-md md:hidden z-50">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-textSecondary" />
            <input
              type="text"
              autoFocus
              value={localSearch}
              onChange={(e) => {
                setLocalSearch(e.target.value);
                if (onSearchChange) onSearchChange(e.target.value);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  setShowMobileSearch(false);
                  handleKeyDown(e);
                }
              }}
              placeholder="Search streamers, rooms, ID..."
              className="w-full pl-10 pr-9 py-2 bg-searchFill text-sm text-textPrimary placeholder-textSecondary rounded-full border border-divider outline-none focus:border-primary"
            />
            <button
              type="button"
              onClick={() => setShowMobileSearch(false)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-textSecondary hover:text-textPrimary"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

export default WebTopNav;
