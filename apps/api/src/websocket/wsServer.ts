/**
 * POPO LIVE — REAL-TIME WEBSOCKET SERVER
 * 
 * Production WebSocket server implementing:
 * - Token authentication & automatic disconnect on expiry
 * - Namespaced channel dispatching (live, party, dm, user)
 * - Anti-spam sliding window rate limiting
 * - Live viewer count & party seat broadcasts
 * - Real-time gift alert broadcasting
 * - Direct messaging & typing indicators
 * - User notification push
 */

import { WebSocketServer, WebSocket } from 'ws';
import http from 'http';
import crypto from 'crypto';
import { URL } from 'url';
import { WsAuthService, getDatabasePool } from './wsAuth';
import { WsRateLimiter } from './wsRateLimiter';
import { WsRoomManager } from './wsRoomManager';
import {
  WsInboundMessage,
  WsUserSession,
  WsChatMessage,
  WsGiftAlertPayload,
  WsSeatInfo,
  WsNotificationPayload,
} from './wsTypes';

export interface PopoWsServerOptions {
  port?: number;
  server?: http.Server;
  rateLimitWindowMs?: number;
  rateLimitMaxEvents?: number;
}

export class PopoWebSocketServer {
  private wss: WebSocketServer;
  private httpServer: http.Server | null = null;
  private isExternalServer = false;
  private roomManager: WsRoomManager;
  private rateLimiter: WsRateLimiter;
  private expiryTimers: Map<WebSocket, NodeJS.Timeout> = new Map();
  private typingTimers: Map<string, NodeJS.Timeout> = new Map();
  private socketTypingKeys: Map<WebSocket, Set<string>> = new Map();
  private heartbeatInterval: NodeJS.Timeout | null = null;
  private smsInbox: Array<{
    messageId: string;
    recipient: string;
    sender: string;
    message: string;
    otp: string;
    timestamp: string;
  }> = [];
  private emailInbox: Array<{
    messageId: string;
    to: string;
    subject: string;
    text: string;
    otp: string;
    timestamp: string;
  }> = [];

  constructor(options: PopoWsServerOptions = {}) {
    this.roomManager = new WsRoomManager();
    this.rateLimiter = new WsRateLimiter({
      windowMs: options.rateLimitWindowMs || 3000,
      maxEvents: options.rateLimitMaxEvents || 10,
    });

    if (options.server) {
      this.httpServer = options.server;
      this.isExternalServer = true;
      this.wss = new WebSocketServer({ server: this.httpServer });
    } else {
      this.httpServer = http.createServer((req, res) => {
        this.handleHttpRequest(req, res);
      });
      this.wss = new WebSocketServer({ server: this.httpServer });
      const port = options.port || 4001;
      this.httpServer.listen(port);
    }

    this.setupServer();
  }

  public getRoomManager(): WsRoomManager {
    return this.roomManager;
  }

  public getWss(): WebSocketServer {
    return this.wss;
  }

  public getHttpServer(): http.Server | null {
    return this.httpServer;
  }

