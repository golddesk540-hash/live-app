'use client';

import React, { useState, useEffect } from 'react';
import { Compass, MapPin, Radio, Smartphone, AlertCircle, RefreshCw, CheckCircle2 } from 'lucide-react';

interface NearbyHost {
  host_id: string;
  host_poppo_id: string;
  nickname: string;
  avatar_url: string;
  room_id: string;
  room_number: string;
  room_title: string;
  cover_url: string;
  category: string;
  viewer_count: number;
  city?: string;
  country_code?: string;
  distance_km: number;
  proximity_label: string;
}

export function NearDiscoveryPanel() {
  const [activeTab, setActiveTab] = useState<'app_sheet' | 'web_browser'>('app_sheet');
  const [consentGranted, setConsentGranted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [hosts, setHosts] = useState<NearbyHost[]>([]);
  const [callerLocation, setCallerLocation] = useState<{ city?: string; country_code?: string } | null>(null);

  // Check initial consent from backend
  useEffect(() => {
    fetch('/api/location/consent')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.consent_enabled) {
          setConsentGranted(true);
        }
      })
      .catch(() => {});
  }, []);

  const handleRequestWebLocation = () => {
    if (!navigator.geolocation) {
      setErrorMessage('Geolocation is not supported by your browser.');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          // 1. Enable Consent
          await fetch('/api/location/consent', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ consent_enabled: true }),
          });
          setConsentGranted(true);

          // 2. Report Coarse Foreground Presence
          await fetch('/api/location/presence', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
            }),
          });

          // 3. Fetch Nearby Hosts
          const res = await fetch('/api/discovery/near');
          const data = await res.json();

          if (data.success && data.data) {
            setHosts(data.data.hosts || []);
            setCallerLocation(data.data.caller_location || null);
          } else {
            setErrorMessage(data.message || 'Unable to retrieve nearby hosts.');
          }
        } catch (err: any) {
          setErrorMessage(err.message || 'Error communicating with Near Discovery API.');
        } finally {
          setIsLoading(false);
        }
      },
      (err) => {
        setIsLoading(false);
        if (err.code === err.PERMISSION_DENIED) {
          setErrorMessage('Browser location access was denied. Please allow location in browser settings or use the mobile app.');
        } else {
          setErrorMessage('Location unavailable or timed out.');
        }
      },
      { timeout: 10000, maximumAge: 60000 }
    );
  };

  return (
    <div className="w-full max-w-4xl mx-auto py-6 px-4 animate-in fade-in duration-200">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#18192A] to-[#121320] border border-[#262840] rounded-2xl p-6 mb-6 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-[#FF1A6C]/10 border border-[#FF1A6C]/30 flex items-center justify-center text-[#FF1A6C]">
              <Compass className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-white">Near Broadcasters</h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FF1A6C] text-white">
                  FULL PARITY F1
                </span>
              </div>
              <p className="text-xs text-gray-400 mt-0.5">
                Discover live streams and creators in your geographic proximity
              </p>
            </div>
          </div>

          {/* Mode Switch Tabs */}
          <div className="flex bg-[#0B0C14] p-1 rounded-xl border border-[#262840]">
            <button
              onClick={() => setActiveTab('app_sheet')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                activeTab === 'app_sheet'
                  ? 'bg-[#FF1A6C] text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              Mobile App Experience
            </button>
            <button
              onClick={() => setActiveTab('web_browser')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                activeTab === 'web_browser'
                  ? 'bg-[#FF1A6C] text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Radio className="w-3.5 h-3.5" />
              Web Discovery
            </button>
          </div>
        </div>
      </div>

      {/* Mode 1: Mobile App Sheet (Web-App Split Priority) */}
      {activeTab === 'app_sheet' && (
        <div className="bg-[#121320] border border-[#262840] rounded-2xl p-8 text-center max-w-lg mx-auto">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#FF1A6C] to-[#FF5E8E] flex items-center justify-center text-white mx-auto mb-4 shadow-lg shadow-[#FF1A6C]/20">
            <Smartphone className="w-8 h-8" />
          </div>
          <h3 className="text-base font-bold text-white mb-2">
            Experience Near on the Popo Live Mobile App
          </h3>
          <p className="text-xs text-gray-400 leading-relaxed mb-6">
            For maximum privacy, real-time hardware GPS accuracy, and full radar proximity maps, open Near on your mobile device. Exact coordinates are protected server-side with coarse geohashing.
          </p>

          <div className="grid grid-cols-2 gap-3 mb-6">
            <div className="bg-[#18192A] border border-[#262840] rounded-xl p-3 text-left">
              <div className="flex items-center gap-2 text-[#00E5FF] mb-1">
                <CheckCircle2 className="w-4 h-4" />
                <span className="text-xs font-bold">Privacy First</span>
              </div>
              <p className="text-[11px] text-gray-400">Coarse geohash ~1km to 5km. Raw GPS is never broadcast.</p>
            </div>
            <div className="bg-[#18192A] border border-[#262840] rounded-xl p-3 text-left">
              <div className="flex items-center gap-2 text-[#FFD700] mb-1">
                <CheckCircle2 className="w-4 h-4" />
                <span className="text-xs font-bold">Interactive Radar</span>
              </div>
              <p className="text-[11px] text-gray-400">Radial distance circles with 1-tap live room preview.</p>
            </div>
          </div>

          <a
            href="/download"
            className="inline-flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-[#FF1A6C] text-white text-xs font-bold hover:bg-[#e0125c] transition-colors shadow-md"
          >
            Download Popo Live Mobile App
          </a>
        </div>
      )}

      {/* Mode 2: Web Browser Discovery */}
      {activeTab === 'web_browser' && (
        <div className="bg-[#121320] border border-[#262840] rounded-2xl p-6">
          {!consentGranted && hosts.length === 0 && (
            <div className="max-w-md mx-auto text-center py-6">
              <MapPin className="w-12 h-12 text-[#FF1A6C] mx-auto mb-3" />
              <h3 className="text-sm font-bold text-white mb-1">Location Consent Required</h3>
              <p className="text-xs text-gray-400 mb-6">
                Near discovery requires your consent to use coarse browser location. You can revoke consent anytime.
              </p>
              <button
                type="button"
                onClick={handleRequestWebLocation}
                disabled={isLoading}
                className="px-6 py-2.5 rounded-xl bg-[#FF1A6C] text-white text-xs font-bold hover:bg-[#e0125c] transition-all disabled:opacity-50"
              >
                {isLoading ? 'Requesting Location...' : 'Grant Consent & Discover'}
              </button>
            </div>
          )}

          {errorMessage && (
            <div className="flex items-center gap-3 p-4 mb-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {consentGranted && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2 text-xs text-gray-300">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  <span>
                    Location active: {callerLocation?.city || 'Nearby'} ({callerLocation?.country_code || 'Region'})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleRequestWebLocation}
                  disabled={isLoading}
                  className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                  Refresh
                </button>
              </div>

              {hosts.length === 0 ? (
                <div className="text-center py-12 text-gray-400 text-xs">
                  No live broadcasters found in your area right now. Check back soon!
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {hosts.map((host) => (
                    <div
                      key={host.host_id}
                      className="bg-[#18192A] border border-[#262840] rounded-xl p-3 flex items-center gap-3 hover:border-[#FF1A6C]/50 transition-all"
                    >
                      <img
                        src={host.avatar_url || '/avatars/default.png'}
                        alt={host.nickname}
                        className="w-12 h-12 rounded-full object-cover border border-[#262840]"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = '/avatars/default.png';
                        }}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1 mb-0.5">
                          <h4 className="text-xs font-bold text-white truncate">{host.nickname}</h4>
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-[#FF1A6C]/15 text-[#FF1A6C]">
                            {host.proximity_label}
                          </span>
                        </div>
                        <p className="text-[11px] text-gray-400 truncate">{host.room_title}</p>
                        <div className="flex items-center gap-2 text-[10px] text-gray-500 mt-1">
                          <span className="text-emerald-400 font-semibold">{host.viewer_count} watching</span>
                          {host.city && <span>• {host.city}</span>}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
