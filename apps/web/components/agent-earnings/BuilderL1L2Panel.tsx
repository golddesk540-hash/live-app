'use client';

import React, { useEffect, useState } from 'react';
import { Layers, ShieldCheck, ArrowUpRight, Clock, CheckCircle2, RefreshCw } from 'lucide-react';

interface EarningsBreakdown {
  normalBuilderEarningsPoints: number;
  l1AgentCommissionPoints: number;
  l2AgentCommissionPoints: number;
  totalCommissionPoints: number;
  totalEligibleEarningsPoints: number;
  pendingEarningsPoints: number;
  settledEarningsPoints: number;
  withdrawnPoints: number;
  l2Enabled: boolean;
}

export default function BuilderL1L2Panel() {
  const [breakdown, setBreakdown] = useState<EarningsBreakdown | null>(null);
  const [commissions, setCommissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [bRes, cRes] = await Promise.all([
        fetch('/api/builder/earnings'),
        fetch('/api/agent/commissions?limit=20'),
      ]);

      if (bRes.ok) {
        const bData = await bRes.json();
        if (bData.success) setBreakdown(bData.earnings);
      } else {
        const errData = await bRes.json().catch(() => ({}));
        setError(errData.error || 'Unable to load Builder Center earnings.');
      }

      if (cRes.ok) {
        const cData = await cRes.json();
        if (cData.success) setCommissions(cData.commissions || []);
      }
    } catch (e: any) {
      setError(e.message || 'Network error loading Builder Center data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="p-6 rounded-2xl bg-[#161422] border border-white/10 text-white/60 text-sm">
        Loading Builder Center L1/L2 ledger...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm flex items-center justify-between">
        <span>{error}</span>
        <button onClick={loadData} className="px-3 py-1 rounded bg-white/10 text-xs">Retry</button>
      </div>
    );
  }

  if (!breakdown) return null;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-cyan-400" />
          <h3 className="text-base font-bold text-white">Builder Center — L1 &amp; L2 Commission Breakdown</h3>
        </div>
        <button
          onClick={loadData}
          className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-white/70"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh
        </button>
      </div>

      {/* 6 Separate Earnings Lines */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <div className="p-4 rounded-xl bg-[#161422] border border-white/10">
          <div className="text-xs text-white/50">Normal Builder Earnings</div>
          <div className="text-lg font-bold text-white mt-1">{breakdown.normalBuilderEarningsPoints.toLocaleString()} pts</div>
        </div>
        <div className="p-4 rounded-xl bg-[#161422] border border-cyan-500/30">
          <div className="text-xs text-cyan-300">L1 Agent Commission</div>
          <div className="text-lg font-bold text-cyan-400 mt-1">{breakdown.l1AgentCommissionPoints.toLocaleString()} pts</div>
        </div>
        {breakdown.l2Enabled && (
          <div className="p-4 rounded-xl bg-[#161422] border border-primary/30">
            <div className="text-xs text-purple-300">L2 Sub-Agent Commission</div>
            <div className="text-lg font-bold text-[#9B4DFF] mt-1">{breakdown.l2AgentCommissionPoints.toLocaleString()} pts</div>
          </div>
        )}
        <div className="p-4 rounded-xl bg-[#161422] border border-amber-500/30">
          <div className="text-xs text-amber-300 flex items-center gap-1">
            <Clock className="w-3 h-3" /> Pending Earnings
          </div>
          <div className="text-lg font-bold text-amber-400 mt-1">{breakdown.pendingEarningsPoints.toLocaleString()} pts</div>
        </div>
        <div className="p-4 rounded-xl bg-[#161422] border border-emerald-500/30">
          <div className="text-xs text-emerald-300 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> Settled (Withdrawable)
          </div>
          <div className="text-lg font-bold text-emerald-400 mt-1">{breakdown.settledEarningsPoints.toLocaleString()} pts</div>
        </div>
        <div className="p-4 rounded-xl bg-[#161422] border border-white/20">
          <div className="text-xs text-white/70">Total Eligible Earnings</div>
          <div className="text-lg font-bold text-white mt-1">{breakdown.totalEligibleEarningsPoints.toLocaleString()} pts</div>
        </div>
      </div>

      {/* Commission Ledger Records */}
      <div className="rounded-xl bg-[#161422] border border-white/10 overflow-hidden">
        <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between">
          <span className="text-sm font-semibold text-white">Commission Ledger (`agent_commission`)</span>
          <span className="text-xs text-white/50 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> B11 KYC Payout Protected
          </span>
        </div>
        {commissions.length === 0 ? (
          <div className="p-6 text-center text-xs text-white/40">No commission records found yet.</div>
        ) : (
          <div className="divide-y divide-white/5">
            {commissions.map((c) => (
              <div key={c.transactionId} className="px-4 py-3 flex items-center justify-between text-xs">
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded font-bold ${
                        c.commissionLevel === 'L2' ? 'bg-primary/20 text-purple-300' : 'bg-cyan-500/20 text-cyan-300'
                      }`}
                    >
                      {c.commissionLevel}
                    </span>
                    <span className="text-white font-medium">{c.sourceType}</span>
                    <span className="text-white/40">({c.commissionPercent}%)</span>
                  </div>
                  <div className="text-white/40 mt-1">Ref: {c.sourceTransactionId}</div>
                </div>
                <div className="text-right">
                  <div className="text-emerald-400 font-bold flex items-center justify-end gap-1">
                    +{c.commissionAmount.toLocaleString()} pts <ArrowUpRight className="w-3 h-3" />
                  </div>
                  <div className="text-white/40 mt-0.5 uppercase">{c.settlementStatus}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
