'use client';

import React from 'react';
import { Video, Users, Swords, Gift } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface MainFeaturesSectionProps {
  lang: 'en' | 'ur';
}

export const MainFeaturesSection: React.FC<MainFeaturesSectionProps> = ({ lang }) => {
  const isUr = lang === 'ur';

  const features = [
    {
      id: 'live',
      icon: <Video className="w-8 h-8 text-primary" />,
      title: isUr ? 'لائیو اسٹریمنگ' : 'Live Streaming',
      shortTitle: isUr ? 'لائیو' : 'Live',
      desc: isUr
        ? 'دنیا بھر سے باصلاحیت ہوسٹس کو دیکھیں اور ان سے ریئل ٹائم میں بات کریں۔'
        : 'Watch top broadcast talent worldwide with ultra-low latency streaming.',
      link: '#live',
    },
    {
      id: 'party',
      icon: <Users className="w-8 h-8 text-primary" />,
      title: isUr ? 'پارٹی رومز' : 'Party Rooms',
      shortTitle: isUr ? 'پارٹی' : 'Party',
      desc: isUr
        ? '۹ سیٹوں والے وائس لاؤنجز میں دوستوں کے ساتھ گپ شپ کریں اور محفل سجائیں۔'
        : 'Join 9-seat voice and video lounges to hang out, chat, and play music.',
      link: '#party',
    },
    {
      id: 'pk',
      icon: <Swords className="w-8 h-8 text-primary" />,
      title: isUr ? 'پی کے مقابلے' : 'PK Battles',
      shortTitle: isUr ? 'پی کے' : 'PK',
      desc: isUr
        ? 'دو براڈکاسٹرز کا آمنے سامنے سنسنی خیز مقابلہ۔ اپنے پسندیدہ کو جتوائیں۔'
        : 'Experience intense 1v1 streamer showdowns powered by live fan support.',
      link: '#pk',
    },
    {
      id: 'gifts',
      icon: <Gift className="w-8 h-8 text-primary" />,
      title: isUr ? 'تحائف اور انعامات' : 'Gifts & Rewards',
      shortTitle: isUr ? 'تحائف' : 'Gifts',
      desc: isUr
        ? 'شاندار تھری ڈی اینیمیٹڈ تحائف بھیجیں اور لائیو اسٹریمنگ سے کمائی کریں۔'
        : 'Send luxury animated 3D gifts and earn rewards with a 70% host conversion.',
      link: '#gifts',
    },
  ];

  return (
    <section className="py-6 sm:py-12 bg-bgPage border-y border-divider relative z-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Mobile 4-Item Quick Action Row (03_homepage_mobile.png) */}
        <div className="grid grid-cols-4 gap-2 sm:hidden py-1">
          {features.map((f) => (
            <a
              key={f.id}
              href={f.link}
              className="flex flex-col items-center justify-center p-3 rounded-2xl bg-surface border border-divider hover:border-primary/40 active:scale-95 transition-all text-center shadow-card-light"
            >
              <div className="w-11 h-11 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-1.5 text-primary">
                {React.cloneElement(f.icon as React.ReactElement, { className: 'w-5 h-5 text-primary' })}
              </div>
              <span className="text-[11px] font-bold text-textPrimary truncate w-full">
                {f.shortTitle}
              </span>
            </a>
          ))}
        </div>

        {/* Tablet & Desktop 4-Card Grid (02_homepage_desktop.png) */}
        <div className="hidden sm:grid sm:grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {features.map((f) => (
            <a
              key={f.id}
              href={f.link}
              className={cn(
                'group flex flex-col items-center text-center p-6 rounded-2xl bg-surface hover:bg-surface border border-divider hover:border-primary/40 transition-all duration-300 hover:-translate-y-1 shadow-card-light hover:shadow-card-hover',
                isUr && 'font-urdu'
              )}
            >
              <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-110 group-hover:bg-primary/15">
                {f.icon}
              </div>
              <h3 className="text-base sm:text-lg font-bold text-textPrimary mb-2 group-hover:text-primary transition-colors">
                {f.title}
              </h3>
              <p className="text-xs sm:text-sm text-textSecondary line-clamp-2 leading-relaxed">
                {f.desc}
              </p>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};
