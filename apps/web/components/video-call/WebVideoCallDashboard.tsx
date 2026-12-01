'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Clock,
  Coins,
  Phone,
  PhoneIncoming,
  PhoneOutgoing,
  PhoneMissed,
  Shield,
  Smartphone,
  Sparkles,
  Video,
  CheckCircle2,
  RefreshCw,
  ExternalLink,
} from 'lucide-react';

interface RateCard {
  id: string;
  name: string;
  coinsPerMinute: number;
  hostPointsPerMinute: number;
  minimumDurationSeconds: number;
  billingIntervalSeconds: number;
  isActive: boolean;
}

interface CallHistoryItem {
  id: string;
  direction: 'incoming' | 'outgoing';
  peer: {
    id: string;
    nickname: string;
    avatarUrl?: string;
    isHost?: boolean;
  };
  status: string;
  durationSeconds: number;
  billableMinutes: number;
  coinsSpent: number;
  pointsEarned: number;
  startedAt: string;
  endedAt?: string;
}

interface WebVideoCallDashboardProps {
  initialRates?: RateCard[];
  initialHistory?: CallHistoryItem[];
  isFeatureEnabled?: boolean;
}

export function WebVideoCallDashboard({
  initialRates = [],
  initialHistory = [],
  isFeatureEnabled = true,
}: WebVideoCallDashboardProps) {
  const [rates, setRates] = useState<RateCard[]>(initialRates);
  const [history, setHistory] = useState<CallHistoryItem[]>(initialHistory);
  const [loading, setLoading] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'all' | 'completed' | 'missed'>('all');
  const [showRedirectModal, setShowRedirectModal] = useState<boolean>(false);

  useEffect(() => {
    if (!isFeatureEnabled) return;
    loadData();
  }, [isFeatureEnabled]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [rateRes, histRes] = await Promise.all([
        fetch('/api/video-call/rates').catch(() => null),
        fetch('/api/video-call/history?limit=20').catch(() => null),
      ]);

      if (rateRes && rateRes.ok) {
        const rateData = await rateRes.json();
        if (rateData?.data?.rates) {
          setRates(rateData.data.rates);
        }
      }

      if (histRes && histRes.ok) {
        const histData = await histRes.json();
        if (histData?.data?.sessions) {
          setHistory(histData.data.sessions);
        }
      }
    } catch {
      // Graceful fallback to initial values
    } finally {
      setLoading(false);
    }
  };

  const filteredHistory = history.filter((item) => {
    if (activeTab === 'completed') return item.status === 'completed';
    if (activeTab === 'missed') {
      return (
        item.status === 'rejected' ||
        item.status === 'timed_out' ||
        item.status === 'missed' ||
        item.status === 'cancelled'
      );
    }
    return true;
  });

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const formatDate = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return isoString;
    }
  };

  return (
    <div
      data-testid="web-video-call-dashboard"
      className="min-h-screen bg-[#0D031B] text-white flex flex-col pb-24 lg:pb-12"
    >
      {/* Top Header */}
      <header className="sticky top-0 z-40 border-b border-purple-400/20 bg-[#120624]/95 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/live"
              aria-label="Back to Kigio Live Home"
              className="p-2 rounded-full bg-[#1C0D38] hover:bg-[#28154D] border border-white/10 text-purple-100 transition-colors shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>

            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#9B4DFF] to-[#9333EA] flex items-center justify-center shadow-lg shadow-[#7B2BFF]/20">
                <Video className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-black text-sm tracking-tight text-white">Kigio Live</span>
                  <span className="px-2 py-0.5 rounded-full bg-[#00E676]/20 border border-[#00E676]/40 text-[10px] font-extrabold text-[#00E676] uppercase tracking-wider">
                    1-to-1 Video Calls · Active
                  </span>
                </div>
                <p className="text-[10px] text-purple-200/60 hidden sm:block">
                  Full Parity Phase F2 — High-Definition Agora Real-Time Calls
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={loadData}
              disabled={loading}
              className="p-2 rounded-full bg-[#1C0D38] hover:bg-[#28154D] border border-purple-400/25 text-purple-200 transition-colors"
              title="Refresh"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>

            <button
              onClick={() => setShowRedirectModal(true)}
              className="px-4 py-2 rounded-full bg-gradient-to-r from-[#9B4DFF] to-[#E11D48] hover:opacity-95 text-xs font-black text-white shadow-lg shadow-[#7B2BFF]/30 flex items-center gap-1.5 transition-all"
            >
              <Smartphone className="w-4 h-4" />
              <span>Open in Mobile App</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* Banner Section */}
        <section className="rounded-3xl bg-gradient-to-r from-[#1E083B] via-[#2D0D55] to-[#17062D] border border-purple-500/25 p-6 shadow-2xl relative overflow-hidden">
          <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l from-[#9B4DFF]/10 to-transparent pointer-events-none" />
          <div className="max-w-2xl space-y-3 relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/20 border border-primary/40 text-xs font-bold text-[#FF6BA3]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Agora 1-to-1 Media Engine</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Private 1-to-1 Video Calling
            </h1>
            <p className="text-xs sm:text-sm text-purple-200/80 leading-relaxed">
              Connect directly with hosts and friends in ultra-low latency, crystal-clear 1-to-1 video calls.
              Wallet-integrated minute billing with automated host revenue shares.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <div className="flex items-center gap-1.5 text-xs text-purple-200/70">
                <Shield className="w-4 h-4 text-[#00E676]" />
                <span>Encrypted Agora Channel</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-purple-200/70">
                <Coins className="w-4 h-4 text-[#FFD700]" />
                <span>10s Precision Heartbeat Billing</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-purple-200/70">
                <CheckCircle2 className="w-4 h-4 text-[#00E5FF]" />
                <span>Full Parity F2 Complete</span>
              </div>
            </div>
          </div>
        </section>

        {/* Two-Column Layout: Rates + History */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Rate Card Column */}
          <div className="lg:col-span-1 space-y-6">
            <div className="rounded-3xl bg-[#16092E]/90 border border-purple-400/20 p-5 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-black text-white flex items-center gap-2">
                  <Coins className="w-5 h-5 text-[#FFD700]" />
                  <span>Call Rate Card</span>
                </h2>
                <span className="text-[10px] font-bold text-[#00E676] bg-[#00E676]/10 px-2 py-0.5 rounded-full border border-[#00E676]/30">
                  Standard Rate
                </span>
              </div>

              {rates.length === 0 ? (
                <div className="p-4 rounded-2xl bg-[#200D42] border border-white/5 space-y-3">
                  <div className="flex items-baseline justify-between">
                    <span className="text-2xl font-black text-[#FFD700]">100</span>
                    <span className="text-xs text-purple-200/60">Coins / Minute</span>
                  </div>
                  <p className="text-xs text-purple-200/80">
                    Host receives 70 points per billable minute. Billed in 60-second increments with 10s server heartbeat confirmation.
                  </p>
                </div>
              ) : (
                rates.map((rate) => (
                  <div
                    key={rate.id}
                    className="p-4 rounded-2xl bg-[#200D42] border border-purple-400/20 space-y-3"
                  >
                    <div className="flex items-baseline justify-between">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-3xl font-black text-[#FFD700]">
                          {rate.coinsPerMinute}
                        </span>
                        <span className="text-xs font-semibold text-purple-200/70">Coins / min</span>
                      </div>
                      <span className="text-xs font-bold text-[#00E676]">
                        +{rate.hostPointsPerMinute} pts host share
                      </span>
                    </div>

                    <div className="space-y-1.5 pt-2 border-t border-white/10 text-xs text-purple-200/70">
                      <div className="flex justify-between">
                        <span>Billing Increment:</span>
                        <span className="text-white font-medium">
                          {rate.billingIntervalSeconds}s
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Minimum Duration:</span>
                        <span className="text-white font-medium">
                          {rate.minimumDurationSeconds}s
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Heartbeat Interval:</span>
                        <span className="text-white font-medium">10s Active</span>
                      </div>
                    </div>
                  </div>
                ))
              )}

              {/* Native App Tip Card */}
              <div className="p-4 rounded-2xl bg-gradient-to-br from-[#260C45] to-[#18062F] border border-primary/30 space-y-2">
                <div className="flex items-center gap-2 text-sm font-bold text-white">
                  <Smartphone className="w-4 h-4 text-primary" />
                  <span>Native Hardware Calling</span>
                </div>
                <p className="text-xs text-purple-200/70 leading-relaxed">
                  For dual-camera flipping, background ringing, and hardware video acceleration, launch calls directly on the Kigio Live mobile app.
                </p>
                <button
                  onClick={() => setShowRedirectModal(true)}
                  className="w-full mt-2 py-2 rounded-xl bg-primary/20 hover:bg-primary/30 border border-primary/40 text-xs font-bold text-[#FF6BA3] flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span>Launch Mobile Call</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Call History Column */}
          <div className="lg:col-span-2 space-y-6">
            <div className="rounded-3xl bg-[#16092E]/90 border border-purple-400/20 p-5 shadow-xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-purple-300" />
                  <h2 className="text-lg font-black text-white">Call History</h2>
                  <span className="px-2 py-0.5 rounded-full bg-purple-500/20 text-xs font-bold text-purple-200">
                    {filteredHistory.length}
                  </span>
                </div>

                {/* Filter Tabs */}
                <div className="flex items-center gap-1 bg-[#100424] p-1 rounded-xl border border-white/5">
                  {(['all', 'completed', 'missed'] as const).map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                        activeTab === tab
                          ? 'bg-primary text-white'
                          : 'text-purple-200/60 hover:text-white'
                      }`}
                    >
                      {tab.charAt(0).toUpperCase() + tab.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              {/* History List */}
              {loading && filteredHistory.length === 0 ? (
                <div className="py-12 flex flex-col items-center justify-center text-purple-300 gap-3">
                  <RefreshCw className="w-6 h-6 animate-spin text-primary" />
                  <span className="text-xs">Loading call history...</span>
                </div>
              ) : filteredHistory.length === 0 ? (
                <div className="py-16 rounded-2xl bg-[#1B0A38]/50 border border-dashed border-purple-400/20 flex flex-col items-center justify-center text-center p-6 space-y-3">
                  <div className="w-12 h-12 rounded-full bg-purple-500/10 flex items-center justify-center">
                    <Phone className="w-6 h-6 text-purple-400/60" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-white">No Call History Yet</h3>
                    <p className="text-xs text-purple-200/60 max-w-sm">
                      When you make or receive 1-to-1 video calls, session durations and coin billing records appear here.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {filteredHistory.map((call) => {
                    const isOutgoing = call.direction === 'outgoing';
                    const isCompleted = call.status === 'completed';

                    return (
                      <div
                        key={call.id}
                        className="p-3.5 sm:p-4 rounded-2xl bg-[#1E0B3D] hover:bg-[#250F4C] border border-purple-400/15 transition-colors flex items-center justify-between gap-3"
                      >
                        {/* Direction & Peer Info */}
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                              isOutgoing
                                ? 'bg-primary/20 text-[#FF6BA3]'
                                : isCompleted
                                ? 'bg-[#00E676]/20 text-[#00E676]'
                                : 'bg-amber-500/20 text-amber-400'
                            }`}
                          >
                            {isOutgoing ? (
                              <PhoneOutgoing className="w-4 h-4" />
                            ) : isCompleted ? (
                              <PhoneIncoming className="w-4 h-4" />
                            ) : (
                              <PhoneMissed className="w-4 h-4" />
                            )}
                          </div>

                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-sm text-white truncate">
                                {call.peer?.nickname || 'Kigio User'}
                              </span>
                              <span
                                className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded ${
                                  isCompleted
                                    ? 'bg-[#00E676]/15 text-[#00E676]'
                                    : 'bg-rose-500/15 text-rose-300'
                                }`}
                              >
                                {call.status.toUpperCase()}
                              </span>
                            </div>

                            <div className="flex items-center gap-3 text-xs text-purple-200/60 mt-0.5">
                              <span>{formatDate(call.startedAt)}</span>
                              {isCompleted && (
                                <>
                                  <span>•</span>
                                  <span>{formatDuration(call.durationSeconds)}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Charges / Points */}
                        <div className="text-right shrink-0">
                          {isCompleted ? (
                            <div>
                              {call.coinsSpent > 0 ? (
                                <div className="text-sm font-black text-rose-400">
                                  -{call.coinsSpent} coins
                                </div>
                              ) : call.pointsEarned > 0 ? (
                                <div className="text-sm font-black text-[#00E676]">
                                  +{call.pointsEarned} pts
                                </div>
                              ) : (
                                <div className="text-xs text-purple-200/60">0 coins</div>
                              )}
                              <div className="text-[10px] text-purple-200/50">
                                {call.billableMinutes} min billable
                              </div>
                            </div>
                          ) : (
                            <div className="text-xs text-purple-200/50">Uncharged</div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Redirect / Deep-Link Modal */}
      {showRedirectModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full sm:max-w-md max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#17072E] border border-purple-500/30 p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-primary/20 border border-primary/40 flex items-center justify-center">
                  <Smartphone className="w-5 h-5 text-primary" />
                </div>
                <h3 className="text-lg font-black text-white">Kigio Live Mobile App</h3>
              </div>
              <button
                onClick={() => setShowRedirectModal(false)}
                className="text-purple-300 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-purple-200/80 leading-relaxed">
              1-to-1 video calls use Agora hardware acceleration, low-latency audio capture, and push notification ringing on the native Flutter mobile app.
            </p>

            <div className="p-4 rounded-2xl bg-[#200D42] border border-white/5 space-y-2 text-xs">
              <div className="flex items-center gap-2 text-white font-bold">
                <CheckCircle2 className="w-4 h-4 text-[#00E676]" />
                <span>Deep Link Protocol Ready</span>
              </div>
              <p className="text-purple-200/60">
                Clicking below opens the Kigio Live app on Android or iOS.
              </p>
            </div>

            <div className="flex flex-col gap-2.5">
              <a
                href="popolive://video-call"
                onClick={() => setShowRedirectModal(false)}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#9B4DFF] to-[#E11D48] hover:opacity-95 text-center text-sm font-black text-white shadow-lg shadow-[#7B2BFF]/30 transition-all"
              >
                Launch Kigio Live Mobile
              </a>
              <button
                onClick={() => setShowRedirectModal(false)}
                className="w-full py-2.5 rounded-2xl bg-[#220F44] hover:bg-[#2C1355] text-center text-xs font-bold text-purple-200 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
