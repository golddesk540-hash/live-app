/**
 * POPO LIVE — REAL-TIME WEBSOCKET PROTOCOL & TYPE DEFINITIONS
 * 
 * Defines channels, client events, server broadcasts, and payload contracts.
 */

export type WsChannelType = 'live' | 'party' | 'dm' | 'user' | 'pk';

export interface WsUserSession {
  userId: string;
  poppoId: string;
  nickname: string;
  avatarUrl: string;
  role: string;
  isStaff?: boolean;
  expiresAt: number; // Unix timestamp in seconds
}

export interface WsChatMessage {
  id: string;
  channel: string;
  roomId?: string;
  convId?: string;
  senderId: string;
  senderNickname: string;
  senderAvatar: string;
  senderRole?: string;
  messageText: string;
  emoji?: string;
  createdAt: string;
}

export interface WsGiftInfo {
  id: string;
  name: string;
  coins: number;
  icon?: string;
  imageUrl?: string;
  animationUrl?: string | null;
}

export interface WsSenderInfo {
  id: string;
  nickname: string;
  avatar: string;
  poppoId?: string;
  vipBadge?: string | null;
}

export interface WsGiftAlertPayload {
  roomId: string;
  gift: WsGiftInfo;
  sender: WsSenderInfo;
  hostShare: number;
  roomNumber?: string;
  timestamp: string;
}

export interface WsSeatInfo {
  seatNumber: number;
  participantId: string | null;
  participantName: string | null;
  participantAvatar: string | null;
  isHost: boolean;
  isMuted: boolean;
  isCameraOn: boolean;
  status: 'available' | 'occupied' | 'locked';
}

export interface WsNotificationPayload {
  type: string;
  title?: string;
  body?: string;
  payload?: any;
  timestamp: string;
}

// Client -> Server Inbound Events
export type WsInboundEventType =
  | 'ws:join_live'
  | 'ws:leave_live'
  | 'ws:join_party'
  | 'ws:leave_party'
  | 'ws:join_dm'
  | 'ws:join_pk'
  | 'ws:leave_pk'
  | 'ws:typing'
  | 'ws:chat_message'
  | 'ws:dm_message'
  | 'ws:ping';

// Server -> Client Outbound Events
export type WsOutboundEventType =
  | 'ws:authenticated'
  | 'ws:chat_message'
  | 'ws:dm_message'
  | 'ws:gift_alert'
  | 'ws:viewer_count'
  | 'ws:seat_update'
  | 'ws:seat_request'
  | 'ws:seat_accepted'
  | 'ws:seat_rejected'
  | 'ws:notification'
  | 'ws:notice_push'
  | 'ws:wallet_update'
  | 'ws:typing_start'
  | 'ws:typing_stop'
  | 'ws:pk_4host_created'
  | 'ws:pk_4host_invited'
  | 'ws:pk_4host_accepted'
  | 'ws:pk_4host_rejected'
  | 'ws:pk_4host_ready'
  | 'ws:pk_4host_started'
  | 'ws:pk_4host_cancelled'
  | 'ws:pk_4host_score_updated'
  | 'ws:pk_4host_completed'
  | 'ws:pong'
  | 'ws:error';

export interface WsInboundMessage {
  event: WsInboundEventType;
  data?: any;
  messageId?: string;
}

export interface WsOutboundMessage<T = any> {
  event: WsOutboundEventType;
  data: T;
  timestamp: string;
}
