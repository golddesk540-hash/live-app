'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import SafetyToolsScreen from './SafetyToolsScreen';
import { wsClient, WS_EVENTS } from '@/lib/wsClient';

interface ChatMessage {
  id: string;
  roomId: string;
  senderId?: string;
  senderNickname: string;
  senderAvatarUrl: string;
  senderRole?: 'host' | 'viewer' | 'admin' | 'vip';
  messageText: string;
  emoji?: string;
  fullText?: string;
  isPinned?: boolean;
  createdAt: string;
}

interface AudienceMember {
  id: string;
  nickname: string;
  poppoId: string;
  avatarUrl: string;
  wealthLevel: number;
  isFollowing: boolean;
  country: string;
  flag: string;
  badge?: string | null;
}

interface TopFan {
  rank: number;
  id: string;
  nickname: string;
  avatarUrl: string;
  coinsContributed: number;
  badge?: string | null;
  crownColor?: string | null;
}

const QUICK_EMOJIS = ['💕', '😊', '❤️', '👏', '🔥', '🎉', '✨', '👍', '🌹', '👑', '💃', '🎵'];

export default function LiveChatScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const roomId = searchParams.get('roomId') || '880219';
  const isPreview = searchParams.get('preview') === 'demo' || !searchParams.get('roomId') || roomId === '880219';

  const [activeTab, setActiveTab] = useState<'chat' | 'audience' | 'top_fans'>('chat');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [audience, setAudience] = useState<AudienceMember[]>([]);
  const [topFans, setTopFans] = useState<TopFan[]>([]);
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [giftEffect, setGiftEffect] = useState<string | null>(null);
  const [showSafetyTools, setShowSafetyTools] = useState<boolean>(false);
  const [blockedUserIds, setBlockedUserIds] = useState<Set<string>>(new Set());
  const [mutedUserIds, setMutedUserIds] = useState<Set<string>>(new Set());

  // Load active blocklist & mutes (Module 4.6 Safety Tools)
  useEffect(() => {
    fetch('/api/live/safety/block')
      .then((r) => r.json())
      .then((d) => {
        if (d.blockedUserIds) setBlockedUserIds(new Set(d.blockedUserIds));
      })
      .catch(() => {});

    fetch(`/api/live/safety/mute?roomId=${encodeURIComponent(roomId)}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.mutedUserIds) setMutedUserIds(new Set(d.mutedUserIds));
      })
      .catch(() => {});
  }, [roomId]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const lastFetchedTimeRef = useRef<string | null>(null);

  // Auto-scroll to bottom of chat
  const scrollToBottom = (behavior: ScrollBehavior = 'smooth') => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  };

  // Initial load, real-time WebSocket listeners, and deconflicted fallback polling
  useEffect(() => {
    let isMounted = true;

    async function fetchInitial() {
      try {
        const previewParam = isPreview ? '&preview=demo' : '';
        const res = await fetch(`/api/live/chat/messages?roomId=${encodeURIComponent(roomId)}${previewParam}`);
        if (res.ok) {
          const data = await res.json();
          if (isMounted && data.messages) {
            setMessages(data.messages);
            if (data.messages.length > 0) {
              lastFetchedTimeRef.current = data.messages[data.messages.length - 1].createdAt;
            }
            setTimeout(() => scrollToBottom('auto'), 100);
          }
        }
      } catch (err) {
        console.error('Failed to fetch initial messages:', err);
      }
    }

    fetchInitial();

    // 1. Subscribe to real-time WebSocket room
    wsClient.joinLiveRoom(roomId);

    // 2. Handle real-time chat messages
    const handleChatMessage = (msg: any) => {
      if (!isMounted || !msg) return;
      setMessages((prev) => {
        // Prevent duplicate delivery
        if (prev.some((m) => m.id === msg.id)) return prev;
        const formatted: ChatMessage = {
          id: msg.id,
          roomId: msg.roomId || roomId,
          senderId: msg.senderId,
          senderNickname: msg.senderNickname || 'Viewer',
          senderAvatarUrl: msg.senderAvatar || '/avatars/default.png',
          senderRole: msg.senderRole || 'viewer',
          messageText: msg.messageText || '',
          emoji: msg.emoji,
          createdAt: msg.createdAt || new Date().toISOString(),
        };
        const combined = [...prev, formatted];
        lastFetchedTimeRef.current = formatted.createdAt;
        setTimeout(() => scrollToBottom('smooth'), 50);
        return combined;
      });
    };

    // 3. Handle real-time gift alerts
    const handleGiftAlert = (alertData: any) => {
      if (!isMounted || !alertData) return;
      const giftName = alertData.gift?.name || 'Gift';
      const senderName = alertData.sender?.nickname || 'Supporter';
      setGiftEffect(`${senderName} sent ${alertData.gift?.quantity || 1}x ${giftName}! 🎁`);
      setTimeout(() => setGiftEffect(null), 4000);
    };

    wsClient.on(WS_EVENTS.CHAT_MESSAGE, handleChatMessage);
    wsClient.on(WS_EVENTS.GIFT_ALERT, handleGiftAlert);

    // 4. Fallback polling: ONLY poll if WebSocket is disconnected or flag is disabled
    const interval = setInterval(async () => {
      if (!isMounted) return;
      // When real WebSocket connection is active, suppress polling to prevent duplicate traffic
      if (wsClient.isConnected()) return;

      try {
        const afterParam = lastFetchedTimeRef.current ? `&after=${encodeURIComponent(lastFetchedTimeRef.current)}` : '';
        const res = await fetch(`/api/live/chat/messages?roomId=${encodeURIComponent(roomId)}${afterParam}`);
        if (res.ok) {
          const data = await res.json();
          if (isMounted && data.messages && data.messages.length > 0) {
            setMessages((prev) => {
              const existingIds = new Set(prev.map((m) => m.id));
              const newMsgs = data.messages.filter((m: ChatMessage) => !existingIds.has(m.id));
              if (newMsgs.length === 0) return prev;
              const combined = [...prev, ...newMsgs];
              lastFetchedTimeRef.current = combined[combined.length - 1].createdAt;
              setTimeout(() => scrollToBottom('smooth'), 50);
              return combined;
            });
          }
        }
      } catch (err) {
        // silent polling catch
      }
    }, 2500);

    return () => {
      isMounted = false;
      clearInterval(interval);
      wsClient.off(WS_EVENTS.CHAT_MESSAGE, handleChatMessage);
      wsClient.off(WS_EVENTS.GIFT_ALERT, handleGiftAlert);
      wsClient.leaveLiveRoom(roomId);
    };
  }, [roomId]);

  // Load audience & top-fans data on tab switch
  useEffect(() => {
    if (activeTab === 'audience' && audience.length === 0) {
      fetch(`/api/live/chat/audience?roomId=${encodeURIComponent(roomId)}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.audience) setAudience(data.audience);
        })
        .catch(console.error);
    } else if (activeTab === 'top_fans' && topFans.length === 0) {
      fetch(`/api/live/chat/top-fans?roomId=${encodeURIComponent(roomId)}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.topFans) setTopFans(data.topFans);
        })
        .catch(console.error);
    }
  }, [activeTab, roomId, audience.length, topFans.length]);

  // Send message
  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const textToSend = inputText.trim();
    if (!textToSend || isSending) return;

    if (textToSend.length > 300) {
      setErrorMessage('Message cannot exceed 300 characters.');
      setTimeout(() => setErrorMessage(null), 3000);
      return;
    }

    setIsSending(true);
    setErrorMessage(null);
    setShowEmojiPicker(false);

    // Optimistic message
    const tempId = `temp-${Date.now()}`;
    const optimisticMsg: ChatMessage = {
      id: tempId,
      roomId,
      senderNickname: 'You',
      senderAvatarUrl: '/assets/studio/default_host_avatar.png',
      senderRole: 'viewer',
      messageText: textToSend,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, optimisticMsg]);
    setInputText('');
    setTimeout(() => scrollToBottom('smooth'), 50);

    try {
      const res = await fetch('/api/live/chat/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomId,
          text: textToSend,
          senderNickname: 'You',
          senderAvatarUrl: '/assets/studio/default_host_avatar.png',
          senderRole: 'viewer',
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to send message');
      }

      // Replace optimistic message with real message
      if (data.message) {
        setMessages((prev) =>
          prev.map((m) => (m.id === tempId ? data.message : m))
        );
        lastFetchedTimeRef.current = data.message.createdAt;
      }
    } catch (err: any) {
      console.error('Error sending message:', err);
      setErrorMessage(err.message || 'Could not send message.');
      setTimeout(() => setErrorMessage(null), 3500);
      // Remove optimistic message on error
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
    } finally {
      setIsSending(false);
    }
  };

  const handleInsertEmoji = (emoji: string) => {
    setInputText((prev) => prev + emoji);
  };

  const triggerGiftReaction = () => {
    const reactions = ['🌹 Rose sent! +10 Coins', '🎁 Lucky Box opened!', '💎 Diamond gift sent!'];
    const randomReact = reactions[Math.floor(Math.random() * reactions.length)];
    setGiftEffect(randomReact);
    setTimeout(() => setGiftEffect(null), 2400);
  };

  return (
    <div className="min-h-screen bg-bgPage text-textPrimary flex flex-col items-center justify-start antialiased selection:bg-primary selection:text-white">
      {/* Mobile Frame Container */}
      <div className="w-full max-w-[420px] min-h-screen bg-surface border-x border-divider flex flex-col shadow-lg relative overflow-hidden">
        
        {/* Top Header Bar */}
        <header className="h-14 px-3 flex items-center justify-between border-b border-divider bg-surface/95 backdrop-blur sticky top-0 z-30">
          {/* Back Chevron */}
          <button
            onClick={() => router.back()}
            aria-label="Back"
            className="w-9 h-9 rounded-full flex items-center justify-center text-textSecondary hover:text-textPrimary hover:bg-searchFill transition active:scale-95"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          {/* Centered Kigio Live Logo */}
          <div className="flex items-center justify-center">
            <span className="font-extrabold text-lg tracking-tight text-textPrimary flex items-center gap-1 font-sans">
              Kigio <span className="text-primary font-semibold text-base">Live</span>
            </span>
          </div>

          {/* Right Actions: Safety Tools Shield & Scan/Frame Icon */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => setShowSafetyTools(true)}
              title="Open Safety Tools (Report, Block, Mute)"
              aria-label="Safety Tools"
              className="w-8 h-8 rounded-full flex items-center justify-center text-textSecondary hover:text-primary hover:bg-searchFill transition active:scale-95"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </button>
            <button
              onClick={() => router.push(`/live/room/${roomId}`)}
              title="Return to stream video view"
              aria-label="View room video"
              className="w-8 h-8 rounded-full flex items-center justify-center text-textSecondary hover:text-textPrimary hover:bg-searchFill transition active:scale-95"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 8V6a2 2 0 012-2h2M4 16v2a2 2 0 002 2h2m8-16h2a2 2 0 012 2v2m-2 12h2a2 2 0 002-2v-2" />
              </svg>
            </button>
          </div>
        </header>

        {/* Tab Segmented Control */}
        <div className="px-4 pt-3 pb-2 bg-bgPage/60 border-b border-divider">
          <div className="bg-searchFill rounded-full p-1 flex items-center justify-between border border-divider">
            <button
              onClick={() => setActiveTab('chat')}
              className={`flex-1 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 text-center ${
                activeTab === 'chat'
                  ? 'bg-gradient-to-r from-ctaStart to-ctaEnd text-white shadow-sm'
                  : 'text-textSecondary hover:text-textPrimary'
              }`}
            >
              Chat
            </button>
            <button
              onClick={() => setActiveTab('audience')}
              className={`flex-1 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 text-center ${
                activeTab === 'audience'
                  ? 'bg-gradient-to-r from-ctaStart to-ctaEnd text-white shadow-sm'
                  : 'text-textSecondary hover:text-textPrimary'
              }`}
            >
              Audience
            </button>
            <button
              onClick={() => setActiveTab('top_fans')}
              className={`flex-1 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 text-center ${
                activeTab === 'top_fans'
                  ? 'bg-gradient-to-r from-ctaStart to-ctaEnd text-white shadow-sm'
                  : 'text-textSecondary hover:text-textPrimary'
              }`}
            >
              Top Fans
            </button>
          </div>
        </div>

        {/* Notification / Toast Banner */}
        {errorMessage && (
          <div className="mx-4 mt-2 px-3 py-1.5 bg-danger/10 border border-danger/30 text-danger text-xs rounded-lg text-center font-semibold">
            {errorMessage}
          </div>
        )}

        {giftEffect && (
          <div className="mx-4 mt-2 px-4 py-2 bg-gradient-to-r from-ctaStart to-ctaEnd text-white font-bold text-xs rounded-full text-center shadow-md animate-bounce">
            {giftEffect}
          </div>
        )}

        {/* MAIN BODY AREA */}
        <div className="flex-1 flex flex-col overflow-hidden relative">
          
          {/* TAB 1: CHAT FEED */}
          {activeTab === 'chat' && (
            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3.5 custom-scrollbar">
              {messages
                .filter((msg) => !blockedUserIds.has(String(msg.senderNickname)) && !mutedUserIds.has(String(msg.senderNickname)))
                .map((msg) => (
                <div key={msg.id} className="flex items-start gap-2.5 group">
                  {/* Sender Avatar */}
                  <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0 border border-divider bg-searchFill">
                    <img
                      src={msg.senderAvatarUrl || '/assets/studio/default_host_avatar.png'}
                      alt={msg.senderNickname}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLElement).setAttribute('src', '/assets/studio/default_host_avatar.png');
                      }}
                    />
                  </div>

                  {/* Message Bubble Line */}
                  <div className="flex-1 min-w-0 pt-0.5 leading-snug">
                    {msg.senderRole === 'host' && (
                      <span className="inline-block bg-primary text-white text-[9px] font-bold px-1.5 py-0.2 rounded-full mr-1.5 shadow-xs">
                        HOST
                      </span>
                    )}
                    <span className="text-textSecondary font-semibold text-[13px] sm:text-sm mr-1">
                      {msg.senderNickname}:
                    </span>
                    <span className="text-textPrimary text-[13px] sm:text-sm font-normal break-words">
                      {msg.messageText}
                    </span>
                    {msg.emoji && (
                      <span className="ml-1 text-sm inline-block">{msg.emoji}</span>
                    )}
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} className="h-1" />
            </div>
          )}

          {/* TAB 2: AUDIENCE LIST */}
          {activeTab === 'audience' && (
            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5 custom-scrollbar">
              <div className="flex items-center justify-between pb-2 border-b border-white/5 text-xs text-white/60">
                <span>Viewers Online: <strong className="text-[#9B4DFF]">7.6K</strong></span>
                <span>Active Rank</span>
              </div>
              {audience.map((user) => (
                <div
                  key={user.id}
                  className="flex items-center justify-between p-2 rounded-xl bg-[#13152c] border border-white/5 hover:border-primary/20 transition"
                >
                  <div className="flex items-center gap-2.5">
                    <img
                      src={user.avatarUrl}
                      alt={user.nickname}
                      className="w-10 h-10 rounded-full object-cover border border-white/10"
                    />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-white font-semibold text-xs sm:text-sm">{user.nickname}</span>
                        <span>{user.flag}</span>
                      </div>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="bg-gradient-to-r from-amber-400 to-yellow-600 text-[10px] font-bold px-1.5 py-0.2 rounded text-black">
                          Lv.{user.wealthLevel}
                        </span>
                        <span className="text-[11px] text-white/40">ID: {user.poppoId}</span>
                      </div>
                    </div>
                  </div>
                  <button
                    className={`px-3 py-1 rounded-full text-xs font-semibold transition ${
                      user.isFollowing
                        ? 'bg-searchFill text-textSecondary border border-divider'
                        : 'bg-primary text-white shadow-sm'
                    }`}
                  >
                    {user.isFollowing ? 'Followed' : '+ Follow'}
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* TAB 3: TOP FANS */}
          {activeTab === 'top_fans' && (
            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5 custom-scrollbar">
              <div className="flex items-center justify-between pb-2 border-b border-white/5 text-xs text-white/60">
                <span>Top Supporters Leaderboard</span>
                <span>💎 Total Gifts</span>
              </div>
              {topFans.map((fan) => (
                <div
                  key={fan.id}
                  className={`flex items-center justify-between p-2.5 rounded-xl border transition ${
                    fan.rank === 1
                      ? 'bg-gradient-to-r from-[#2a1e12] to-[#15172e] border-amber-500/40'
                      : fan.rank === 2
                      ? 'bg-[#161a32] border-slate-400/30'
                      : 'bg-[#13152c] border-white/5'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-6 text-center font-bold text-sm">
                      {fan.rank === 1 ? '🥇' : fan.rank === 2 ? '🥈' : fan.rank === 3 ? '🥉' : `#${fan.rank}`}
                    </div>
                    <img
                      src={fan.avatarUrl}
                      alt={fan.nickname}
                      className="w-10 h-10 rounded-full object-cover border border-white/10"
                    />
                    <div>
                      <span className="text-white font-semibold text-xs sm:text-sm block">{fan.nickname}</span>
                      <span className="text-[11px] text-[#9B4DFF] font-medium">
                        💎 {fan.coinsContributed.toLocaleString()} coins
                      </span>
                    </div>
                  </div>
                  {fan.badge && <span className="text-lg">{fan.badge}</span>}
                </div>
              ))}
            </div>
          )}

          {/* Quick Emoji Popover Tray */}
          {showEmojiPicker && (
            <div className="absolute bottom-16 left-4 right-4 bg-[#161833] border border-white/10 rounded-2xl p-2.5 shadow-2xl z-20 backdrop-blur-md">
              <div className="text-[11px] text-white/50 mb-1.5 px-1 font-medium">Quick Emojis:</div>
              <div className="grid grid-cols-6 gap-2 text-center text-xl">
                {QUICK_EMOJIS.map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => handleInsertEmoji(emoji)}
                    className="p-1 hover:bg-white/10 rounded-lg transition active:scale-125"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Bottom Chat Input Bar */}
          <div className="p-3 bg-surface/95 backdrop-blur border-t border-divider">
            <form onSubmit={handleSendMessage} className="flex items-center gap-2">
              {/* Rounded Input Pill */}
              <div className="flex-1 flex items-center bg-searchFill border border-divider rounded-full px-4 py-2 focus-within:border-primary focus-within:bg-surface transition">
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Say something..."
                  maxLength={300}
                  className="flex-1 bg-transparent text-textPrimary placeholder-textSecondary text-xs sm:text-sm outline-none"
                />

                {/* Smiley Face Emoji Button */}
                <button
                  type="button"
                  onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                  aria-label="Insert Emoji"
                  className="text-textSecondary hover:text-primary p-0.5 ml-1 transition hover:scale-110 active:scale-95"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.8}
                      d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </button>

                {/* Send Button inside pill when typing */}
                {inputText.trim().length > 0 && (
                  <button
                    type="submit"
                    disabled={isSending}
                    aria-label="Send Message"
                    className="ml-2 w-6 h-6 rounded-full bg-gradient-to-r from-ctaStart to-ctaEnd flex items-center justify-center text-white text-xs font-bold hover:scale-105 active:scale-95 transition"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                  </button>
                )}
              </div>

              {/* Purple Circular Gift Button */}
              <button
                type="button"
                onClick={triggerGiftReaction}
                title="Send Gift"
                aria-label="Send Gift"
                className="w-10 h-10 rounded-full bg-gradient-to-tr from-ctaStart to-ctaEnd shadow-md flex items-center justify-center text-white flex-shrink-0 cursor-pointer hover:scale-105 active:scale-95 transition"
              >
                <span className="text-xl">🎁</span>
              </button>
            </form>
          </div>
        </div>

        {/* Safety Tools Bottom Sheet Modal (Module 4.6) */}
        {showSafetyTools && (
          <div className="absolute inset-0 z-50 flex flex-col justify-end bg-black/60 backdrop-blur-sm animate-fade-in">
            <SafetyToolsScreen
              roomId={roomId}
              hostName="Host"
              hostAvatar="/assets/studio/default_host_avatar.png"
              hostId=""
              userRole="viewer"
              onClose={() => setShowSafetyTools(false)}
              onBlockSuccess={(blockedId) => {
                setBlockedUserIds((prev) => {
                  const next = new Set(prev);
                  next.add(blockedId);
                  return next;
                });
                setShowSafetyTools(false);
              }}
              onMuteSuccess={(mutedId) => {
                setMutedUserIds((prev) => {
                  const next = new Set(prev);
                  next.add(mutedId);
                  return next;
                });
              }}
            />
          </div>
        )}

        {/* Bottom Banner */}
        <div className="h-9 bg-bgPage border-t border-divider flex items-center justify-center">
          <span className="text-textSecondary text-xs sm:text-[13px] font-semibold tracking-wide">
            4.5 Live Chat
          </span>
        </div>

      </div>
    </div>
  );
}