  private handleHttpRequest(req: http.IncomingMessage, res: http.ServerResponse): void {
    if (req.method === 'POST' && req.url === '/broadcast') {
      let body = '';
      req.on('data', (chunk) => {
        body += chunk;
      });
      req.on('end', () => {
        try {
          const payload = JSON.parse(body);
          const sentCount = this.handleInternalBroadcast(payload);
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: true, sentCount }));
        } catch (err: any) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: false, error: err.message }));
        }
      });
      return;
    }

    if (req.method === 'GET' && req.url === '/health') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: 'ok', time: new Date().toISOString() }));
      return;
    }

    // -------------------------------------------------------------------------
    // SMS Sandbox Provider Endpoints (Local & Staging Delivery)
    // -------------------------------------------------------------------------
    if (req.method === 'POST' && req.url === '/api/sandbox/sms') {
      const authHeader = req.headers['authorization'];
      const expectedKey = process.env.LOCAL_SMS_API_KEY || 'popo_sms_sandbox_secret_key_2026';
      if (!authHeader || authHeader !== `Bearer ${expectedKey}`) {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ status: 'error', error: 'Unauthorized: Invalid sandbox API key' }));
        return;
      }

      let body = '';
      req.on('data', chunk => body += chunk);
      req.on('end', () => {
        try {
          const payload = JSON.parse(body);
          const { recipient, sender, message } = payload;
          const cleanRecipient = String(recipient || '').replace(/[\s-]/g, '').trim();

          if (!cleanRecipient || !/^\+[1-9]\d{6,14}$/.test(cleanRecipient)) {
            res.writeHead(400, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ status: 'error', error: 'Invalid recipient phone number' }));
            return;
          }

          const otpMatch = String(message || '').match(/\b\d{6}\b/);
          const otp = otpMatch ? otpMatch[0] : '';
          const messageId = `sms_sbx_${crypto.randomUUID()}`;

          this.smsInbox.unshift({
            messageId,
            recipient: cleanRecipient,
            sender: sender || 'PopoLive',
            message: String(message || ''),
            otp,
            timestamp: new Date().toISOString(),
          });

          if (this.smsInbox.length > 100) this.smsInbox.pop();

          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({
            status: 'success',
            message_id: messageId,
            recipient: cleanRecipient,
            provider: 'local_sms_sandbox',
            delivered_at: new Date().toISOString(),
          }));
        } catch (err: any) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ status: 'error', error: err.message }));
        }
      });
      return;
    }

    if (req.method === 'GET' && req.url?.startsWith('/api/sandbox/sms/inbox')) {
      const parsedUrl = new URL(req.url, 'http://localhost');
      const recipient = parsedUrl.searchParams.get('recipient') || parsedUrl.searchParams.get('phone');
      let items = this.smsInbox;
      if (recipient) {
        const raw = recipient.trim();
        const digitsOnly = raw.replace(/\D/g, '');
        items = items.filter(i => {
          const itemDigits = i.recipient.replace(/\D/g, '');
          return itemDigits === digitsOnly;
        });
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: 'success', messages: items }));
      return;
    }

    // -------------------------------------------------------------------------
    // Transactional Email Sandbox Provider Endpoints
    // -------------------------------------------------------------------------
    if (req.method === 'POST' && req.url === '/api/sandbox/email') {
      let body = '';
      req.on('data', chunk => body += chunk);
      req.on('end', () => {
        try {
          const payload = JSON.parse(body);
          const { to, email, subject, text, content } = payload;
          const target = String(to || email || '').trim();
          const rawText = text || (Array.isArray(content) ? content[0]?.value : '') || '';
          const otpMatch = String(rawText || '').match(/\b\d{6}\b/);
          const otp = otpMatch ? otpMatch[0] : '';
          const messageId = `email_sbx_${crypto.randomUUID()}`;

          this.emailInbox.unshift({
            messageId,
            to: target,
            subject: String(subject || ''),
            text: String(rawText || ''),
            otp,
            timestamp: new Date().toISOString(),
          });

          if (this.emailInbox.length > 100) this.emailInbox.pop();

          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({
            status: 'success',
            message_id: messageId,
            to: target,
            provider: 'email_sandbox',
            delivered_at: new Date().toISOString(),
          }));
        } catch (err: any) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ status: 'error', error: err.message }));
        }
      });
      return;
    }

    if (req.method === 'GET' && req.url?.startsWith('/api/sandbox/email/inbox')) {
      const parsedUrl = new URL(req.url, 'http://localhost');
      const email = parsedUrl.searchParams.get('email');
      let items = this.emailInbox;
      if (email) {
        const cleanEmail = email.trim().toLowerCase();
        items = items.filter(i => i.to.toLowerCase() === cleanEmail);
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: 'success', messages: items }));
      return;
    }

    res.writeHead(404);
    res.end();
  }

  private setupServer(): void {
    // 30-second heartbeat check to prune dead or hanging connections
    this.heartbeatInterval = setInterval(() => {
      for (const client of this.wss.clients) {
        if ((client as any).isAlive === false) {
          client.terminate();
          continue;
        }
        (client as any).isAlive = false;
        client.ping();
      }
    }, 30000);

    this.wss.on('connection', async (socket: WebSocket, req: http.IncomingMessage) => {
      (socket as any).isAlive = true;
      socket.on('pong', () => {
        (socket as any).isAlive = true;
      });

      // 1. Authenticate connection via token in query param, Authorization header, or cookie
      const token = this.extractTokenFromRequest(req);
      if (!token) {
        socket.close(4401, 'Unauthorized: Missing token');
        return;
      }

      const userSession = await WsAuthService.validateToken(token);
      if (!userSession) {
        socket.close(4401, 'Unauthorized: Invalid or expired token');
        return;
      }

      // 2. Register socket with Room Manager (includes multi-device tracking)
      this.roomManager.registerSocket(socket, userSession);

      // 3. Schedule automatic disconnect on token expiration
      this.scheduleTokenExpiryDisconnect(socket, userSession);

      // 4. Send authentication confirmation
      this.sendToSocket(socket, 'ws:authenticated', {
        userId: userSession.userId,
        poppoId: userSession.poppoId,
        nickname: userSession.nickname,
        avatarUrl: userSession.avatarUrl,
        role: userSession.role,
        isStaff: userSession.isStaff,
        expiresAt: userSession.expiresAt,
      });

      // 5. Handle inbound messages
      socket.on('message', async (rawMessage: Buffer | string) => {
        await this.handleInboundMessage(socket, rawMessage);
      });

      // 6. Handle socket close / error
      socket.on('close', () => {
        this.handleSocketDisconnect(socket);
      });

      socket.on('error', (err) => {
        this.handleSocketDisconnect(socket);
      });
    });
  }

  private extractTokenFromRequest(req: http.IncomingMessage): string | null {
    try {
      if (req.url) {
        const parsedUrl = new URL(req.url, 'http://localhost');
        const tokenParam =
          parsedUrl.searchParams.get('token') ||
          parsedUrl.searchParams.get('session_token') ||
          parsedUrl.searchParams.get('sessionToken');
        if (tokenParam) return tokenParam.trim();
      }

      const authHeader = req.headers['authorization'];
      if (authHeader && authHeader.startsWith('Bearer ')) {
        return authHeader.substring(7).trim();
      }

      const cookieHeader = req.headers['cookie'];
      if (cookieHeader) {
        const match =
          cookieHeader.match(/poppo_session=([^;]+)/) ||
          cookieHeader.match(/session_token=([^;]+)/);
        if (match) {
          return decodeURIComponent(match[1]).trim();
        }
      }

      const protocolHeader = req.headers['sec-websocket-protocol'];
      if (protocolHeader) {
        const protocols = protocolHeader.split(',').map((p) => p.trim());
        if (protocols.length > 0 && protocols[0] !== 'vite-hmr') {
          return protocols[0];
        }
      }
    } catch (_) {}
    return null;
  }

  private scheduleTokenExpiryDisconnect(socket: WebSocket, userSession: WsUserSession): void {
    const nowSeconds = Math.floor(Date.now() / 1000);
    const ttlSeconds = userSession.expiresAt - nowSeconds;

    if (ttlSeconds <= 0) {
      socket.close(4403, 'Forbidden: Token has expired');
      return;
    }

    // Schedule disconnect (capped at max 32-bit int ms: ~24.8 days)
    const timeoutMs = Math.min(ttlSeconds * 1000, 2147483647);
    const timer = setTimeout(() => {
      if (socket.readyState === WebSocket.OPEN) {
        this.sendToSocket(socket, 'ws:error', {
          code: 'TOKEN_EXPIRED',
          message: 'Session token has expired. Connection closed.',
        });
        socket.close(4403, 'Forbidden: Token expired');
      }
    }, timeoutMs);

    this.expiryTimers.set(socket, timer);
  }

  private async handleInboundMessage(socket: WebSocket, raw: Buffer | string): Promise<void> {
    let inbound: WsInboundMessage;
    try {
      const text = raw.toString('utf-8');
      inbound = JSON.parse(text);
    } catch (err) {
      this.sendToSocket(socket, 'ws:error', {
        code: 'MALFORMED_PAYLOAD',
        message: 'Payload is not valid JSON.',
      });
      return;
    }

    if (!inbound || !inbound.event || typeof inbound.event !== 'string') {
      this.sendToSocket(socket, 'ws:error', {
        code: 'MALFORMED_PAYLOAD',
        message: 'Missing or invalid event property.',
      });
      return;
    }

    const user = this.roomManager.getUser(socket);
    if (!user) {
      socket.close(4401, 'Unauthorized');
      return;
    }

    // Rate Limiting Check
    if (!this.rateLimiter.checkRateLimit(user.userId)) {
      this.sendToSocket(socket, 'ws:error', {
        code: 'RATE_LIMIT_EXCEEDED',
        message: 'Too many messages sent. Please slow down.',
      });
      return;
    }

    // Event Router
    switch (inbound.event) {
      case 'ws:ping':
        this.sendToSocket(socket, 'ws:pong', {
          timestamp: new Date().toISOString(),
          ...(inbound.data ? { echo: inbound.data } : {}),
        });
        break;

      case 'ws:join_live': {
        const roomId = String(inbound.data?.roomId || '').trim();
        if (!roomId) {
          this.sendToSocket(socket, 'ws:error', { code: 'INVALID_ROOM_ID', message: 'Room ID required' });
          return;
        }
        const count = this.roomManager.joinLiveRoom(socket, roomId);
        // Broadcast updated viewer count to the room
        this.broadcastViewerCount(roomId, count);
        break;
      }

      case 'ws:leave_live': {
        const roomId = String(inbound.data?.roomId || '').trim();
        if (roomId) {
          const count = this.roomManager.leaveLiveRoom(socket, roomId);
          this.broadcastViewerCount(roomId, count);
        }
        break;
      }

      case 'ws:join_party': {
        const roomId = String(inbound.data?.roomId || '').trim();
        if (!roomId) {
          this.sendToSocket(socket, 'ws:error', { code: 'INVALID_ROOM_ID', message: 'Party room ID required' });
          return;
        }
        this.roomManager.joinPartyRoom(socket, roomId);
        // Send initial seats to joining client
        const seats = this.roomManager.getPartySeats(roomId);
        this.sendToSocket(socket, 'ws:seat_update', { roomId, seats });
        break;
      }

      case 'ws:leave_party': {
        const roomId = String(inbound.data?.roomId || '').trim();
        if (roomId) {
          this.roomManager.leavePartyRoom(socket, roomId);
        }
        break;
      }

      case 'ws:join_dm': {
        const convId = String(inbound.data?.convId || '').trim();
        if (!convId) {
          this.sendToSocket(socket, 'ws:error', { code: 'INVALID_CONV_ID', message: 'Conversation ID required' });
          return;
        }
        const joined = await this.roomManager.joinDmConversation(socket, convId);
        if (!joined) {
          this.sendToSocket(socket, 'ws:error', {
            code: 'NOT_CONVERSATION_MEMBER',
            message: 'You are not a member of this conversation.',
          });
        }
        break;
      }

      case 'ws:typing': {
        const convId = String(inbound.data?.convId || inbound.data?.conversationId || '').trim();
        const isTyping = Boolean(inbound.data?.isTyping ?? true);
        if (!convId) {
          this.sendToSocket(socket, 'ws:error', { code: 'INVALID_CONV_ID', message: 'Conversation ID required' });
          return;
        }

        const isMember = await this.roomManager.isUserConversationMember(convId, user.userId);
        if (!isMember) {
          this.sendToSocket(socket, 'ws:error', {
            code: 'NOT_CONVERSATION_MEMBER',
            message: 'Forbidden: You do not belong to this conversation.',
          });
          return;
        }

        const typingKey = `${convId}:${user.userId}`;

        // Clear existing timer if any
        const existingTimer = this.typingTimers.get(typingKey);
        if (existingTimer) {
          clearTimeout(existingTimer);
          this.typingTimers.delete(typingKey);
        }

        if (isTyping) {
          // Record key for disconnect cleanup
          if (!this.socketTypingKeys.has(socket)) {
            this.socketTypingKeys.set(socket, new Set());
          }
          this.socketTypingKeys.get(socket)!.add(typingKey);

          const typingPayload = {
            convId,
            conversationId: convId,
            userId: user.userId,
            nickname: user.nickname,
          };

          // Broadcast typing_start to conversation subscribers (excluding sender)
          this.roomManager.broadcastToChannel(`dm:${convId}`, 'ws:typing_start', typingPayload, socket);
          this.roomManager.broadcastToChannel(`conversation:${convId}`, 'ws:typing_start', typingPayload, socket);

          // Set 6-second auto-expiration timer
          const timer = setTimeout(() => {
            this.typingTimers.delete(typingKey);
            const keys = this.socketTypingKeys.get(socket);
            if (keys) keys.delete(typingKey);

            this.roomManager.broadcastToChannel(`dm:${convId}`, 'ws:typing_stop', typingPayload);
            this.roomManager.broadcastToChannel(`conversation:${convId}`, 'ws:typing_stop', typingPayload);
          }, 6000);

          this.typingTimers.set(typingKey, timer);
        } else {
          const keys = this.socketTypingKeys.get(socket);
          if (keys) keys.delete(typingKey);

          const typingStopPayload = {
            convId,
            conversationId: convId,
            userId: user.userId,
            nickname: user.nickname,
          };
          this.roomManager.broadcastToChannel(`dm:${convId}`, 'ws:typing_stop', typingStopPayload, socket);
          this.roomManager.broadcastToChannel(`conversation:${convId}`, 'ws:typing_stop', typingStopPayload, socket);
        }
        break;
      }

      case 'ws:dm_message':
      case 'ws:chat_message': {
        const { channel, roomId, convId, conversationId, messageText, emoji, text, content } = inbound.data || {};
        const rawText = messageText ?? text ?? content ?? '';
        const cleanText = typeof rawText === 'string' ? rawText.trim() : '';
        if (!cleanText && !emoji) {
          this.sendToSocket(socket, 'ws:error', {
            code: 'EMPTY_MESSAGE',
            message: 'Message cannot be empty.',
          });
          return;
        }

        // Target channel resolution
        let targetChannel = channel;
        const resolvedConvId = convId || conversationId || (targetChannel?.startsWith('dm:') ? targetChannel.substring(3) : targetChannel?.startsWith('conversation:') ? targetChannel.substring(13) : null);

        if (!targetChannel) {
          if (roomId) targetChannel = `live:${roomId}`;
          else if (resolvedConvId) targetChannel = `dm:${resolvedConvId}`;
        }

        if (!targetChannel) {
          this.sendToSocket(socket, 'ws:error', { code: 'INVALID_CHANNEL', message: 'No valid channel specified' });
          return;
        }

        // ---------------------------------------------------------------------
        // 1. Direct Message Flow (Persisted before broadcast)
        // ---------------------------------------------------------------------
        if (targetChannel.startsWith('dm:') || targetChannel.startsWith('conversation:') || resolvedConvId || inbound.event === 'ws:dm_message') {
          const cId = resolvedConvId || targetChannel.replace(/^(dm:|conversation:)/, '');
          const isMember = await this.roomManager.isUserConversationMember(cId, user.userId);
          if (!isMember) {
            this.sendToSocket(socket, 'ws:error', {
              code: 'NOT_CONVERSATION_MEMBER',
              message: 'Forbidden: You do not belong to this conversation.',
            });
            return;
          }

          const recipientId = await this.roomManager.getConversationRecipient(cId, user.userId);
          if (!recipientId) {
            this.sendToSocket(socket, 'ws:error', {
              code: 'CONVERSATION_NOT_FOUND',
              message: 'Conversation not found.',
            });
            return;
          }

          const isBlocked = await this.roomManager.isUserBlockedBy(user.userId, recipientId);
          if (isBlocked) {
            this.sendToSocket(socket, 'ws:error', {
              code: 'USER_IS_BLOCKED',
              message: 'You cannot send messages to this user because you have been blocked.',
            });
            return;
          }

          let confirmedId: string = crypto.randomUUID();
          let confirmedCreatedAt = new Date().toISOString();

          try {
            const pool = getDatabasePool();
            const insertDmRes = await pool.query(
              `INSERT INTO popolive.direct_messages (
                id, conversation_id, sender_id, recipient_id, message_text,
                message_type, delivery_status, created_at
              ) VALUES (
                gen_random_uuid(), $1, $2, $3, $4, 'text', 'sent', CURRENT_TIMESTAMP
              ) RETURNING id, created_at`,
              [cId, user.userId, recipientId, cleanText]
            );

            if (insertDmRes.rows.length > 0) {
              confirmedId = String(insertDmRes.rows[0].id);
              confirmedCreatedAt = new Date(insertDmRes.rows[0].created_at).toISOString();
            }

            await pool.query(
              `UPDATE popolive.inbox_conversations
               SET last_message_id = $1::uuid,
                   last_message_text = $2,
                   last_message_sender_id = $3::uuid,
                   last_message_at = CURRENT_TIMESTAMP,
                   unread_count_two = CASE WHEN participant_one_id = $3::uuid THEN unread_count_two + 1 ELSE unread_count_two END,
                   unread_count_one = CASE WHEN participant_two_id = $3::uuid THEN unread_count_one + 1 ELSE unread_count_one END,
                   updated_at = CURRENT_TIMESTAMP
               WHERE id = $4::uuid`,
              [confirmedId, cleanText, user.userId, cId]
            );
          } catch (dbErr: any) {
            console.error('[wsServer] Failed to persist direct message to database:', dbErr);
            this.sendToSocket(socket, 'ws:error', {
              code: 'DM_PERSISTENCE_FAILED',
              message: 'Failed to persist direct message to database.',
            });
            return;
          }

          // Clear any active typing timer and broadcast typing_stop
          const typingKey = `${cId}:${user.userId}`;
          const existingTypingTimer = this.typingTimers.get(typingKey);
          if (existingTypingTimer) {
            clearTimeout(existingTypingTimer);
            this.typingTimers.delete(typingKey);
            const keys = this.socketTypingKeys.get(socket);
            if (keys) keys.delete(typingKey);
            const stopPayload = {
              convId: cId,
              conversationId: cId,
              userId: user.userId,
              nickname: user.nickname,
            };
            this.roomManager.broadcastToChannel(`dm:${cId}`, 'ws:typing_stop', stopPayload);
            this.roomManager.broadcastToChannel(`conversation:${cId}`, 'ws:typing_stop', stopPayload);
          }

          const dmPayload = {
            id: confirmedId,
            conversationId: cId,
            convId: cId,
            channel: `dm:${cId}`,
            senderId: user.userId,
            senderNickname: user.nickname,
            senderAvatar: user.avatarUrl,
            recipientId,
            text: cleanText,
            content: cleanText,
            messageText: cleanText,
            deliveryStatus: 'sent',
            isMe: false,
            createdAt: confirmedCreatedAt,
            timestamp: confirmedCreatedAt,
          };

          // Broadcast to conversation subscribers and recipient's personal user channel
          this.roomManager.broadcastToChannel(`dm:${cId}`, 'ws:dm_message', dmPayload);
          this.roomManager.broadcastToChannel(`conversation:${cId}`, 'ws:dm_message', dmPayload);
          this.roomManager.broadcastToChannel(`dm:${cId}`, 'ws:chat_message', dmPayload);
          this.roomManager.broadcastToChannel(`user:${recipientId}`, 'ws:dm_message', dmPayload);

          // Echo confirmation back to sender
          this.sendToSocket(socket, 'ws:dm_message', { ...dmPayload, isMe: true });
          break;
        }

        // ---------------------------------------------------------------------
        // 2. Live Broadcast Room Chat Flow
        // ---------------------------------------------------------------------
        let confirmedId: string = crypto.randomUUID();
        let confirmedCreatedAt = new Date().toISOString();
        let senderRole = user.role;

        if (targetChannel.startsWith('live:')) {
          const lRoomId = roomId || targetChannel.substring(5);
          try {
            const pool = getDatabasePool();
            const roomRes = await pool.query(
              `SELECT id, room_number, host_id, status, is_live
               FROM popolive.live_rooms
               WHERE (id::text = $1 OR room_number = $1)
               LIMIT 1`,
              [lRoomId]
            );

            if (roomRes.rows.length === 0) {
              this.sendToSocket(socket, 'ws:error', {
                code: 'ROOM_NOT_FOUND',
                message: 'Live room not found.',
              });
              return;
            }

            const liveRoom = roomRes.rows[0];
            if (liveRoom.status !== 'live' || !liveRoom.is_live) {
              this.sendToSocket(socket, 'ws:error', {
                code: 'ROOM_ENDED',
                message: 'Cannot send messages to an ended live broadcast.',
              });
              return;
            }

            senderRole =
              liveRoom.host_id === user.userId
                ? 'host'
                : user.isStaff || user.role === 'admin' || user.role === 'staff'
                ? 'staff'
                : 'viewer';

            const insertRes = await pool.query(
              `INSERT INTO popolive.live_room_chat_messages (
                id, room_id, sender_id, sender_nickname, sender_avatar_url, sender_role,
                content, message_type, is_pinned, is_deleted, created_at
              ) VALUES (
                gen_random_uuid(), $1, $2, $3, $4, $5, $6, 'text', false, false, CURRENT_TIMESTAMP
              ) RETURNING id, created_at`,
              [
                liveRoom.id,
                user.userId,
                user.nickname,
                user.avatarUrl,
                senderRole,
                cleanText,
              ]
            );

            if (insertRes.rows.length > 0) {
              confirmedId = String(insertRes.rows[0].id);
              confirmedCreatedAt = new Date(insertRes.rows[0].created_at).toISOString();
            }
          } catch (dbErr: any) {
            console.error('[wsServer] Failed to persist chat message to database:', dbErr);
            this.sendToSocket(socket, 'ws:error', {
              code: 'CHAT_PERSISTENCE_FAILED',
              message: 'Failed to persist message to database.',
            });
            return;
          }
        }

        const msgPayload: WsChatMessage = {
          id: confirmedId,
          channel: targetChannel,
          roomId,
          convId,
          senderId: user.userId,
          senderNickname: user.nickname,
          senderAvatar: user.avatarUrl,
          senderRole,
          messageText: cleanText,
          emoji,
          createdAt: confirmedCreatedAt,
        };

        this.roomManager.broadcastToChannel(targetChannel, 'ws:chat_message', msgPayload);
        break;
      }

      default:
        this.sendToSocket(socket, 'ws:error', {
          code: 'UNKNOWN_EVENT',
          message: `Event '${inbound.event}' is not supported.`,
        });
        break;
    }
  }

  private handleSocketDisconnect(socket: WebSocket): void {
    const timer = this.expiryTimers.get(socket);
    if (timer) {
      clearTimeout(timer);
      this.expiryTimers.delete(socket);
    }

    const user = this.roomManager.getUser(socket);

    // Clean up any active typing states for this socket
    const tKeys = this.socketTypingKeys.get(socket);
    if (tKeys) {
      for (const tKey of tKeys) {
        const tTimer = this.typingTimers.get(tKey);
        if (tTimer) {
          clearTimeout(tTimer);
          this.typingTimers.delete(tKey);
        }
        const [convId] = tKey.split(':');
        if (convId && user) {
          const payload = {
            convId,
            conversationId: convId,
            userId: user.userId,
            nickname: user.nickname,
          };
          this.roomManager.broadcastToChannel(`dm:${convId}`, 'ws:typing_stop', payload);
          this.roomManager.broadcastToChannel(`conversation:${convId}`, 'ws:typing_stop', payload);
        }
      }
      this.socketTypingKeys.delete(socket);
    }

    const { affectedLiveRooms } = this.roomManager.unregisterSocket(socket);

    // Broadcast decremented viewer counts for affected live rooms
    for (const roomId of affectedLiveRooms) {
      const count = this.roomManager.getViewerCount(roomId);
      this.broadcastViewerCount(roomId, count);
    }
  }

  private sendToSocket(socket: WebSocket, event: any, data: any): void {
    if (socket.readyState === WebSocket.OPEN) {
      socket.send(
        JSON.stringify({
          event,
          data,
          timestamp: new Date().toISOString(),
        })
      );
    }
  }

  // ---------------------------------------------------------------------------
  // PUBLIC SERVER BROADCAST API
  // ---------------------------------------------------------------------------

  public broadcastToLiveRoom(roomId: string, message: Partial<WsChatMessage>): void {
    const fullMessage: WsChatMessage = {
      id: message.id || crypto.randomUUID(),
      channel: `live:${roomId}`,
      roomId,
      senderId: message.senderId || 'system',
      senderNickname: message.senderNickname || 'Host',
      senderAvatar: message.senderAvatar || '/avatars/default.png',
      senderRole: message.senderRole || 'viewer',
      messageText: message.messageText || '',
      emoji: message.emoji,
      createdAt: message.createdAt || new Date().toISOString(),
    };
    this.roomManager.broadcastToChannel(`live:${roomId}`, 'ws:chat_message', fullMessage);
  }

  public broadcastGiftAlert(
    roomId: string,
    gift: any,
    sender: any,
    hostShare: number,
    roomNumber?: string
  ): void {
    const payload: WsGiftAlertPayload = {
      roomId,
      gift: {
        id: gift.id || 'gift_default',
        name: gift.name || 'Virtual Gift',
        coins: Number(gift.coins) || 10,
        icon: gift.icon,
        imageUrl: gift.imageUrl,
        animationUrl: gift.animationUrl,
      },
      sender: {
        id: sender.id,
        nickname: sender.nickname || 'Supporter',
        avatar: sender.avatar || '/avatars/default.png',
        poppoId: sender.poppoId,
        vipBadge: sender.vipBadge,
      },
      hostShare,
      roomNumber,
      timestamp: new Date().toISOString(),
    };
    this.roomManager.broadcastToChannel(`live:${roomId}`, 'ws:gift_alert', payload);
  }

  public broadcastViewerCount(roomId: string, count: number): void {
    this.roomManager.broadcastToChannel(`live:${roomId}`, 'ws:viewer_count', { roomId, count });
  }

  public broadcastPartySeats(roomId: string, seats: WsSeatInfo[]): void {
    this.roomManager.broadcastToChannel(`party:${roomId}`, 'ws:seat_update', { roomId, seats });
  }

  public broadcastSeatRequest(roomId: string, requestData: any): void {
    this.roomManager.broadcastToChannel(`party:${roomId}`, 'ws:seat_request', requestData);
  }

  public broadcastSeatAccepted(roomId: string, data: any): void {
    this.roomManager.broadcastToChannel(`party:${roomId}`, 'ws:seat_accepted', data);
  }

  public broadcastSeatRejected(roomId: string, data: any): void {
    this.roomManager.broadcastToChannel(`party:${roomId}`, 'ws:seat_rejected', data);
  }

  public pushNotification(userId: string, type: string, payload: any): void {
    const notif: WsNotificationPayload = {
      type,
      payload,
      timestamp: new Date().toISOString(),
    };
    this.roomManager.broadcastToChannel(`user:${userId}`, 'ws:notification', notif);
  }

  public broadcastDirectMessage(convId: string, recipientId: string, message: any): void {
    this.roomManager.broadcastToChannel(`dm:${convId}`, 'ws:dm_message', message);
    this.roomManager.broadcastToChannel(`conversation:${convId}`, 'ws:dm_message', message);
    if (recipientId) {
      this.roomManager.broadcastToChannel(`user:${recipientId}`, 'ws:dm_message', message);
    }
  }

  public pushNotice(notice: any, targetUserId?: string | null): void {
    const channel = targetUserId ? `user:${targetUserId}` : 'global';
    this.roomManager.broadcastToChannel(channel, 'ws:notice_push', {
      notice,
      timestamp: new Date().toISOString(),
    });
  }

  public pushWalletUpdate(userId: string, wallet: any): void {
    this.roomManager.broadcastToChannel(`user:${userId}`, 'ws:wallet_update', {
      userId,
      wallet,
      timestamp: new Date().toISOString(),
    });
  }

  public handleInternalBroadcast(payload: any): number {
    const { event, channel, data } = payload || {};
    if (!event || !channel) return 0;

    switch (event) {
      case 'ws:chat_message':
        return this.roomManager.broadcastToChannel(channel, 'ws:chat_message', data);
      case 'ws:dm_message': {
        let sent = this.roomManager.broadcastToChannel(channel, 'ws:dm_message', data);
        if (channel.startsWith('dm:')) {
          sent += this.roomManager.broadcastToChannel(`conversation:${channel.substring(3)}`, 'ws:dm_message', data);
        } else if (channel.startsWith('conversation:')) {
          sent += this.roomManager.broadcastToChannel(`dm:${channel.substring(13)}`, 'ws:dm_message', data);
        }
        if (data?.recipientId) {
          sent += this.roomManager.broadcastToChannel(`user:${data.recipientId}`, 'ws:dm_message', data);
        }
        return sent;
      }
      case 'ws:typing_start':
      case 'ws:typing_stop': {
        let sent = this.roomManager.broadcastToChannel(channel, event, data);
        if (channel.startsWith('dm:')) {
          sent += this.roomManager.broadcastToChannel(`conversation:${channel.substring(3)}`, event, data);
        } else if (channel.startsWith('conversation:')) {
          sent += this.roomManager.broadcastToChannel(`dm:${channel.substring(13)}`, event, data);
        }
        return sent;
      }
      case 'ws:gift_alert':
        return this.roomManager.broadcastToChannel(channel, 'ws:gift_alert', data);
      case 'ws:viewer_count':
        return this.roomManager.broadcastToChannel(channel, 'ws:viewer_count', data);
      case 'ws:seat_update':
        return this.roomManager.broadcastToChannel(channel, 'ws:seat_update', data);
      case 'ws:seat_request':
        return this.roomManager.broadcastToChannel(channel, 'ws:seat_request', data);
      case 'ws:seat_accepted':
        return this.roomManager.broadcastToChannel(channel, 'ws:seat_accepted', data);
      case 'ws:seat_rejected':
        return this.roomManager.broadcastToChannel(channel, 'ws:seat_rejected', data);
      case 'ws:notification':
        return this.roomManager.broadcastToChannel(channel, 'ws:notification', data);
      case 'ws:notice_push':
        return this.roomManager.broadcastToChannel(channel, 'ws:notice_push', data);
      case 'ws:wallet_update':
        return this.roomManager.broadcastToChannel(channel, 'ws:wallet_update', data);
      default:
        return this.roomManager.broadcastToChannel(channel, event, data);
    }
  }

  public close(): Promise<void> {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }

    for (const timer of this.expiryTimers.values()) {
      clearTimeout(timer);
    }
    this.expiryTimers.clear();

    for (const client of this.wss.clients) {
      try {
        client.close(1001, 'Server shutting down');
      } catch (_) {}
    }

    return new Promise((resolve) => {
      this.wss.close(() => {
        if (this.httpServer && !this.isExternalServer) {
          this.httpServer.close(() => {
            resolve();
          });
        } else {
          resolve();
        }
      });
    });
  }
}
