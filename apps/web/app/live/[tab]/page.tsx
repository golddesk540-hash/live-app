import React, { Suspense } from 'react';
import { DiscoveryShell, DiscoveryTab } from '@/components/discovery/DiscoveryShell';
import { Loader2 } from 'lucide-react';
import { notFound } from 'next/navigation';

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return [
    { tab: 'explore' },
    { tab: 'following' },
    { tab: 'new' },
  ];
}

export function generateMetadata({ params }: { params: { tab: string } }) {
  const titles: Record<string, string> = {
    explore: 'Explore Live Streams | Kigio Live',
    following: 'Followed Streamers | Kigio Live',
    new: 'New Broadcasters | Kigio Live',
  };
  return {
    title: titles[params.tab] || 'Kigio Live Discovery',
  };
}

export default function LiveTabRoute({ params }: { params: { tab: string } }) {
  const validTabs: DiscoveryTab[] = ['explore', 'following', 'new'];
  if (!validTabs.includes(params.tab as DiscoveryTab)) {
    notFound();
  }

  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center text-gray-900">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      }
    >
      <DiscoveryShell initialTab={params.tab as DiscoveryTab} />
    </Suspense>
  );
}
