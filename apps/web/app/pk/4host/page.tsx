import React from 'react';
import PKFourHostArena from '@/components/pk/PKFourHostArena';
import { isPk4HostFeatureEnabled } from '@/lib/featureFlags';

export const dynamic = 'force-dynamic';

export default function FourHostPkPage({
  searchParams,
}: {
  searchParams?: { battleId?: string };
}) {
  if (!isPk4HostFeatureEnabled()) {
    return (
      <div className="min-h-screen bg-[#0D0B14] text-white flex items-center justify-center p-6">
        <div className="max-w-md w-full p-6 rounded-2xl bg-[#161422] border border-white/10 text-center space-y-2">
          <h1 className="text-lg font-bold">4-Host PK Unavailable</h1>
          <p className="text-sm text-white/60">
            4-Host PK is currently disabled by feature configuration (`USE_PK_4HOST = OFF`).
          </p>
        </div>
      </div>
    );
  }

  return <PKFourHostArena initialBattleId={searchParams?.battleId} />;
}
