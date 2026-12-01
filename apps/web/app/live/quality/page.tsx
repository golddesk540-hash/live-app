import React, { Suspense } from 'react';
import QualityCostGuardScreen from '@/components/live/QualityCostGuardScreen';

export const metadata = {
  title: 'Quality & Cost Guard | Kigio Live',
  description: 'Kigio Live stream resolution, adaptive bitrate, and data cost guard controls (Module 4.9)',
};

export default function QualityPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#070817] flex items-center justify-center text-white">
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            <p className="text-sm text-white/60">Loading quality settings...</p>
          </div>
        </div>
      }
    >
      <QualityCostGuardScreen />
    </Suspense>
  );
}
