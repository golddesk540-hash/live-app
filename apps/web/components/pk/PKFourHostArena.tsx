'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Crown, Flame, Gift, Users, CheckCircle2, Clock, Sparkles, RefreshCw } from 'lucide-react';

interface Participant {
  id: string;
  slotNumber: 1 | 2 | 3 | 4;
  hostId: string;
  roomNumber: string;
  hostNickname: string;
  hostAvatar: string | null;
  status: string;
  score: number;
  isWinner: boolean;
  rank: number | null;
}

interface BattleState {
  id: string;
  battleType: '4_host';
  status: string;
  remainingSeconds: number;
  leadingHostId: string | null;
  winnerHostId: string | null;
  winnerBoostId: string | null;
  participants: Participant[];
}

export default function PKFourHostArena({ initialBattleId }: { initialBattleId?: string }) {
  const [battle, setBattle] = useState<BattleState | null>(null);
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<1 | 2 | 3 | 4>(1);
  const [inviteHostId, setInviteHostId] = useState('');
  const [inviteSlot, setInviteSlot] = useState<2 | 3 | 4>(2);

  const loadBattle = useCallback(async (id: string) => {
    try {
      const res = await fetch(`/api/pk/4host/${id}`);
      const data = await res.json();
      if (res.ok && data.success) {
        setBattle(data.battle);
        setError(null);
        if (data.battle.status === 'completed') {
          const rRes = await fetch(`/api/pk/4host/${id}/result`);
          const rData = await rRes.json();
          if (rRes.ok && rData.success) setResult(rData.result);
        }
      } else {
        setError(data.error || 'Failed to load 4-Host PK battle');
      }
    } catch (e: any) {
      setError(e.message || 'Network error');
    }
  }, []);

  useEffect(() => {
    if (initialBattleId) {
      loadBattle(initialBattleId);
    }
  }, [initialBattleId, loadBattle]);

  const handleCreateBattle = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/pk/4host/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ durationSeconds: 300 }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setBattle(data.battle);
      } else {
        setError(data.error || 'Unable to create 4-host battle');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleInvite = async () => {
    if (!battle || !inviteHostId.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/pk/4host/${battle.id}/invite`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetHostId: inviteHostId.trim(), slotNumber: inviteSlot }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setInviteHostId('');
        await loadBattle(battle.id);
      } else {
        setError(data.error || 'Invite failed');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleStart = async () => {
    if (!battle) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/pk/4host/${battle.id}/start`, { method: 'POST' });
      const data = await res.json();
      if (res.ok && data.success) {
        setBattle(data.battle);
      } else {
        setError(data.error || 'Failed to start battle');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSendGift = async (giftId = 'rose') => {
    if (!battle) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/pk/4host/${battle.id}/score`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slotNumber: selectedSlot,
          giftId,
          quantity: 1,
          idempotencyKey: `pk4h_web_${battle.id}_${selectedSlot}_${Date.now()}`,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        await loadBattle(battle.id);
      } else {
        setError(data.error || 'Gift score failed');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async () => {
    if (!battle) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/pk/4host/${battle.id}/complete`, { method: 'POST' });
      const data = await res.json();
      if (res.ok && data.success) {
        setResult(data.result);
        await loadBattle(battle.id);
      } else {
        setError(data.error || 'Failed to complete battle');
      }
    } finally {
      setLoading(false);
    }
  };

  const readyCount = battle?.participants.filter((p) => p.status === 'ready').length || 0;
  const totalScore = battle?.participants.reduce((s, p) => s + p.score, 0) || 0;

  return (
    <div className="min-h-screen bg-[#0D0B14] text-white p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#FF1768] to-[#00E5FF] flex items-center justify-center">
              <Users className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold">4-Host PK Arena</h1>
              <p className="text-xs text-white/60">Four Independent Score Lanes &amp; Winner Boost</p>
            </div>
          </div>
          {battle && (
            <button
              onClick={() => loadBattle(battle.id)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Sync
            </button>
          )}
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 text-sm">
            {error}
          </div>
        )}

        {!battle ? (
          <div className="p-8 rounded-2xl bg-[#161422] border border-white/10 text-center space-y-4">
            <Flame className="w-10 h-10 text-[#FF1768] mx-auto" />
            <h2 className="text-lg font-bold">Launch a 4-Host PK Battle</h2>
            <p className="text-sm text-white/60 max-w-md mx-auto">
              Create a 4-host arena, invite three eligible broadcasters to slots 2–4, and compete across four live score lanes.
            </p>
            <button
              onClick={handleCreateBattle}
              disabled={loading}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#FF1768] to-[#D91656] font-bold text-sm"
            >
              {loading ? 'Creating...' : 'Create 4-Host PK Room'}
            </button>
          </div>
        ) : result ? (
          <div className="space-y-4">
            <div className="p-6 rounded-2xl bg-gradient-to-br from-[#2B142E] to-[#161422] border border-amber-400/40 text-center space-y-2">
              <Crown className="w-10 h-10 text-amber-400 mx-auto" />
              <h2 className="text-2xl font-bold">
                {result.resultType === 'draw' ? 'Battle Ended in a Tie' : `${result.winnerNickname} Wins!`}
              </h2>
              {result.winnerBoost && (
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 text-xs font-semibold">
                  <Sparkles className="w-3.5 h-3.5" />
                  {result.winnerBoost.title}: {result.winnerBoost.description}
                </div>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {result.rankings?.map((r: any) => (
                <div
                  key={r.slotNumber}
                  className={`p-4 rounded-xl border flex items-center justify-between ${
                    r.isWinner ? 'bg-amber-500/10 border-amber-400/50' : 'bg-[#161422] border-white/10'
                  }`}
                >
                  <div>
                    <div className="text-xs text-white/50">Rank #{r.rank} · Slot {r.slotNumber}</div>
                    <div className="font-bold">{r.nickname}</div>
                  </div>
                  <div className="text-lg font-bold text-amber-400">{r.score} pts</div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Status & Timer */}
            <div className="flex items-center justify-between bg-[#161422] px-4 py-3 rounded-xl border border-white/10 text-sm">
              <span>Status: <strong className="uppercase text-cyan-400">{battle.status}</strong></span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#FF1768]" /> {battle.remainingSeconds}s
              </span>
            </div>

            {/* 4-Lane Score Progress Bar */}
            {battle.status === 'active' && (
              <div className="h-3 rounded-full overflow-hidden flex bg-white/10">
                {[1, 2, 3, 4].map((slot, idx) => {
                  const p = battle.participants.find((x) => x.slotNumber === slot);
                  const pct = totalScore > 0 && p ? Math.max(5, (p.score / totalScore) * 100) : 25;
                  const colors = ['bg-[#FF1768]', 'bg-[#00E5FF]', 'bg-[#FFB800]', 'bg-[#8B5CF6]'];
                  return <div key={slot} style={{ width: `${pct}%` }} className={colors[idx]} />;
                })}
              </div>
            )}

            {/* 4 Participant Slots */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {([1, 2, 3, 4] as const).map((slot) => {
                const p = battle.participants.find((x) => x.slotNumber === slot);
                const isSel = selectedSlot === slot;
                return (
                  <div
                    key={slot}
                    onClick={() => setSelectedSlot(slot)}
                    className={`cursor-pointer p-4 rounded-2xl bg-[#161422] border transition ${
                      isSel ? 'border-[#FF1768] shadow-lg shadow-[#FF1768]/20' : 'border-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs text-white/50 mb-3">
                      <span>Slot {slot}</span>
                      {p?.status === 'ready' && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                    </div>
                    <div className="font-bold truncate">{p ? p.hostNickname : 'Open Slot'}</div>
                    <div className="text-xs text-white/50 mt-1">{p ? p.status.toUpperCase() : 'Waiting invite'}</div>
                    <div className="mt-4 pt-3 border-t border-white/10 text-lg font-bold text-amber-400">
                      {p?.score ?? 0} pts
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Lobby Invite / Start Controls */}
            {battle.status !== 'active' && (
              <div className="p-4 rounded-2xl bg-[#161422] border border-white/10 flex flex-wrap gap-3 items-center">
                <select
                  value={inviteSlot}
                  onChange={(e) => setInviteSlot(Number(e.target.value) as 2 | 3 | 4)}
                  className="bg-black/40 border border-white/15 rounded-lg px-3 py-2 text-sm"
                >
                  <option value={2}>Slot 2</option>
                  <option value={3}>Slot 3</option>
                  <option value={4}>Slot 4</option>
                </select>
                <input
                  value={inviteHostId}
                  onChange={(e) => setInviteHostId(e.target.value)}
                  placeholder="Host ID or Popo ID"
                  className="flex-1 bg-black/40 border border-white/15 rounded-lg px-3 py-2 text-sm"
                />
                <button
                  onClick={handleInvite}
                  disabled={loading}
                  className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-sm font-semibold"
                >
                  Invite Host
                </button>
                <button
                  onClick={handleStart}
                  disabled={loading || readyCount < 4}
                  className="px-5 py-2 rounded-lg bg-[#FF1768] disabled:opacity-40 text-sm font-bold"
                >
                  Start Battle ({readyCount}/4)
                </button>
              </div>
            )}

            {/* Active Scoring Controls */}
            {battle.status === 'active' && (
              <div className="flex gap-3">
                <button
                  onClick={() => handleSendGift('rose')}
                  disabled={loading}
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#FF1768] to-[#D91656] font-bold text-sm flex items-center justify-center gap-2"
                >
                  <Gift className="w-4 h-4" /> Send Rose to Slot {selectedSlot}
                </button>
                <button
                  onClick={handleComplete}
                  disabled={loading}
                  className="px-6 py-3 rounded-xl bg-amber-600 hover:bg-amber-500 font-bold text-sm"
                >
                  Finalize PK
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
