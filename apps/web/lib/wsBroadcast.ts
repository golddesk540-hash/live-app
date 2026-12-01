/**
 * KIGIO LIVE — REAL-TIME WEBSOCKET BROADCAST BRIDGE
 * 
 * Bridges confirmed PostgreSQL database commits in Next.js API routes
 * to the real-time WebSocket server on port 4001.
 */

export async function broadcastToWs(event: string, channel: string, data: any): Promise<boolean> {
  const wsPort = process.env.WEBSOCKET_PORT || 4001;
  const endpoint = `http://127.0.0.1:${wsPort}/broadcast`;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1200);

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ event, channel, data }),
      signal: controller.signal,
    });

    clearTimeout(timer);
    return res.ok;
  } catch (_) {
    // Non-blocking best-effort: if WebSocket server is not running or unreachable,
    // the authoritative PostgreSQL database transaction has already succeeded.
    return false;
  }
}

/**
 * Broadcasts a confirmed chat message to live room subscribers
 */
export async function broadcastLiveChatMessage(
  roomId: string,
  roomNumber: string | undefined,
  message: any
): Promise<void> {
  const promises: Promise<boolean>[] = [];
  if (roomId) {
    promises.push(broadcastToWs('ws:chat_message', `live:${roomId}`, message));
  }
  if (roomNumber && roomNumber !== roomId) {
    promises.push(broadcastToWs('ws:chat_message', `live:${roomNumber}`, message));
  }
  await Promise.all(promises).catch(() => {});
}

/**
 * Broadcasts a confirmed virtual gift alert to live room subscribers
 */
export async function broadcastGiftAlertToRoom(
  roomId: string,
  roomNumber: string | undefined,
  payload: any
): Promise<void> {
  const promises: Promise<boolean>[] = [];
  if (roomId) {
    promises.push(broadcastToWs('ws:gift_alert', `live:${roomId}`, payload));
  }
  if (roomNumber && roomNumber !== roomId) {
    promises.push(broadcastToWs('ws:gift_alert', `live:${roomNumber}`, payload));
  }
  await Promise.all(promises).catch(() => {});
}

/**
 * Broadcasts a party seat update to all party room subscribers
 */
export async function broadcastPartySeatsUpdate(roomId: string, seats: any): Promise<void> {
  if (roomId) {
    await broadcastToWs('ws:seat_update', `party:${roomId}`, { roomId, seats }).catch(() => {});
  }
}

/**
 * Broadcasts a party seat request event to party room subscribers
 */
export async function broadcastPartySeatRequestEvent(roomId: string, requestData: any): Promise<void> {
  if (roomId) {
    await broadcastToWs('ws:seat_request', `party:${roomId}`, requestData).catch(() => {});
  }
}

/**
 * Broadcasts a party seat acceptance event to party room subscribers
 */
export async function broadcastPartySeatAcceptedEvent(roomId: string, data: any): Promise<void> {
  if (roomId) {
    await broadcastToWs('ws:seat_accepted', `party:${roomId}`, data).catch(() => {});
  }
}

/**
 * Broadcasts a party seat rejection event to party room subscribers
 */
export async function broadcastPartySeatRejectedEvent(roomId: string, data: any): Promise<void> {
  if (roomId) {
    await broadcastToWs('ws:seat_rejected', `party:${roomId}`, data).catch(() => {});
  }
}

/**
 * Broadcasts a confirmed direct message to conversation subscribers and recipient personal channel
 */
export async function broadcastDirectMessage(
  convId: string,
  recipientId: string,
  message: any
): Promise<void> {
  const promises: Promise<boolean>[] = [];
  if (convId) {
    promises.push(broadcastToWs('ws:dm_message', `dm:${convId}`, message));
  }
  if (recipientId) {
    promises.push(broadcastToWs('ws:dm_message', `user:${recipientId}`, message));
  }
  await Promise.all(promises).catch(() => {});
}

/**
 * Broadcasts ephemeral typing start / stop event to conversation subscribers
 */
export async function broadcastTypingEvent(
  convId: string,
  userId: string,
  nickname: string,
  isTyping: boolean
): Promise<void> {
  if (convId) {
    const event = isTyping ? 'ws:typing_start' : 'ws:typing_stop';
    await broadcastToWs(event, `dm:${convId}`, {
      convId,
      conversationId: convId,
      userId,
      nickname,
    }).catch(() => {});
  }
}

/**
 * Broadcasts authoritative confirmed wallet update to user personal channel
 */
export async function broadcastWalletUpdate(
  userId: string,
  walletData: any
): Promise<void> {
  if (userId) {
    await broadcastToWs('ws:wallet_update', `user:${userId}`, {
      userId,
      wallet: walletData,
      timestamp: new Date().toISOString(),
    }).catch(() => {});
  }
}

/**
 * Broadcasts official system notice to target user channel or all users (global)
 */
export async function broadcastNoticePush(
  notice: any,
  targetUserId?: string | null
): Promise<void> {
  const channel = targetUserId ? `user:${targetUserId}` : 'global';
  await broadcastToWs('ws:notice_push', channel, {
    notice,
    timestamp: new Date().toISOString(),
  }).catch(() => {});
}
