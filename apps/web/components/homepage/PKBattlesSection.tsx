'use client';

import React from 'react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { content } from './content';
import { Swords, Timer, Flame, Gift, Trophy, Sparkles } from 'lucide-react';

export interface PKBattlesSectionProps {
  lang: 'en' | 'ur';
}

export const PKBattlesSection: React.FC<PKBattlesSectionProps> = ({ lang }) => {
  const t = content[lang].pk;
  const isUr = lang === 'ur';

  return (
    <section id="pk" className="py-20 relative bg-bgPage border-t border-divider overflow-hidden">
      {/* Dynamic ambient battle glows */}
      <div className="absolute top-1/2 left-10 w-96 h-96 bg-primary/10 blur-[130px] rounded-full pointer-events-none" />
      <div className="absolute top-1/2 right-10 w-96 h-96 bg-popo-cyan/10 blur-[130px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto mb-14 flex flex-col items-center gap-3">
          <span className="text-xs font-bold uppercase tracking-widest text-primary flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-primary/10 border border-primary/20">
            <Swords className="w-3.5 h-3.5" />
            {t.tag}
          </span>
          <h2 className="text-2xl sm:text-4xl font-black text-textPrimary tracking-tight">
            {t.title}
          </h2>
          <p className="text-sm sm:text-base text-textSecondary leading-relaxed">
            {t.subtitle}
          </p>
        </div>

        {/* 1v1 Battle Arena Visualizer */}
        <div className="max-w-4xl mx-auto rounded-3xl bg-surface border border-divider shadow-card-light overflow-hidden p-6 sm:p-8 relative">
          {/* Top Timer Bar */}
          <div className="flex items-center justify-between border-b border-divider pb-4 mb-6">
            <div className="flex items-center gap-2 text-liveBadge font-extrabold text-xs uppercase tracking-wider">
              <Flame className="w-4 h-4 fill-liveBadge" />
              <span>{isUr ? 'سرخ ٹیم' : 'RED CORNER'}</span>
            </div>

            <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-searchFill border border-divider text-textPrimary font-mono text-xs sm:text-sm font-bold">
              <Timer className="w-4 h-4 text-primary animate-pulse" />
              <span>PK BATTLE — 02:15</span>
            </div>

            <div className="flex items-center gap-2 text-[#00A3C4] font-extrabold text-xs uppercase tracking-wider">
              <span>{isUr ? 'نیلی ٹیم' : 'BLUE CORNER'}</span>
              <Flame className="w-4 h-4 fill-popo-cyan text-popo-cyan" />
            </div>
          </div>

          {/* Dynamic Tug-of-War Score Bar */}
          <div className="mb-8">
            <div className="flex justify-between text-xs font-extrabold text-textPrimary mb-2">
              <span className="text-liveBadge flex items-center gap-1">
                🔥 68,400 PTS
              </span>
              <span className="text-xs text-textSecondary uppercase">Tug of War</span>
              <span className="text-[#00A3C4] flex items-center gap-1">
                54,200 PTS ⚡️
              </span>
            </div>
            <div className="w-full h-4 rounded-full bg-searchFill overflow-hidden flex border border-divider p-[1px]">
              <div
                className="h-full bg-gradient-to-r from-liveBadge via-primary to-primaryDeep transition-all duration-500 rounded-l-full"
                style={{ width: '56%' }}
              />
              <div
                className="h-full bg-gradient-to-r from-primary to-popo-cyan transition-all duration-500 rounded-r-full"
                style={{ width: '44%' }}
              />
            </div>
          </div>

          {/* Streamers Head-to-Head Visuals */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 relative">
            {/* Center VS Crest */}
            <div className="hidden sm:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-14 h-14 rounded-full bg-gradient-to-tr from-liveBadge via-primary to-popo-cyan p-[2px] shadow-2xl items-center justify-center">
              <div className="w-full h-full bg-surface rounded-full flex items-center justify-center font-black text-sm text-textPrimary italic">
                VS
              </div>
            </div>

            {/* Host 1 (Red Side) */}
            <div className="relative rounded-2xl overflow-hidden aspect-[4/3] bg-stageBlack border-2 border-liveBadge/50 p-4 flex flex-col justify-between group">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80"
                alt="Host 1"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent pointer-events-none" />

              <div className="relative z-10 flex items-center justify-between">
                <Badge variant="live">LEAD +14.2k</Badge>
                <div className="w-8 h-8 rounded-full bg-popo-gold flex items-center justify-center text-xs">
                  👑
                </div>
              </div>

              <div className="relative z-10 text-left">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="text-base font-bold text-white">Noor Fatima 🇵🇰</h4>
                  <Badge variant="level" level={45} size="xs" />
                </div>
                <span className="text-xs text-red-200 font-extrabold flex items-center gap-1">
                  <Gift className="w-3.5 h-3.5" /> 1,240 Gifts Received
                </span>
              </div>
            </div>

            {/* Host 2 (Blue Side) */}
            <div className="relative rounded-2xl overflow-hidden aspect-[4/3] bg-stageBlack border-2 border-popo-cyan/60 p-4 flex flex-col justify-between group">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=500&auto=format&fit=crop&q=80"
                alt="Host 2"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent pointer-events-none" />

              <div className="relative z-10 flex items-center justify-between">
                <Badge variant="category">CHALLENGER</Badge>
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-xs">
                  ⚔️
                </div>
              </div>

              <div className="relative z-10 text-left">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="text-base font-bold text-white">Ayesha Khan 🇦🇪</h4>
                  <Badge variant="level" level={38} size="xs" />
                </div>
                <span className="text-xs text-popo-cyan font-extrabold flex items-center gap-1">
                  <Gift className="w-3.5 h-3.5" /> 980 Gifts Received
                </span>
              </div>
            </div>
          </div>

          {/* Action Callout */}
          <div className="mt-8 pt-6 border-t border-divider flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className={`flex items-center gap-3 ${isUr ? 'text-right' : 'text-left'}`}>
              <div className="w-10 h-10 rounded-2xl bg-popo-gold/15 border border-popo-gold/30 flex items-center justify-center text-popo-gold shrink-0">
                <Trophy className="w-5 h-5" />
              </div>
              <p className="text-xs sm:text-sm text-textSecondary leading-snug">
                {t.winnerBonus}
              </p>
            </div>

            <Button
              variant="primary"
              size="md"
              onClick={() => {
                const el = document.getElementById('download');
                el?.scrollIntoView({ behavior: 'smooth' });
              }}
              leftIcon={<Gift className="w-4 h-4" />}
              className="w-full sm:w-auto shrink-0 shadow-glow-purple"
            >
              {t.sendGiftBoost}
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};
