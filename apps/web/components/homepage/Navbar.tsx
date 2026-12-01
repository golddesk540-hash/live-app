'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Globe, Download, LogIn, Menu, X, Sparkles } from 'lucide-react';
import { content } from './content';
import { useLanguage } from '@/lib/languageContext';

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
    <header className="sticky top-0 z-50 w-full bg-popo-dark-950/90 backdrop-blur-xl border-b border-white/10 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-3 shrink-0 group">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-popo-pink via-purple-600 to-popo-cyan p-[2px] shadow-glow-purple transition-transform duration-300 group-hover:scale-105">
            <div className="w-full h-full bg-popo-dark-950 rounded-[14px] flex items-center justify-center font-black text-xl text-transparent bg-clip-text bg-gradient-to-r from-popo-pink to-amber-400">
              P
            </div>
          </div>
          <div className="flex flex-col">
            <span className="font-black text-xl tracking-tight text-white flex items-center gap-1">
              POPO <span className="text-popo-pink">LIVE</span>
            </span>
            <span className="text-[10px] font-bold text-popo-text-muted uppercase tracking-widest hidden sm:block">
              {isUr ? 'لائیو اسٹریمنگ پلیٹ فارم' : 'Live Social Hub'}
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-7">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.label}
                href={link.href}
                className={`text-sm font-semibold transition-colors relative py-1 group ${
                  isActive ? 'text-white' : 'text-popo-text-secondary hover:text-white'
                }`}
              >
                <span>{link.label}</span>
                <span
                  className={`absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-popo-pink to-popo-cyan rounded-full transition-all duration-300 ${
                    isActive ? 'w-full shadow-glow-purple' : 'w-0 group-hover:w-full'
                  }`}
                />
              </Link>
            );
          })}
          <Link
            href="/design-system"
            target="_blank"
            className="text-xs font-bold text-popo-cyan hover:text-white transition-colors px-2.5 py-1 rounded-full bg-popo-cyan/10 border border-popo-cyan/25 flex items-center gap-1"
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
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-popo-dark-850 hover:bg-popo-dark-800 text-xs font-bold text-popo-text-secondary hover:text-white border border-white/10 transition-all select-none active:scale-95"
            aria-label="Switch Language"
          >
            <Globe className="w-3.5 h-3.5 text-popo-cyan" />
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
