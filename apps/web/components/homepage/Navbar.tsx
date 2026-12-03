'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Globe, Download, LogIn, Menu, X, Sparkles } from 'lucide-react';
import { content } from './content';
import { useLanguage } from '@/lib/languageContext';
import { KigioLogo } from '@/components/poppo/KigioLogo';

export interface NavbarProps {
  lang?: 'en' | 'ur';
  onToggleLang?: () => void;
  onOpenLogin?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  lang: propLang,
  onToggleLang: propToggle,
  onOpenLogin,
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const { lang: contextLang, toggleLang: contextToggle } = useLanguage();

  const lang = propLang || contextLang || 'en';
  const onToggle = propToggle || contextToggle;
  const t = content[lang].nav;
  const isUr = lang === 'ur';

  const navLinks = [
    { label: t.home, href: '/' },
    { label: t.news, href: '/news' },
    { label: t.agency, href: '/agency' },
    { label: t.about, href: '/about' },
    { label: t.contact, href: '/contact' },
  ];

  return (
    <header className="sticky top-0 z-50 w-full bg-white/95 backdrop-blur-md border-b border-divider transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        {/* Official Kigio Live Brand Logo */}
        <KigioLogo size="md" />

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-7">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.label}
                href={link.href}
                className={`text-sm font-semibold transition-colors relative py-1 group ${
                  isActive ? 'text-primary' : 'text-textSecondary hover:text-textPrimary'
                }`}
              >
                <span>{link.label}</span>
                <span
                  className={`absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-[#9B4DFF] to-[#6A1BFF] rounded-full transition-all duration-300 ${
                    isActive ? 'w-full' : 'w-0 group-hover:w-full'
                  }`}
                />
              </Link>
            );
          })}
          <Link
            href="/design-system"
            target="_blank"
            className="text-xs font-bold text-primary hover:text-primaryDeep transition-colors px-2.5 py-1 rounded-full bg-primary/10 border border-primary/20 flex items-center gap-1"
          >
            <Sparkles className="w-3 h-3" />
            <span>Tokens</span>
          </Link>
        </nav>

        {/* Right CTA Actions */}
        <div className="hidden sm:flex items-center gap-3 shrink-0">
          {/* Language Switcher */}
          <button
            type="button"
            onClick={onToggle}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-searchFill hover:bg-divider text-xs font-bold text-textSecondary hover:text-textPrimary border border-divider transition-all select-none active:scale-95"
            aria-label="Switch Language"
          >
            <Globe className="w-3.5 h-3.5 text-primary" />
            <span>{t.language}</span>
          </button>

          {/* Login Button */}
          <Link href="/login">
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<LogIn className="w-3.5 h-3.5" />}
            >
              {t.login}
            </Button>
          </Link>

          {/* Download App Button */}
          <Link href="/download">
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Download className="w-3.5 h-3.5" />}
            >
              {t.download}
            </Button>
          </Link>
        </div>

        {/* Mobile Header Actions (Prompt 04: Kigio Live logo, Download button, Mobile menu icon) */}
        <div className="flex sm:hidden items-center gap-2">
          <Link href="/download">
            <Button
              variant="primary"
              size="xs"
              className="text-xs px-3 h-8 font-bold shadow-glow-purple"
            >
              {t.download}
            </Button>
          </Link>
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 rounded-xl bg-popo-dark-850 text-white border border-white/10 hover:border-white/20 active:scale-95 transition-all"
            aria-label="Toggle mobile menu"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5 text-popo-pink" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {isMobileMenuOpen && (
        <div className="sm:hidden bg-[#0B0E17]/98 backdrop-blur-2xl border-b border-white/10 px-5 py-6 flex flex-col gap-4 animate-in slide-in-from-top-2 duration-200">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <span className="text-xs font-bold uppercase tracking-wider text-popo-text-secondary">
              Navigation Menu
            </span>
            <button
              type="button"
              onClick={onToggle}
              className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-popo-dark-850 border border-white/10 text-xs font-bold text-popo-cyan hover:text-white"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{t.language}</span>
            </button>
          </div>

          <nav className="flex flex-col gap-1">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`text-base font-semibold py-2 px-3 rounded-xl transition-colors ${
                    isActive
                      ? 'bg-popo-pink/15 text-popo-pink font-bold border border-popo-pink/30'
                      : 'text-popo-text-secondary hover:text-white hover:bg-white/5'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <Link
              href="/design-system"
              onClick={() => setIsMobileMenuOpen(false)}
              className="text-sm font-semibold text-popo-cyan py-2 px-3 rounded-xl hover:bg-white/5 flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>Design System Preview</span>
            </Link>
          </nav>

          <div className="flex flex-col gap-2.5 pt-3 border-t border-white/10">
            <Link href="/login" onClick={() => setIsMobileMenuOpen(false)}>
              <Button
                variant="secondary"
                size="md"
                className="w-full h-11"
                leftIcon={<LogIn className="w-4 h-4" />}
              >
                {t.login}
              </Button>
            </Link>
            <Link href="/download" onClick={() => setIsMobileMenuOpen(false)}>
              <Button
                variant="primary"
                size="md"
                className="w-full h-11 shadow-glow-purple"
                leftIcon={<Download className="w-4 h-4" />}
              >
                {t.download}
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
