'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { USE_MESSAGE_API } from '@/lib/clientFlags';
import { wsClient, WS_EVENTS } from '@/lib/wsClient';
import {
  MessageSquare,
  Search,
  Plus,
  Trophy,
  Bell,
  Shield,
  UserPlus,
  Send,
  Smile,
  ArrowLeft,
  Check,
  CheckCheck,
  Clock,
  Sparkles,
  X,
  Radio,
  ExternalLink,
  ChevronRight,
  MoreVertical,
} from 'lucide-react';
import {
  DesignFixtures,
  FixtureChatThread,
  FixtureOfficialNotice,
  FixtureUserRelation,
} from '@/lib/design/designFixtures';

export interface WebMessagePanelProps {
  isUr?: boolean;
  initialThreadId?: string;
  onOpenLiveRoom?: (roomId: string) => void;
}

interface LocalChatMessage {
  id: string;
  senderId: string;
  senderNickname: string;
  senderAvatar: string;
  text: string;
  timestamp: string;
  isMe: boolean;
}

export const WebMessagePanel: React.FC<WebMessagePanelProps> = ({
  isUr = false,
  initialThreadId,
  onOpenLiveRoom,
}) => {
  // Navigation / View state
  const [activeThreadId, setActiveThreadId] = useState<string | null>(initialThreadId || null);
  const [activeNoticeCategory, setActiveNoticeCategory] = useState<string | null>(null);

  // Search & New Chat Modal
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewChatModal, setShowNewChatModal] = useState(false);

  // Chats list state (initialized from DesignFixtures only when USE_MESSAGE_API is false)
  const initialChats = useMemo(() => {
    if (USE_MESSAGE_API) return [];
    try {
      return DesignFixtures.inboxChats;
    } catch {
      return [];
    }
  }, []);

  const [chats, setChats] = useState<FixtureChatThread[]>(initialChats);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [officialCategories, setOfficialCategories] = useState<any[]>([]);
  const [categoryNotices, setCategoryNotices] = useState<any[]>([]);
  const [loadingNotices, setLoadingNotices] = useState(false);

  // Load conversations and official notice summaries from database if USE_MESSAGE_API is enabled
  const loadApiConversations = async (signal?: AbortSignal) => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const [convRes, officialRes] = await Promise.all([
        fetch('/api/message/conversations', { signal }),
        fetch('/api/message/official', { signal }),
      ]);

      if (convRes.ok) {
        const data = await convRes.json();
        if (data.success && Array.isArray(data.conversations)) {
          const mapped: FixtureChatThread[] = data.conversations.map((c: any) => ({
            threadId: c.threadId || c.id,
            peerUserId: c.peerUser?.id || c.peerUserId || c.peerId,
            peerNickname: c.peerUser?.nickname || c.peerNickname || 'User',
            peerAvatar: c.peerUser?.avatar || c.peerAvatar || '/avatars/default.png',
            lastMessage: c.lastMessage || '',
            lastMessageTime: c.lastMessageTime || '',
            unreadCount: c.unreadCount || 0,
            isPinned: Boolean(c.isPinned),
          }));
          setChats(mapped);
        } else {
          setLoadError(data.error || 'Failed to load conversations');
        }
      } else {
        setLoadError('Failed to load conversations');
      }

      if (officialRes.ok) {
        const offData = await officialRes.json();
        if (offData.success && Array.isArray(offData.officialRows)) {
          setOfficialCategories(offData.officialRows);
        }
      }
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        setLoadError(err.message || 'Failed to load conversations');
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!USE_MESSAGE_API) return;
    const controller = new AbortController();
    loadApiConversations(controller.signal);
    return () => {
      controller.abort();
    };
  }, []);

  // Fetch official category notices when activeNoticeCategory is selected
  useEffect(() => {
    if (!USE_MESSAGE_API || !activeNoticeCategory) return;
    const currentCategory = activeNoticeCategory;
    let isCancelled = false;
    async function loadCategoryNotices() {
      setLoadingNotices(true);
      try {
        let slug = currentCategory.toLowerCase().trim();
        if (slug === 'account security') slug = 'security';
        if (slug === 'new followers') slug = 'followers';

        const res = await fetch(`/api/message/official/${slug}`);
        if (res.ok) {
          const data = await res.json();
          if (!isCancelled && data.success && Array.isArray(data.notices)) {
            setCategoryNotices(data.notices);
          }
        }
      } catch (err) {
        console.warn('Failed to load official category notices:', err);
      } finally {
        if (!isCancelled) setLoadingNotices(false);
      }
    }
    loadCategoryNotices();
    return () => {
      isCancelled = true;
    };
  }, [activeNoticeCategory]);

  const handleMarkNoticeRead = async (noticeId: string) => {
    try {
      await fetch(`/api/message/official/${noticeId}/read`, { method: 'POST' });
      setCategoryNotices((prev) =>
        prev.map((n) => (n.id === noticeId ? { ...n, isRead: true } : n))
      );
      setOfficialCategories((prev) =>
        prev.map((cat) => {
          if (cat.title === activeNoticeCategory && cat.unreadCount > 0) {
            return { ...cat, unreadCount: cat.unreadCount - 1 };
          }
          return cat;
        })
      );
    } catch (_) {}
  };

  const handleMarkAllCategoryRead = async () => {
    if (!activeNoticeCategory) return;
    let slug = activeNoticeCategory.toLowerCase().trim();
    if (slug === 'account security') slug = 'security';
    if (slug === 'new followers') slug = 'followers';

    try {
      await fetch(`/api/message/official/${slug}/read`, { method: 'POST' });
      setCategoryNotices((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setOfficialCategories((prev) =>
        prev.map((cat) =>
          cat.title === activeNoticeCategory ? { ...cat, unreadCount: 0 } : cat
        )
      );
    } catch (_) {}
  };

  // Fetch thread messages when activeThreadId changes and USE_MESSAGE_API is enabled
  useEffect(() => {
    if (!USE_MESSAGE_API || !activeThreadId) return;
    const currentThreadId = activeThreadId;
    let isCancelled = false;
    async function loadThreadMessages() {
      try {
        const res = await fetch(`/api/message/conversations/${currentThreadId}/messages`);
        if (res.ok) {
          const data = await res.json();
          if (!isCancelled && data.success && Array.isArray(data.messages)) {
            const mapped: LocalChatMessage[] = data.messages.map((m: any) => ({
              id: m.id,
              senderId: m.senderId,
              senderNickname: m.senderNickname || 'User',
              senderAvatar: m.senderAvatar || '/avatars/default.png',
              text: m.text,
              timestamp: m.timestamp || 'Just now',
              isMe: Boolean(m.isMe),
            }));
            setThreadMessages((prev) => ({
              ...prev,
              [currentThreadId]: mapped,
            }));
          }
        }
      } catch (err) {
        console.warn('API message load error:', err);
      }
    }
    loadThreadMessages();
    return () => {
      isCancelled = true;
    };
  }, [activeThreadId]);

  // Local message histories per thread (allows in-state message sending)
  const [threadMessages, setThreadMessages] = useState<Record<string, LocalChatMessage[]>>(() => {
    const map: Record<string, LocalChatMessage[]> = {};
    initialChats.forEach((chat) => {
      map[chat.threadId] = [
        {
          id: `msg_prev_${chat.threadId}`,
          senderId: chat.peerUserId,
          senderNickname: chat.peerNickname,
          senderAvatar: chat.peerAvatar,
          text: chat.lastMessage,
          timestamp: chat.lastMessageTime,
          isMe: false,
        },
      ];
    });
    return map;
  });

  const [composerText, setComposerText] = useState('');
  const [peerIsTyping, setPeerIsTyping] = useState(false);

  // Real-time WebSocket event subscriptions for active thread and notifications
  useEffect(() => {
    if (!activeThreadId) return;
    const currentThreadId = activeThreadId;

    // Join DM channel on socket
    wsClient.send(WS_EVENTS.JOIN_DM, { convId: currentThreadId });

    const handleDmMessage = (data: any) => {
      const msgConvId = data?.conversationId || data?.convId;
      if (msgConvId === currentThreadId && data?.id) {
        setThreadMessages((prev) => {
          const list = prev[currentThreadId] || [];
          if (list.some((m) => m.id === data.id)) return prev;
          const newMsg: LocalChatMessage = {
            id: data.id,
            senderId: data.senderId,
            senderNickname: data.senderNickname || 'User',
            senderAvatar: data.senderAvatar || '/avatars/default.png',
            text: data.text || data.content || data.messageText || '',
            timestamp: data.timestamp || 'Just now',
            isMe: Boolean(data.isMe),
          };
          return {
            ...prev,
            [currentThreadId]: [...list, newMsg],
          };
        });
        setPeerIsTyping(false);
      }
    };

    const handleTypingStart = (data: any) => {
      const msgConvId = data?.conversationId || data?.convId;
      if (msgConvId === currentThreadId) {
        setPeerIsTyping(true);
      }
    };

    const handleTypingStop = (data: any) => {
      const msgConvId = data?.conversationId || data?.convId;
      if (msgConvId === currentThreadId) {
        setPeerIsTyping(false);
      }
    };

    const handleNoticePush = (data: any) => {
      if (data?.notice) {
        const notice = data.notice;
        setOfficialCategories((prev) =>
          prev.map((cat) => {
            const matches = cat.dbCategories?.includes(notice.category) || cat.id === notice.category;
            if (matches) {
              return {
                ...cat,
                unreadCount: (cat.unreadCount || 0) + 1,
                lastNoticeTitle: notice.title,
                lastNoticeTime: 'Just now',
              };
            }
            return cat;
          })
        );
      }
    };

    wsClient.on(WS_EVENTS.DM_MESSAGE, handleDmMessage);
    wsClient.on(WS_EVENTS.CHAT_MESSAGE, handleDmMessage);
    wsClient.on(WS_EVENTS.TYPING_START, handleTypingStart);
    wsClient.on(WS_EVENTS.TYPING_STOP, handleTypingStop);
    wsClient.on(WS_EVENTS.NOTICE_PUSH, handleNoticePush);

    return () => {
      wsClient.off(WS_EVENTS.DM_MESSAGE, handleDmMessage);
      wsClient.off(WS_EVENTS.CHAT_MESSAGE, handleDmMessage);
      wsClient.off(WS_EVENTS.TYPING_START, handleTypingStart);
      wsClient.off(WS_EVENTS.TYPING_STOP, handleTypingStop);
      wsClient.off(WS_EVENTS.NOTICE_PUSH, handleNoticePush);
      setPeerIsTyping(false);
    };
  }, [activeThreadId]);

  // People row data
  const peopleList = useMemo(() => {
    try {
      return DesignFixtures.followers;
    } catch {
      return [];
    }
  }, []);

  // 4 Official Message Rows
  const officialNotices = useMemo(() => {
    try {
      return DesignFixtures.officialNotices;
    } catch {
      return [];
    }
  }, []);

  // Filtered chats based on search
  const filteredChats = useMemo(() => {
    if (!searchQuery.trim()) return chats;
    const q = searchQuery.toLowerCase();
    return chats.filter(
      (c) =>
        c.peerNickname.toLowerCase().includes(q) ||
        c.lastMessage.toLowerCase().includes(q)
    );
  }, [chats, searchQuery]);

  // Currently open chat
  const currentChat = useMemo(() => {
    return chats.find((c) => c.threadId === activeThreadId) || null;
  }, [chats, activeThreadId]);

  // Handle selecting chat
  const handleSelectChat = (threadId: string) => {
    setActiveThreadId(threadId);
    setActiveNoticeCategory(null);
    // Mark as read in state
    setChats((prev) =>
      prev.map((c) => (c.threadId === threadId ? { ...c, unreadCount: 0 } : c))
    );
  };

  // Handle sending a message in the active thread
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!composerText.trim() || !activeThreadId || !currentChat) return;

    const textToSend = composerText.trim();
    setComposerText('');

    if (USE_MESSAGE_API) {
      try {
        const res = await fetch(`/api/message/conversations/${activeThreadId}/messages`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: textToSend }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.success && data.message) {
            const apiMsg: LocalChatMessage = {
              id: data.message.id,
              senderId: data.message.senderId,
              senderNickname: data.message.senderNickname || 'Me',
              senderAvatar: data.message.senderAvatar || '/avatars/default.png',
              text: data.message.text,
              timestamp: data.message.timestamp || 'Just now',
              isMe: true,
            };

            setThreadMessages((prev) => ({
              ...prev,
              [activeThreadId]: [...(prev[activeThreadId] || []), apiMsg],
            }));

            setChats((prev) =>
              prev.map((c) =>
                c.threadId === activeThreadId
                  ? {
                      ...c,
                      lastMessage: textToSend,
                      lastMessageTime: 'Just now',
                    }
                  : c
              )
            );
            return;
          }
        }
        alert('Failed to send message: Server error');
        return;
      } catch (err: any) {
        alert(`Failed to send message: ${err?.message || 'Network error'}`);
        return;
      }
    }

    const newMsg: LocalChatMessage = {
      id: `local_${Date.now()}`,
      senderId: DesignFixtures.currentUserProfile.userId,
      senderNickname: DesignFixtures.currentUserProfile.nickname,
      senderAvatar: DesignFixtures.currentUserProfile.avatarUrl,
      text: textToSend,
      timestamp: 'Just now',
      isMe: true,
    };

    // Append to thread messages
    setThreadMessages((prev) => ({
      ...prev,
      [activeThreadId]: [...(prev[activeThreadId] || []), newMsg],
    }));

    // Update lastMessage and timestamp in chats list
    setChats((prev) =>
      prev.map((c) =>
        c.threadId === activeThreadId
          ? {
              ...c,
              lastMessage: textToSend,
              lastMessageTime: 'Just now',
            }
          : c
      )
    );
  };

  // Handle quick emoji tap
  const handleAddEmoji = (emoji: string) => {
    setComposerText((prev) => prev + emoji);
  };

  // Start chat with person from People row
  const handleStartChatWithPerson = async (person: FixtureUserRelation) => {
    if (USE_MESSAGE_API) {
      try {
        const res = await fetch('/api/message/conversations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ recipientId: person.userId }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.success && data.conversation) {
            const conv = data.conversation;
            const convId = conv.id;
            const newChat: FixtureChatThread = {
              threadId: convId,
              senderId: '',
              receiverId: person.userId,
              peerUserId: person.userId,
              peerNickname: conv.peerUser?.nickname || person.nickname,
              peerAvatar: conv.peerUser?.avatar || person.avatarUrl,
              lastMessage: conv.lastMessage || 'Started a new conversation',
              lastMessageTime: conv.lastMessageTime || 'Just now',
              unreadCount: 0,
              isOnline: person.isOnline,
            };
            setChats((prev) => {
              if (prev.some((c) => c.threadId === convId)) return prev;
              return [newChat, ...prev];
            });
            handleSelectChat(convId);
            setShowNewChatModal(false);
            return;
          }
        }
      } catch (err) {
        console.error('Failed to create/get conversation:', err);
      }
    }

    const existing = chats.find(
      (c) => c.peerUserId === person.userId || c.peerNickname === person.nickname
    );
    if (existing) {
      handleSelectChat(existing.threadId);
    } else {
      const newThreadId = `th_${person.userId}`;
      const newChat: FixtureChatThread = {
        threadId: newThreadId,
        senderId: DesignFixtures.currentUserProfile.userId,
        receiverId: person.userId,
        peerUserId: person.userId,
        peerNickname: person.nickname,
        peerAvatar: person.avatarUrl,
        lastMessage: 'Hey! Nice to connect on Kigio Live 👋',
        lastMessageTime: 'Just now',
        unreadCount: 0,
        isOnline: person.isOnline,
      };

      setChats((prev) => [newChat, ...prev]);
      setThreadMessages((prev) => ({
        ...prev,
        [newThreadId]: [
          {
            id: `msg_init_${newThreadId}`,
            senderId: person.userId,
            senderNickname: person.nickname,
            senderAvatar: person.avatarUrl,
            text: 'Hey! Nice to connect on Kigio Live 👋',
            timestamp: 'Just now',
            isMe: false,
          },
        ],
      }));
      handleSelectChat(newThreadId);
    }
    setShowNewChatModal(false);
  };

  // -------------------------------------------------------------------------
  // VIEW A: OFFICIAL NOTICE SCREEN (Achievements, System, Security, Followers)
  // -------------------------------------------------------------------------
  if (activeNoticeCategory) {
    const notice = officialNotices.find((n) => n.category === activeNoticeCategory);

    const categoryIcons: Record<string, React.ReactNode> = {
      Achievements: <Trophy className="w-6 h-6 text-amber-500" />,
      System: <Bell className="w-6 h-6 text-indigo-500" />,
      'Account Security': <Shield className="w-6 h-6 text-emerald-500" />,
      'New Followers': <UserPlus className="w-6 h-6 text-primary" />,
    };

    return (
      <div className="max-w-3xl mx-auto space-y-4 animate-in fade-in duration-150" data-testid="official-notice-screen">
        {/* Header */}
        <div className="p-4 sm:p-5 rounded-3xl bg-surface border border-divider shadow-xs flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setActiveNoticeCategory(null)}
              className="p-2 rounded-xl bg-searchFill hover:bg-divider text-textPrimary transition-colors cursor-pointer"
              title="Back to Inbox"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-2xl bg-bgPage border border-divider">
                {categoryIcons[activeNoticeCategory] || <Bell className="w-6 h-6 text-textSecondary" />}
              </div>
              <div>
                <h2 className="text-base font-extrabold text-textPrimary">
                  {activeNoticeCategory} Notice
                </h2>
                <p className="text-xs text-textSecondary">Official verified Kigio Live notices</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {USE_MESSAGE_API && (
              <button
                type="button"
                onClick={handleMarkAllCategoryRead}
                className="text-xs font-bold px-3 py-1.5 rounded-xl bg-searchFill hover:bg-divider text-textPrimary transition-colors cursor-pointer"
              >
                Mark Read
              </button>
            )}
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20">
              Verified Notice
            </span>
          </div>
        </div>

        {/* Live Notices List (when USE_MESSAGE_API is enabled) */}
        {USE_MESSAGE_API ? (
          <div className="space-y-3">
            {loadingNotices ? (
              <div className="p-8 text-center text-xs text-gray-400 bg-white rounded-3xl border border-gray-200">
                Loading official notices...
              </div>
            ) : categoryNotices.length === 0 ? (
              <div className="p-8 text-center text-xs text-gray-400 bg-white rounded-3xl border border-gray-200">
                No {activeNoticeCategory} notices available.
              </div>
            ) : (
              categoryNotices.map((n) => (
                <div
                  key={n.id}
                  onClick={() => handleMarkNoticeRead(n.id)}
                  className={`p-5 rounded-3xl bg-white border ${
                    n.isRead ? 'border-gray-200/90' : 'border-primary/40 ring-1 ring-primary/20'
                  } shadow-xs space-y-2.5 cursor-pointer hover:bg-gray-50/50 transition-colors`}
                >
                  <div className="flex items-start justify-between gap-3 border-b border-gray-100 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-gray-100 text-gray-600">
                        {n.badgeLabel || n.category}
                      </span>
                      {!n.isRead && (
                        <span className="w-2 h-2 rounded-full bg-primary" title="Unread" />
                      )}
                      <h3 className="text-sm font-bold text-gray-900">
                        {n.title}
                      </h3>
                    </div>
                    <span className="text-xs text-gray-400 shrink-0">{n.timestamp}</span>
                  </div>

                  <p className="text-xs text-gray-700 leading-relaxed">
                    {n.shortDesc || n.fullMessage}
                  </p>

                  {n.fullMessage && n.fullMessage !== n.shortDesc && (
                    <div className="p-3 bg-gray-50 rounded-xl text-xs text-gray-600">
                      {n.fullMessage}
                    </div>
                  )}
                </div>
              ))
            )}
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setActiveNoticeCategory(null)}
                className="px-4 py-2 rounded-xl bg-gray-900 hover:bg-black text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Back to Messages
              </button>
            </div>
          </div>
        ) : (
          /* Notice Content Card for Fixtures */
          <div className="p-6 rounded-3xl bg-white border border-gray-200/90 shadow-xs space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-gray-100 pb-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-gray-100 text-gray-600">
                  {notice?.badgeLabel || activeNoticeCategory}
                </span>
                <h3 className="text-base sm:text-lg font-bold text-gray-900 mt-2">
                  {notice?.title || `${activeNoticeCategory} Notification`}
                </h3>
              </div>
              <span className="text-xs text-gray-400 shrink-0">{notice?.timestamp}</span>
            </div>

            <p className="text-sm text-gray-700 leading-relaxed">
              {notice?.preview}
            </p>

            <div className="pt-4 border-t border-gray-100 flex justify-end">
              <button
                type="button"
                onClick={() => setActiveNoticeCategory(null)}
                className="px-4 py-2 rounded-xl bg-gray-900 hover:bg-black text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Back to Messages
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // VIEW B: INDIVIDUAL CHAT THREAD VIEW
  // -------------------------------------------------------------------------
  if (currentChat) {
    const messages = threadMessages[currentChat.threadId] || [];

    return (
      <div className="max-w-3xl mx-auto flex flex-col h-[640px] rounded-3xl bg-surface border border-divider shadow-xs overflow-hidden animate-in fade-in duration-150" data-testid="chat-thread-view">
        {/* Chat Thread Header */}
        <div className="p-3.5 sm:p-4 border-b border-divider bg-surface flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setActiveThreadId(null)}
              className="p-2 rounded-xl bg-searchFill hover:bg-divider text-textPrimary transition-colors"
              title="Back to inbox"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div className="relative">
              <img
                src={currentChat.peerAvatar}
                alt={currentChat.peerNickname}
                className="w-10 h-10 rounded-full object-cover ring-1 ring-divider"
              />
              {currentChat.isOnline && (
                <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-surface" />
              )}
            </div>

            <div>
              <h3 className="text-sm font-extrabold text-textPrimary">{currentChat.peerNickname}</h3>
              <p className="text-[11px] text-textSecondary">
                {currentChat.isOnline ? 'Active now' : 'Offline'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-searchFill text-textSecondary">
              Direct Chat
            </span>
          </div>
        </div>

        {/* Message Bubbles History */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-bgPage/60">
          <div className="text-center my-2">
            <span className="text-[10px] font-medium text-textSecondary bg-surface px-2.5 py-1 rounded-full border border-divider shadow-2xs">
              End-to-end simulated fixture conversation
            </span>
          </div>

          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-end gap-2 ${msg.isMe ? 'justify-end' : 'justify-start'}`}
            >
              {!msg.isMe && (
                <img
                  src={msg.senderAvatar}
                  alt={msg.senderNickname}
                  className="w-7 h-7 rounded-full object-cover shrink-0 mb-0.5"
                />
              )}

              <div className={`max-w-[75%] space-y-1 ${msg.isMe ? 'items-end' : 'items-start'}`}>
                <div
                  className={`px-4 py-2.5 rounded-2xl text-xs font-medium leading-relaxed shadow-2xs ${
                    msg.isMe
                      ? 'bg-primary text-white rounded-br-xs'
                      : 'bg-surface text-textPrimary border border-divider rounded-bl-xs'
                  }`}
                >
                  <p className="break-words">{msg.text}</p>
                </div>
                <div
                  className={`flex items-center gap-1 text-[10px] text-textSecondary px-1 ${
                    msg.isMe ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <span>{msg.timestamp}</span>
                  {msg.isMe && <CheckCheck className="w-3 h-3 text-primary" />}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Emoji Bar */}
        <div className="px-4 py-1.5 bg-surface border-t border-divider flex items-center gap-2 overflow-x-auto text-sm">
          {['💖', '🌹', '🎶', '🔥', '👏', '😂', '⭐', '☕'].map((emoji) => (
            <button
              key={emoji}
              type="button"
              onClick={() => handleAddEmoji(emoji)}
              className="p-1 hover:bg-searchFill rounded-lg transition-transform active:scale-125"
            >
              {emoji}
            </button>
          ))}
        </div>

        {/* Peer Typing Indicator */}
        {peerIsTyping && currentChat && (
          <div className="px-4 py-1.5 flex items-center gap-2 text-xs text-primary bg-primary/5 border-t border-divider italic animate-pulse">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-ping" />
            <span>{currentChat.peerNickname} is typing...</span>
          </div>
        )}

        {/* Message Composer */}
        <form onSubmit={(e) => {
          if (activeThreadId) {
            wsClient.send(WS_EVENTS.TYPING, { convId: activeThreadId, isTyping: false });
          }
          handleSendMessage(e);
        }} className="p-3 bg-surface border-t border-divider flex items-center gap-2">
          <input
            type="text"
            value={composerText}
            onChange={(e) => {
              setComposerText(e.target.value);
              if (activeThreadId) {
                wsClient.send(WS_EVENTS.TYPING, { convId: activeThreadId, isTyping: e.target.value.length > 0 });
              }
            }}
            placeholder="Write a message..."
            className="flex-1 bg-searchFill border border-divider rounded-xl px-4 py-2.5 text-xs text-textPrimary placeholder-textSecondary focus:bg-surface focus:outline-none focus:border-primary"
          />
          <button
            type="submit"
            disabled={!composerText.trim()}
            className="p-2.5 rounded-xl bg-primary hover:bg-primaryDeep disabled:opacity-40 text-white transition-colors shadow-xs"
            title="Send Message"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // VIEW C: INBOX MAIN SCREEN
  // -------------------------------------------------------------------------
  return (
    <div className="max-w-3xl mx-auto space-y-5 animate-in fade-in duration-150" data-testid="message-inbox-screen">
      {/* 1. HEADER: Title, Search, Plus Action */}
      <div className="p-5 rounded-3xl bg-surface border border-divider shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-black text-textPrimary tracking-tight">
                {isUr ? 'پیغامات' : 'Messages'}
              </h1>
              <p className="text-xs text-textSecondary">
                {chats.length} direct conversations · 4 official categories
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowNewChatModal(true)}
            className="p-2.5 rounded-xl bg-primary hover:bg-primaryDeep text-white transition-colors shadow-xs flex items-center gap-1.5 text-xs font-bold"
            title="Start New Chat"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">New Chat</span>
          </button>
        </div>

        {/* Search Control */}
        <div className="relative">
          <Search className="w-4 h-4 text-textSecondary absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search conversations, creators or messages..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-searchFill border border-divider text-xs text-textPrimary placeholder-textSecondary focus:bg-surface focus:outline-none focus:border-primary"
          />
        </div>
      </div>

      {/* 2. HORIZONTAL PEOPLE ROW */}
      <div className="p-4 rounded-3xl bg-surface border border-divider shadow-xs space-y-2.5">
        <span className="text-[11px] font-extrabold text-textSecondary uppercase tracking-wider">
          Broadcasters & Friends
        </span>
        <div className="flex items-center gap-4 overflow-x-auto no-scrollbar py-1">
          {peopleList.map((person) => (
            <div
              key={person.userId}
              onClick={() => handleStartChatWithPerson(person)}
              className="flex flex-col items-center space-y-1 shrink-0 cursor-pointer group select-none"
            >
              <div className="relative">
                <img
                  src={person.avatarUrl}
                  alt={person.nickname}
                  className="w-12 h-12 rounded-full object-cover ring-2 ring-divider group-hover:ring-primary transition-all"
                />
                {person.isOnline && (
                  <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-surface" />
                )}
              </div>
              <span className="text-[11px] font-bold text-textPrimary max-w-[64px] truncate text-center group-hover:text-primary">
                {person.nickname}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 3. FOUR (4) OFFICIAL MESSAGE ROWS */}
      {(() => {
        const getOfficial = (idOrTitle: string) => {
          const lower = idOrTitle.toLowerCase();
          return officialCategories.find(
            (c: any) =>
              c.id?.toLowerCase() === lower ||
              c.title?.toLowerCase().includes(lower) ||
              c.category?.toLowerCase() === lower
          );
        };

        const ach = getOfficial('achievements');
        const sys = getOfficial('system');
        const sec = getOfficial('security');
        const fol = getOfficial('followers');

        return (
          <div className="p-4 rounded-3xl bg-white border border-gray-200/90 shadow-xs space-y-2">
            <span className="text-[11px] font-extrabold text-gray-400 uppercase tracking-wider px-1">
              Official Channels
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {/* Official 1: Achievements */}
              <div
                onClick={() => setActiveNoticeCategory('Achievements')}
                className="p-3.5 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50/50 border border-amber-200/80 hover:border-amber-300 transition-all cursor-pointer flex items-center justify-between"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-amber-400 text-white flex items-center justify-center shrink-0 shadow-xs">
                    <Trophy className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-xs font-black text-amber-950 truncate">Achievements</h3>
                    <p className="text-[11px] text-amber-800/80 truncate">
                      {USE_MESSAGE_API
                        ? ach?.lastNoticeTitle || 'No new notices'
                        : 'Million Diamond Milestone Unlocked! 🏆'}
                    </p>
                  </div>
                </div>
                {USE_MESSAGE_API ? (
                  (ach?.unreadCount ?? 0) > 0 ? (
                    <span className="text-[10px] font-black px-1.5 py-0.5 rounded-full bg-primary text-white shrink-0">
                      {ach.unreadCount}
                    </span>
                  ) : null
                ) : (
                  <span className="w-2 h-2 rounded-full bg-primary shrink-0" />
                )}
              </div>

              {/* Official 2: System */}
              <div
                onClick={() => setActiveNoticeCategory('System')}
                className="p-3.5 rounded-2xl bg-gradient-to-r from-indigo-50 to-purple-50/50 border border-indigo-200/80 hover:border-indigo-300 transition-all cursor-pointer flex items-center justify-between"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-indigo-500 text-white flex items-center justify-center shrink-0 shadow-xs">
                    <Bell className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-xs font-black text-indigo-950 truncate">System</h3>
                    <p className="text-[11px] text-indigo-800/80 truncate">
                      {USE_MESSAGE_API
                        ? sys?.lastNoticeTitle || 'No new notices'
                        : 'Server Upgrade & Live Stream Enhancements ⚡'}
                    </p>
                  </div>
                </div>
                {USE_MESSAGE_API ? (
                  (sys?.unreadCount ?? 0) > 0 ? (
                    <span className="text-[10px] font-black px-1.5 py-0.5 rounded-full bg-primary text-white shrink-0">
                      {sys.unreadCount}
                    </span>
                  ) : (
                    <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                  )
                ) : (
                  <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                )}
              </div>

              {/* Official 3: Account Security */}
              <div
                onClick={() => setActiveNoticeCategory('Account Security')}
                className="p-3.5 rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50/50 border border-emerald-200/80 hover:border-emerald-300 transition-all cursor-pointer flex items-center justify-between"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-xs">
                    <Shield className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-xs font-black text-emerald-950 truncate">Account Security</h3>
                    <p className="text-[11px] text-emerald-800/80 truncate">
                      {USE_MESSAGE_API
                        ? sec?.lastNoticeTitle || 'No new notices'
                        : 'New Device Sign-in Verified 🛡️'}
                    </p>
                  </div>
                </div>
                {USE_MESSAGE_API ? (
                  (sec?.unreadCount ?? 0) > 0 ? (
                    <span className="text-[10px] font-black px-1.5 py-0.5 rounded-full bg-primary text-white shrink-0">
                      {sec.unreadCount}
                    </span>
                  ) : (
                    <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                  )
                ) : (
                  <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                )}
              </div>

              {/* Official 4: New Followers */}
              <div
                onClick={() => setActiveNoticeCategory('New Followers')}
                className="p-3.5 rounded-2xl bg-gradient-to-r from-purple-50 to-indigo-50/50 border border-purple-200/80 hover:border-purple-300 transition-all cursor-pointer flex items-center justify-between"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center shrink-0 shadow-xs">
                    <UserPlus className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-xs font-black text-purple-950 truncate">New Followers</h3>
                    <p className="text-[11px] text-purple-800/80 truncate">
                      {USE_MESSAGE_API
                        ? fol?.lastNoticeTitle || 'No new notices'
                        : '24 New Followers This Morning 💖'}
                    </p>
                  </div>
                </div>
                {USE_MESSAGE_API ? (
                  (fol?.unreadCount ?? 0) > 0 ? (
                    <span className="text-[10px] font-black px-1.5 py-0.5 rounded-full bg-primary text-white shrink-0">
                      {fol.unreadCount}
                    </span>
                  ) : (
                    <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                  )
                ) : (
                  <span className="text-[10px] font-black px-1.5 py-0.5 rounded-full bg-primary text-white shrink-0">
                    24
                  </span>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* 4. DIRECT CHAT CONVERSATIONS */}
      <div className="p-4 rounded-3xl bg-surface border border-divider shadow-xs space-y-2">
        <div className="flex items-center justify-between px-1">
          <span className="text-[11px] font-extrabold text-textSecondary uppercase tracking-wider">
            Direct Chats ({filteredChats.length})
          </span>
          <span className="text-[11px] text-textSecondary">Tap conversation to chat</span>
        </div>

        {loadError && (
          <div className="p-3 bg-danger/10 border border-danger/30 text-danger text-xs rounded-xl flex items-center justify-between" data-testid="message-error-state">
            <span>{loadError}</span>
            <button
              onClick={() => {
                setLoadError(null);
                loadApiConversations();
              }}
              className="font-bold underline cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {isLoading && filteredChats.length === 0 ? (
          <div className="py-8 text-center text-xs text-textSecondary" data-testid="message-loading-state">Loading conversations...</div>
        ) : filteredChats.length === 0 ? (
          <div className="py-8 text-center text-xs text-textSecondary" data-testid="message-empty-state">
            {searchQuery.trim() ? 'No matching chat conversations found' : 'No conversations yet'}
          </div>
        ) : (
          <div className="divide-y divide-divider">
            {filteredChats.map((chat) => (
              <div
                key={chat.threadId}
                onClick={() => handleSelectChat(chat.threadId)}
                className="flex items-center justify-between p-3.5 rounded-2xl hover:bg-bgPage transition-colors cursor-pointer group select-none gap-3"
                data-testid={`inbox-thread-${chat.threadId}`}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="relative shrink-0">
                    <img
                      src={chat.peerAvatar}
                      alt={chat.peerNickname}
                      className="w-12 h-12 rounded-full object-cover ring-1 ring-divider"
                    />
                    {chat.isOnline && (
                      <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-surface" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs sm:text-sm font-bold text-textPrimary group-hover:text-primary transition-colors truncate">
                        {chat.peerNickname}
                      </h3>
                      <span className="text-[10px] text-textSecondary shrink-0 ml-2">
                        {chat.lastMessageTime}
                      </span>
                    </div>

                    <p className="text-xs text-textSecondary truncate">{chat.lastMessage}</p>
                  </div>
                </div>

                {chat.unreadCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-primary text-white text-[10px] font-black shrink-0">
                    {chat.unreadCount}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 5. NEW CHAT MODAL */}
      {showNewChatModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
          onClick={() => setShowNewChatModal(false)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-gray-900">New Conversation</h3>
              <button
                type="button"
                onClick={() => setShowNewChatModal(false)}
                className="p-1 rounded-full hover:bg-gray-100 text-gray-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-gray-500">Select a broadcaster or friend to message:</p>

            <div className="max-h-60 overflow-y-auto divide-y divide-gray-100">
              {peopleList.map((p) => (
                <div
                  key={p.userId}
                  onClick={() => handleStartChatWithPerson(p)}
                  className="flex items-center justify-between p-2.5 hover:bg-purple-50/50 rounded-xl cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <img src={p.avatarUrl} alt={p.nickname} className="w-8 h-8 rounded-full object-cover" />
                    <span className="text-xs font-bold text-gray-800">{p.nickname}</span>
                  </div>
                  <span className="text-[11px] font-bold text-primary">Chat</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WebMessagePanel;
