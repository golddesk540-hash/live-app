/**
 * =============================================================================
 * KIGIO LIVE — FULL PARITY PHASE F2: PAID 1-TO-1 VIDEO CALL SERVICE
 * Master Plan Reference: POPO-LIVE-FULL-PARITY-PLAN.pdf (Page 3 — F2)
 *
 * Core Capabilities:
 *  1. Rate Card Retrieval: host-specific or tier-based rates (standard: 60 coins/min).
 *  2. Wallet Pre-flight Check: rejects caller if balance < 1 min rate (INSUFFICIENT_COINS).
 *  3. Session Lifecycle: start, connect, heartbeat, end with PostgreSQL persistence.
 *  4. Atomic Per-Accepted-Minute Billing: deductions from user_wallets + coin_transactions
 *     and 70% host earnings points credited into points_transactions ledger.
 *  5. Anti-Fraud & Idempotency: duplicate request shielding, interval unique constraints.
 * =============================================================================
 */

import crypto from 'crypto';
import { query, withTransaction } from '@/lib/db';
import {
  ensureWalletLocked,
  getFinanceRules,
  deductCoinsInTx,
  calculateHostShare,
  mapWalletRow,
  emitWalletRealtimeEvent,
} from '@/lib/wallet';
import { generateAgoraRtcToken, isRealMediaForced } from '@/lib/agora';
import { broadcastCallEvent } from '@/lib/videoCall/videoCallSignaling';
import { generate1v1VideoCallToken } from '@/lib/videoCall/videoCallAgora';

export interface VideoCallRate {
  id: string;
  rateId: string;
  tierName: string;
  hostUserId?: string | null;
  coinsPerMinute: number;
  hostSharePercent: number;
  isActive: boolean;
  description?: string;
  supportedIntervals: number[]; // e.g. [60] seconds
}

export interface VideoCallSession {
  id: string;
  sessionId: string;
  callerId: string;
  receiverId: string;
  rateId?: string | null;
  coinsPerMinute: number;
  hostSharePercent: number;
  status:
    | 'requesting'
    | 'initiated'
    | 'ringing'
    | 'accepted'
    | 'connected'
    | 'ended'
    | 'rejected'
    | 'cancelled'
    | 'failed'
    | 'timed_out'
    | 'missed'
    | 'insufficient_coins';
  mediaState?: 'disconnected' | 'connecting' | 'connected';
  callerUid?: number;
  receiverUid?: number;
  reconnectCount?: number;
  channelName: string;
  callerToken?: string | null;
  receiverToken?: string | null;
  idempotencyKey?: string | null;
  startedAt: string;
  connectedAt?: string | null;
  lastHeartbeatAt?: string | null;
  endedAt?: string | null;
  durationSeconds: number;
  billedMinutes: number;
  totalCoinsCharged: number;
  totalHostPointsEarned: number;
  endReason?: string | null;
  metadata?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface VideoCallCharge {
  id: string;
  chargeId: string;
  sessionId: string;
  userId: string;
  receiverId: string;
  minuteIndex: number;
  coinsCharged: number;
  hostPointsCredited: number;
  coinTransactionId?: string;
  pointsTransactionId?: string;
  idempotencyKey: string;
  createdAt: string;
}

function mapRateRow(row: any): VideoCallRate {
  return {
    id: row.id,
    rateId: row.rate_id,
    tierName: row.tier_name,
    hostUserId: row.host_user_id || null,
    coinsPerMinute: parseInt(String(row.coins_per_minute), 10),
    hostSharePercent: parseFloat(String(row.host_share_percent)),
    isActive: Boolean(row.is_active),
    description: row.description || undefined,
    supportedIntervals: [60],
  };
}

function mapSessionRow(row: any): VideoCallSession {
  return {
    id: row.id,
    sessionId: row.session_id,
    callerId: row.caller_id,
    receiverId: row.receiver_id,
    rateId: row.rate_id || null,
    coinsPerMinute: parseInt(String(row.coins_per_minute), 10),
    hostSharePercent: parseFloat(String(row.host_share_percent)),
    status: row.status,
    mediaState: row.media_state || 'disconnected',
    callerUid: row.caller_uid ? parseInt(String(row.caller_uid), 10) : undefined,
    receiverUid: row.receiver_uid ? parseInt(String(row.receiver_uid), 10) : undefined,
    reconnectCount: parseInt(String(row.reconnect_count || 0), 10),
    channelName: row.channel_name,
    callerToken: row.caller_token || null,
    receiverToken: row.receiver_token || null,
    idempotencyKey: row.idempotency_key || null,
    startedAt: row.started_at ? new Date(row.started_at).toISOString() : new Date().toISOString(),
    connectedAt: row.connected_at ? new Date(row.connected_at).toISOString() : null,
    lastHeartbeatAt: row.last_heartbeat_at ? new Date(row.last_heartbeat_at).toISOString() : null,
    endedAt: row.ended_at ? new Date(row.ended_at).toISOString() : null,
    durationSeconds: parseInt(String(row.duration_seconds || 0), 10),
    billedMinutes: parseInt(String(row.billed_minutes || 0), 10),
    totalCoinsCharged: parseInt(String(row.total_coins_charged || 0), 10),
    totalHostPointsEarned: parseInt(String(row.total_host_points_earned || 0), 10),
    endReason: row.end_reason || null,
    metadata: row.metadata || {},
    createdAt: row.created_at ? new Date(row.created_at).toISOString() : new Date().toISOString(),
    updatedAt: row.updated_at ? new Date(row.updated_at).toISOString() : new Date().toISOString(),
  };
}

// -----------------------------------------------------------------------------
// 1. RATE CARD RETRIEVAL
// -----------------------------------------------------------------------------

/**
 * Retrieves all active video call rates, or rates matching a tier / host filter.
 */
export async function getVideoCallRates(filters?: {
  tierName?: string;
  hostUserId?: string;
}): Promise<VideoCallRate[]> {
  let queryText = `SELECT * FROM popolive.video_call_rates WHERE is_active = true`;
  const params: any[] = [];

  if (filters?.hostUserId) {
    params.push(filters.hostUserId);
    queryText += ` AND host_user_id = $${params.length}`;
  } else if (filters?.tierName) {
    params.push(filters.tierName);
    queryText += ` AND tier_name = $${params.length} AND host_user_id IS NULL`;
  }

  queryText += ` ORDER BY coins_per_minute ASC`;

  const rows = await query(queryText, params);
  return rows.map(mapRateRow);
}

/**
 * Resolves the active rate for a given host or falls back to standard tier.
 */
export async function getActiveRateForHost(hostUserId?: string): Promise<VideoCallRate> {
  if (hostUserId) {
    const hostRates = await query(
      `SELECT * FROM popolive.video_call_rates WHERE host_user_id = $1 AND is_active = true LIMIT 1;`,
      [hostUserId]
    );
    if (hostRates.length > 0) {
      return mapRateRow(hostRates[0]);
    }
  }

  // Fallback to standard tier in database
  const standardRates = await query(
    `SELECT * FROM popolive.video_call_rates WHERE tier_name = 'standard' AND is_active = true LIMIT 1;`
  );
  if (standardRates.length > 0) {
    return mapRateRow(standardRates[0]);
  }

  // Safe default fallback if DB has no seed
  return {
    id: 'rate_standard_fallback',
    rateId: 'rate_standard_60',
    tierName: 'standard',
    coinsPerMinute: 60,
    hostSharePercent: 70.0,
    isActive: true,
    description: 'Standard 60 coins/min default',
    supportedIntervals: [60],
  };
}

// -----------------------------------------------------------------------------
// 2. SESSION START & PRE-FLIGHT VALIDATION
// -----------------------------------------------------------------------------

export interface StartVideoCallResult {
  success: boolean;
  code?: string;
  error?: string;
  session?: VideoCallSession;
  rate?: VideoCallRate;
  callerToken?: string | null;
  receiverToken?: string | null;
  requiredCoins?: number;
  availableCoins?: number;
  isDuplicate?: boolean;
}

/**
 * Starts a video call session.
 * Enforces:
 *  - Receiver existence and active status.
 *  - Caller != Receiver.
 *  - Caller has enough coins for at least 1 minute.
 *  - Receiver availability (not currently in a live call).
 *  - Duplicate request prevention via idempotencyKey.
 */
export async function startVideoCallSession(params: {
  callerId: string;
  receiverId: string;
  tierName?: string;
  idempotencyKey?: string;
}): Promise<StartVideoCallResult> {
  const { callerId, receiverId, tierName, idempotencyKey } = params;

  if (!callerId) {
    return { success: false, code: 'UNAUTHORIZED', error: 'Caller ID is required.' };
  }
  if (!receiverId) {
    return { success: false, code: 'INVALID_RECEIVER', error: 'Receiver ID is required.' };
  }
  if (callerId === receiverId) {
    return { success: false, code: 'INVALID_RECEIVER', error: 'Cannot start a video call with yourself.' };
  }

  // 1. Check idempotency: return existing active session if duplicate
  if (idempotencyKey) {
    const existing = await query(
      `SELECT * FROM popolive.video_call_sessions WHERE idempotency_key = $1 LIMIT 1;`,
      [idempotencyKey]
    );
    if (existing.length > 0) {
      const session = mapSessionRow(existing[0]);
      return {
        success: true,
        isDuplicate: true,
        session,
        callerToken: session.callerToken,
        receiverToken: session.receiverToken,
      };
    }
  }

  // 2. Validate receiver exists in PostgreSQL and is active
  const receiverRows = await query(
    `SELECT id, nickname, status FROM popolive.users WHERE id::text = $1 OR poppo_id = $1 LIMIT 1;`,
    [receiverId]
  );
  if (receiverRows.length === 0) {
    return { success: false, code: 'INVALID_RECEIVER', error: 'Target user does not exist.' };
  }
  const receiverUser = receiverRows[0];
  if (receiverUser.status === 'banned' || receiverUser.status === 'suspended') {
    return { success: false, code: 'INVALID_RECEIVER', error: 'Target user is not available for video calls.' };
  }

  // 3. Resolve rate card for receiver
  const rate = await getActiveRateForHost(String(receiverUser.id));
  const coinsRequiredForMinute1 = rate.coinsPerMinute;

  // 4. Pre-flight check: caller wallet balance must be >= 1 minute rate
  const walletRows = await query(
    `SELECT coins, is_frozen FROM popolive.user_wallets WHERE user_id = $1;`,
    [callerId]
  );
  const callerCoins = walletRows.length > 0 ? parseInt(String(walletRows[0].coins), 10) : 0;
  const isFrozen = walletRows.length > 0 ? Boolean(walletRows[0].is_frozen) : false;

  if (isFrozen) {
    return { success: false, code: 'WALLET_FROZEN', error: 'Caller wallet is frozen for security review.' };
  }

  if (callerCoins < coinsRequiredForMinute1) {
    return {
      success: false,
      code: 'INSUFFICIENT_COINS',
      error: `Insufficient coins for video call. Requires at least ${coinsRequiredForMinute1} coins for 1 minute, but available balance is ${callerCoins}.`,
      requiredCoins: coinsRequiredForMinute1,
      availableCoins: callerCoins,
    };
  }

  // 5. Check if receiver is already in an active connected call
  const activeCalls = await query(
    `SELECT session_id FROM popolive.video_call_sessions
     WHERE (caller_id = $1 OR receiver_id = $1)
       AND status IN ('connected', 'ringing')
     LIMIT 1;`,
    [String(receiverUser.id)]
  );
  if (activeCalls.length > 0) {
    return {
      success: false,
      code: 'RECEIVER_BUSY',
      error: 'Target user is currently engaged in another call.',
    };
  }

  // 6. Generate Channel Name & Agora Tokens
  const sessionId = `vcs_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
  const channelName = `call_${sessionId}`;

  const callerUid = Math.abs(hashCode(callerId)) % 100000000 + 1;
  const receiverUid = Math.abs(hashCode(String(receiverUser.id))) % 100000000 + 1;

  const callerAgora = generateAgoraRtcToken({
    channelName,
    uid: callerUid,
    role: 'publisher',
    expireTimeInSeconds: 7200,
  });

  const receiverAgora = generateAgoraRtcToken({
    channelName,
    uid: receiverUid,
    role: 'publisher',
    expireTimeInSeconds: 7200,
  });

  const callerToken = callerAgora.tokenResult?.token || `preview_tok_${callerId}`;
  const receiverToken = receiverAgora.tokenResult?.token || `preview_tok_${receiverUser.id}`;

  // 7. Persist session in PostgreSQL
  const insertRows = await query(
    `INSERT INTO popolive.video_call_sessions (
       session_id, caller_id, receiver_id, rate_id, coins_per_minute,
       host_share_percent, status, channel_name, caller_token, receiver_token,
       caller_uid, receiver_uid, media_state, idempotency_key, started_at
     ) VALUES ($1, $2, $3, $4, $5, $6, 'requesting', $7, $8, $9, $10, $11, 'disconnected', $12, NOW())
     RETURNING *;`,
    [
      sessionId,
      callerId,
      String(receiverUser.id),
      rate.id.startsWith('rate_standard_fallback') ? null : rate.id,
      rate.coinsPerMinute,
      rate.hostSharePercent,
      channelName,
      callerToken,
      receiverToken,
      callerUid,
      receiverUid,
      idempotencyKey || null,
    ]
  );

  const session = mapSessionRow(insertRows[0]);

  // Query caller profile for signaling
  const callerRows = await query(
    `SELECT nickname, avatar_url, poppo_id FROM popolive.users WHERE id = $1 LIMIT 1;`,
    [callerId]
  );
  const callerProfile = callerRows[0] || {};

  // Broadcast real-time call:incoming event to receiver
  await broadcastCallEvent('call:incoming', {
    sessionId,
    callerId,
    receiverId: String(receiverUser.id),
    status: 'requesting',
    callerNickname: callerProfile.nickname || 'Kigio User',
    callerAvatarUrl: callerProfile.avatar_url || '/avatars/default.png',
    callerPoppoId: callerProfile.poppo_id,
    rate: {
      coinsPerMinute: rate.coinsPerMinute,
      tierName: rate.tierName,
    },
    channelName,
    agoraUid: receiverUid,
    timestamp: new Date().toISOString(),
  });

  return {
    success: true,
    session,
    rate,
    callerToken,
    receiverToken,
    requiredCoins: coinsRequiredForMinute1,
    availableCoins: callerCoins,
  };
}

// -----------------------------------------------------------------------------
// 3. ATOMIC BILLING HELPER (In-Transaction Per-Minute Ledger Deduction & Points)
// -----------------------------------------------------------------------------

async function billMinuteInTx(
  client: any,
  session: VideoCallSession,
  minuteIndex: number
): Promise<{
  success: boolean;
  code?: string;
  error?: string;
  chargeId?: string;
  coinsCharged: number;
  hostPointsCredited: number;
  coinTxId?: string;
  pointsTxId?: string;
}> {
  const idempotencyKey = `vcc_${session.sessionId}_min_${minuteIndex}`;

  // Check if minute was already charged
  const existingCharge = (
    await client.query(
      `SELECT * FROM popolive.video_call_charges WHERE idempotency_key = $1 LIMIT 1;`,
      [idempotencyKey]
    )
  ).rows;
  if (existingCharge.length > 0) {
    const row = existingCharge[0];
    return {
      success: true,
      chargeId: row.charge_id,
      coinsCharged: parseInt(String(row.coins_charged), 10),
      hostPointsCredited: parseInt(String(row.host_points_credited), 10),
      coinTxId: row.coin_transaction_id,
      pointsTxId: row.points_transaction_id,
    };
  }

  const rules = await getFinanceRules(client);
  const amount = session.coinsPerMinute;

  // 1. Deterministic wallet locking (caller first, then receiver)
  const orderedIds = Array.from(new Set([session.callerId, session.receiverId])).sort();
  const lockedWallets: Record<string, any> = {};
  for (const uid of orderedIds) {
    lockedWallets[uid] = await ensureWalletLocked(client, uid, rules);
  }

  const callerWallet = lockedWallets[session.callerId];
  const receiverWallet = lockedWallets[session.receiverId];

  if (callerWallet.is_frozen) {
    return { success: false, code: 'WALLET_FROZEN', error: 'Caller wallet is frozen.', coinsCharged: 0, hostPointsCredited: 0 };
  }

  const callerPrevCoins = parseInt(String(callerWallet.coins), 10);
  if (callerPrevCoins < amount) {
    return {
      success: false,
      code: 'INSUFFICIENT_COINS',
      error: `Caller has insufficient coins for minute ${minuteIndex}. Required: ${amount}, available: ${callerPrevCoins}.`,
      coinsCharged: 0,
      hostPointsCredited: 0,
    };
  }

  // 2. Deduct coins from caller
  const callerNewCoins = callerPrevCoins - amount;
  await client.query(
    `UPDATE popolive.user_wallets
     SET coins = $1, total_spent_coins = total_spent_coins + $2, updated_at = NOW()
     WHERE user_id = $3;`,
    [callerNewCoins, amount, session.callerId]
  );

  const coinTxId = `TXN_COIN_VC_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
  await client.query(
    `INSERT INTO popolive.coin_transactions (
       transaction_id, wallet_id, user_id, transaction_type, direction, coin_amount,
       previous_balance, new_balance, status, reference_id, idempotency_key, description, metadata, created_by
     ) VALUES ($1, $2, $3, 'feature_spend', 'debit', $4, $5, $6, 'completed', $7, $8, $9, $10::jsonb, 'video_call_billing');`,
    [
      coinTxId,
      callerWallet.wallet_id,
      session.callerId,
      amount,
      callerPrevCoins,
      callerNewCoins,
      session.sessionId,
      `vcall_coin_${session.sessionId}_min_${minuteIndex}`,
      `Video call minute ${minuteIndex} with host ${session.receiverId}`,
      JSON.stringify({ sessionId: session.sessionId, minuteIndex, coinsPerMinute: amount }),
    ]
  );

  // 3. Credit points to host
  const { pointsEarned, sharePercent } = await calculateHostShare(amount, client);
  const hostPrevPoints = parseInt(String(receiverWallet.diamond_points), 10);
  const hostNewPoints = hostPrevPoints + pointsEarned;

  await client.query(
    `UPDATE popolive.user_wallets
     SET diamond_points = $1, total_received_points = total_received_points + $2, updated_at = NOW()
     WHERE user_id = $3;`,
    [hostNewPoints, pointsEarned, session.receiverId]
  );

  const pointsTxId = `TXN_PTS_VC_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
  await client.query(
    `INSERT INTO popolive.points_transactions (
       transaction_id, wallet_id, host_user_id, transaction_type, direction, points_amount,
       source_gift_coins, share_percentage_applied, gift_source, sender_id,
       previous_balance, new_balance, status, reference_id, idempotency_key, description, created_by
     ) VALUES ($1, $2, $3, 'gift_earned', 'credit', $4, $5, $6, '1-to-1 Video Call', $7, $8, $9, 'completed', $10, $11, $12, 'video_call_billing');`,
    [
      pointsTxId,
      receiverWallet.wallet_id,
      session.receiverId,
      pointsEarned,
      amount,
      sharePercent,
      session.callerId,
      hostPrevPoints,
      hostNewPoints,
      session.sessionId,
      `vcall_pts_${session.sessionId}_min_${minuteIndex}`,
      `${sharePercent}% host share from video call minute ${minuteIndex}`,
    ]
  );

  // 4. Create record in video_call_charges
  const chargeId = `vcc_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
  await client.query(
    `INSERT INTO popolive.video_call_charges (
       charge_id, session_id, user_id, receiver_id, minute_index,
       coins_charged, host_points_credited, coin_transaction_id, points_transaction_id, idempotency_key
     ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10);`,
    [
      chargeId,
      session.sessionId,
      session.callerId,
      session.receiverId,
      minuteIndex,
      amount,
      pointsEarned,
      coinTxId,
      pointsTxId,
      idempotencyKey,
    ]
  );

  return {
    success: true,
    chargeId,
    coinsCharged: amount,
    hostPointsCredited: pointsEarned,
    coinTxId,
    pointsTxId,
  };
}

// -----------------------------------------------------------------------------
// 4. CONNECT / ACCEPT VIDEO CALL SESSION
// -----------------------------------------------------------------------------

/**
 * Transitions session to 'connected' and bills Minute 1 atomically.
 */
export async function connectVideoCallSession(params: {
  sessionId: string;
  userId: string;
}): Promise<{
  success: boolean;
  code?: string;
  error?: string;
  session?: VideoCallSession;
}> {
  const { sessionId, userId } = params;

  return withTransaction(async (client) => {
    const sessionRes = await client.query(
      `SELECT * FROM popolive.video_call_sessions WHERE session_id = $1 FOR UPDATE;`,
      [sessionId]
    );
    if (sessionRes.rows.length === 0) {
      return { success: false, code: 'SESSION_NOT_FOUND', error: 'Video call session not found.' };
    }

    const sessionRow = sessionRes.rows[0];
    const session = mapSessionRow(sessionRow);

    if (session.callerId !== userId && session.receiverId !== userId) {
      return { success: false, code: 'UNAUTHORIZED', error: 'You are not a participant in this call.' };
    }

    if (session.status === 'connected') {
      return { success: true, session };
    }

    if (!['requesting', 'initiated', 'ringing', 'accepted'].includes(session.status)) {
      return {
        success: false,
        code: 'SESSION_ALREADY_ENDED',
        error: `Cannot connect session in status: ${session.status}`,
      };
    }

    // Bill Minute 1
    const billRes = await billMinuteInTx(client, session, 1);
    if (!billRes.success) {
      // If caller cannot afford minute 1, mark session as insufficient_coins
      await client.query(
        `UPDATE popolive.video_call_sessions
         SET status = 'insufficient_coins', ended_at = NOW(), end_reason = 'insufficient_coins', updated_at = NOW()
         WHERE session_id = $1;`,
        [sessionId]
      );
      return {
        success: false,
        code: billRes.code || 'INSUFFICIENT_COINS',
        error: billRes.error || 'Caller has insufficient coins to connect the call.',
      };
    }

    // Update session to connected
    const updatedRes = await client.query(
      `UPDATE popolive.video_call_sessions
       SET status = 'connected',
           media_state = 'connected',
           connected_at = NOW(),
           last_heartbeat_at = NOW(),
           duration_seconds = 0,
           billed_minutes = 1,
           total_coins_charged = $1,
           total_host_points_earned = $2,
           updated_at = NOW()
       WHERE session_id = $3
       RETURNING *;`,
      [billRes.coinsCharged, billRes.hostPointsCredited, sessionId]
    );

    const connectedSession = mapSessionRow(updatedRes.rows[0]);

    await broadcastCallEvent('call:media_connected', {
      sessionId,
      callerId: connectedSession.callerId,
      receiverId: connectedSession.receiverId,
      status: 'connected',
      channelName: connectedSession.channelName,
      timestamp: new Date().toISOString(),
    });

    return {
      success: true,
      session: connectedSession,
    };
  });
}

/**
 * Signals that receiver's device is ringing.
 */
export async function ringVideoCallSession(params: {
  sessionId: string;
  userId: string;
}): Promise<{
  success: boolean;
  code?: string;
  error?: string;
  session?: VideoCallSession;
}> {
  const { sessionId, userId } = params;

  return withTransaction(async (client) => {
    const sessionRes = await client.query(
      `SELECT * FROM popolive.video_call_sessions WHERE session_id = $1 FOR UPDATE;`,
      [sessionId]
    );
    if (sessionRes.rows.length === 0) {
      return { success: false, code: 'SESSION_NOT_FOUND', error: 'Video call session not found.' };
    }

    const session = mapSessionRow(sessionRes.rows[0]);
    if (session.receiverId !== userId && session.callerId !== userId) {
      return { success: false, code: 'UNAUTHORIZED', error: 'You are not a participant in this call.' };
    }

    if (session.status !== 'requesting' && session.status !== 'initiated') {
      return { success: true, session };
    }

    const updated = await client.query(
      `UPDATE popolive.video_call_sessions
       SET status = 'ringing', updated_at = NOW()
       WHERE session_id = $1
       RETURNING *;`,
      [sessionId]
    );

    const updatedSession = mapSessionRow(updated.rows[0]);

    await broadcastCallEvent('call:ringing', {
      sessionId,
      callerId: updatedSession.callerId,
      receiverId: updatedSession.receiverId,
      status: 'ringing',
      channelName: updatedSession.channelName,
      timestamp: new Date().toISOString(),
    });

    return { success: true, session: updatedSession };
  });
}

/**
 * Receiver accepts the incoming video call.
 */
export async function acceptVideoCallSession(params: {
  sessionId: string;
  userId: string;
}): Promise<{
  success: boolean;
  code?: string;
  error?: string;
  session?: VideoCallSession;
}> {
  const { sessionId, userId } = params;

  return withTransaction(async (client) => {
    const sessionRes = await client.query(
      `SELECT * FROM popolive.video_call_sessions WHERE session_id = $1 FOR UPDATE;`,
      [sessionId]
    );
    if (sessionRes.rows.length === 0) {
      return { success: false, code: 'SESSION_NOT_FOUND', error: 'Video call session not found.' };
    }

    const session = mapSessionRow(sessionRes.rows[0]);
    if (session.receiverId !== userId) {
      return { success: false, code: 'UNAUTHORIZED', error: 'Only the receiver can accept this call.' };
    }

    if (session.status === 'accepted' || session.status === 'connected') {
      return { success: true, session };
    }

    if (!['requesting', 'initiated', 'ringing'].includes(session.status)) {
      return {
        success: false,
        code: 'SESSION_ALREADY_ENDED',
        error: `Cannot accept call in status: ${session.status}`,
      };
    }

    const updated = await client.query(
      `UPDATE popolive.video_call_sessions
       SET status = 'accepted', updated_at = NOW()
       WHERE session_id = $1
       RETURNING *;`,
      [sessionId]
    );

    const updatedSession = mapSessionRow(updated.rows[0]);

    await broadcastCallEvent('call:accepted', {
      sessionId,
      callerId: updatedSession.callerId,
      receiverId: updatedSession.receiverId,
      status: 'accepted',
      channelName: updatedSession.channelName,
      timestamp: new Date().toISOString(),
    });

    return { success: true, session: updatedSession };
  });
}

/**
 * Receiver rejects the incoming video call.
 */
export async function rejectVideoCallSession(params: {
  sessionId: string;
  userId: string;
  reason?: string;
}): Promise<{
  success: boolean;
  code?: string;
  error?: string;
  session?: VideoCallSession;
}> {
  const { sessionId, userId, reason = 'receiver_declined' } = params;

  return withTransaction(async (client) => {
    const sessionRes = await client.query(
      `SELECT * FROM popolive.video_call_sessions WHERE session_id = $1 FOR UPDATE;`,
      [sessionId]
    );
    if (sessionRes.rows.length === 0) {
      return { success: false, code: 'SESSION_NOT_FOUND', error: 'Video call session not found.' };
    }

    const session = mapSessionRow(sessionRes.rows[0]);
    if (session.receiverId !== userId) {
      return { success: false, code: 'UNAUTHORIZED', error: 'Only the receiver can reject this call.' };
    }

    if (['rejected', 'ended', 'cancelled', 'timed_out'].includes(session.status)) {
      return { success: true, session };
    }

    const updated = await client.query(
      `UPDATE popolive.video_call_sessions
       SET status = 'rejected', ended_at = NOW(), end_reason = $1, updated_at = NOW()
       WHERE session_id = $2
       RETURNING *;`,
      [reason, sessionId]
    );

    const updatedSession = mapSessionRow(updated.rows[0]);

    await broadcastCallEvent('call:rejected', {
      sessionId,
      callerId: updatedSession.callerId,
      receiverId: updatedSession.receiverId,
      status: 'rejected',
      reason,
      timestamp: new Date().toISOString(),
    });

    return { success: true, session: updatedSession };
  });
}

/**
 * Caller cancels the call before receiver answers.
 */
export async function cancelVideoCallSession(params: {
  sessionId: string;
  userId: string;
  reason?: string;
}): Promise<{
  success: boolean;
  code?: string;
  error?: string;
  session?: VideoCallSession;
}> {
  const { sessionId, userId, reason = 'caller_cancelled' } = params;

  return withTransaction(async (client) => {
    const sessionRes = await client.query(
      `SELECT * FROM popolive.video_call_sessions WHERE session_id = $1 FOR UPDATE;`,
      [sessionId]
    );
    if (sessionRes.rows.length === 0) {
      return { success: false, code: 'SESSION_NOT_FOUND', error: 'Video call session not found.' };
    }

    const session = mapSessionRow(sessionRes.rows[0]);
    if (session.callerId !== userId) {
      return { success: false, code: 'UNAUTHORIZED', error: 'Only the caller can cancel this call.' };
    }

    if (['cancelled', 'ended', 'rejected', 'timed_out'].includes(session.status)) {
      return { success: true, session };
    }

    const updated = await client.query(
      `UPDATE popolive.video_call_sessions
       SET status = 'cancelled', ended_at = NOW(), end_reason = $1, updated_at = NOW()
       WHERE session_id = $2
       RETURNING *;`,
      [reason, sessionId]
    );

    const updatedSession = mapSessionRow(updated.rows[0]);

    await broadcastCallEvent('call:cancelled', {
      sessionId,
      callerId: updatedSession.callerId,
      receiverId: updatedSession.receiverId,
      status: 'cancelled',
      reason,
      timestamp: new Date().toISOString(),
    });

    return { success: true, session: updatedSession };
  });
}

/**
 * Handles unanswered call timeout.
 */
export async function timeoutVideoCallSession(params: {
  sessionId: string;
}): Promise<{
  success: boolean;
  code?: string;
  error?: string;
  session?: VideoCallSession;
}> {
  const { sessionId } = params;

  return withTransaction(async (client) => {
    const sessionRes = await client.query(
      `SELECT * FROM popolive.video_call_sessions WHERE session_id = $1 FOR UPDATE;`,
      [sessionId]
    );
    if (sessionRes.rows.length === 0) {
      return { success: false, code: 'SESSION_NOT_FOUND', error: 'Video call session not found.' };
    }

    const session = mapSessionRow(sessionRes.rows[0]);
    if (session.status === 'connected' || session.status === 'ended') {
      return { success: true, session };
    }

    const updated = await client.query(
      `UPDATE popolive.video_call_sessions
       SET status = 'timed_out', ended_at = NOW(), end_reason = 'unanswered_timeout', updated_at = NOW()
       WHERE session_id = $1
       RETURNING *;`,
      [sessionId]
    );

    const updatedSession = mapSessionRow(updated.rows[0]);

    await broadcastCallEvent('call:timeout', {
      sessionId,
      callerId: updatedSession.callerId,
      receiverId: updatedSession.receiverId,
      status: 'timed_out',
      reason: 'unanswered_timeout',
      timestamp: new Date().toISOString(),
    });

    return { success: true, session: updatedSession };
  });
}

/**
 * Handles client WebRTC Agora media connection confirmation.
 * Connects the call and bills Minute 1 upon verified media establishment.
 */
export async function mediaConnectedVideoCallSession(params: {
  sessionId: string;
  userId: string;
}): Promise<{
  success: boolean;
  code?: string;
  error?: string;
  session?: VideoCallSession;
}> {
  const { sessionId, userId } = params;

  // Delegate to connectVideoCallSession to perform atomic Minute 1 billing
  return connectVideoCallSession({ sessionId, userId });
}

/**
 * Handles media drop or disconnection.
 */
export async function mediaDisconnectedVideoCallSession(params: {
  sessionId: string;
  userId: string;
  reason?: string;
}): Promise<{
  success: boolean;
  code?: string;
  error?: string;
  session?: VideoCallSession;
}> {
  const { sessionId, userId, reason = 'media_drop' } = params;

  const sessionRes = await query(
    `UPDATE popolive.video_call_sessions
     SET media_state = 'disconnected', updated_at = NOW()
     WHERE session_id = $1
     RETURNING *;`,
    [sessionId]
  );
  if (sessionRes.length === 0) {
    return { success: false, code: 'SESSION_NOT_FOUND', error: 'Video call session not found.' };
  }

  const session = mapSessionRow(sessionRes[0]);

  await broadcastCallEvent('call:media_disconnected', {
    sessionId,
    callerId: session.callerId,
    receiverId: session.receiverId,
    status: session.status,
    reason,
    timestamp: new Date().toISOString(),
  });

  return { success: true, session };
}

/**
 * Reconnection handler: Restores media state without duplicate billing.
 */
export async function reconnectVideoCallSession(params: {
  sessionId: string;
  userId: string;
}): Promise<{
  success: boolean;
  code?: string;
  error?: string;
  session?: VideoCallSession;
}> {
  const { sessionId, userId } = params;

  const sessionRes = await query(
    `UPDATE popolive.video_call_sessions
     SET media_state = 'connected',
         reconnect_count = reconnect_count + 1,
         updated_at = NOW()
     WHERE session_id = $1
     RETURNING *;`,
    [sessionId]
  );
  if (sessionRes.length === 0) {
    return { success: false, code: 'SESSION_NOT_FOUND', error: 'Video call session not found.' };
  }

  const session = mapSessionRow(sessionRes[0]);

  await broadcastCallEvent('call:media_connected', {
    sessionId,
    callerId: session.callerId,
    receiverId: session.receiverId,
    status: session.status,
    channelName: session.channelName,
    timestamp: new Date().toISOString(),
  });

  return { success: true, session };
}

// -----------------------------------------------------------------------------
// 5. HEARTBEAT & DURATION PROGRESSION
// -----------------------------------------------------------------------------

/**
 * Tracks active call duration and triggers per-minute billing when duration
 * crosses interval boundaries (e.g. at 60s, minute 2 is charged).
 */
export async function heartbeatVideoCallSession(params: {
  sessionId: string;
  userId: string;
  clientDurationSeconds?: number;
}): Promise<{
  success: boolean;
  code?: string;
  error?: string;
  session?: VideoCallSession;
  durationSeconds?: number;
  billedMinutes?: number;
  totalCoinsCharged?: number;
  callEnded?: boolean;
  reason?: string;
}> {
  const { sessionId, userId, clientDurationSeconds } = params;

  return withTransaction(async (client) => {
    const sessionRes = await client.query(
      `SELECT * FROM popolive.video_call_sessions WHERE session_id = $1 FOR UPDATE;`,
      [sessionId]
    );
    if (sessionRes.rows.length === 0) {
      return { success: false, code: 'SESSION_NOT_FOUND', error: 'Video call session not found.' };
    }

    const session = mapSessionRow(sessionRes.rows[0]);

    if (session.callerId !== userId && session.receiverId !== userId) {
      return { success: false, code: 'UNAUTHORIZED', error: 'You are not a participant in this call.' };
    }

    if (session.status !== 'connected') {
      return {
        success: true,
        callEnded: true,
        reason: session.endReason || session.status,
        session,
        durationSeconds: session.durationSeconds,
        billedMinutes: session.billedMinutes,
        totalCoinsCharged: session.totalCoinsCharged,
      };
    }

    // Calculate actual elapsed duration
    const connectedTime = session.connectedAt ? new Date(session.connectedAt).getTime() : Date.now();
    const serverElapsedSeconds = Math.max(0, Math.floor((Date.now() - connectedTime) / 1000));
    const effectiveDuration =
      typeof clientDurationSeconds === 'number' && clientDurationSeconds > serverElapsedSeconds
        ? clientDurationSeconds
        : serverElapsedSeconds;

    // Target minutes: minute 1 is 0-59s, minute 2 is 60-119s, minute 3 is 120-179s...
    const targetMinutes = Math.floor(effectiveDuration / 60) + 1;
    let currentBilled = session.billedMinutes;
    let totalCoins = session.totalCoinsCharged;
    let totalPoints = session.totalHostPointsEarned;

    if (targetMinutes > currentBilled) {
      for (let minIdx = currentBilled + 1; minIdx <= targetMinutes; minIdx++) {
        const billRes = await billMinuteInTx(client, session, minIdx);
        if (!billRes.success) {
          // Caller ran out of coins: end call immediately!
          await client.query(
            `UPDATE popolive.video_call_sessions
             SET status = 'ended',
                 ended_at = NOW(),
                 duration_seconds = $1,
                 billed_minutes = $2,
                 total_coins_charged = $3,
                 total_host_points_earned = $4,
                 end_reason = 'insufficient_coins',
                 updated_at = NOW()
             WHERE session_id = $5;`,
            [effectiveDuration, currentBilled, totalCoins, totalPoints, sessionId]
          );

          const endedRes = await client.query(
            `SELECT * FROM popolive.video_call_sessions WHERE session_id = $1;`,
            [sessionId]
          );
          return {
            success: true,
            callEnded: true,
            reason: 'insufficient_coins',
            session: mapSessionRow(endedRes.rows[0]),
            durationSeconds: effectiveDuration,
            billedMinutes: currentBilled,
            totalCoinsCharged: totalCoins,
          };
        }

        currentBilled = minIdx;
        totalCoins += billRes.coinsCharged;
        totalPoints += billRes.hostPointsCredited;
      }
    }

    // Update heartbeat timestamp & duration
    const updateRes = await client.query(
      `UPDATE popolive.video_call_sessions
       SET last_heartbeat_at = NOW(),
           duration_seconds = $1,
           billed_minutes = $2,
           total_coins_charged = $3,
           total_host_points_earned = $4,
           updated_at = NOW()
       WHERE session_id = $5
       RETURNING *;`,
      [effectiveDuration, currentBilled, totalCoins, totalPoints, sessionId]
    );

    const updatedSession = mapSessionRow(updateRes.rows[0]);
    return {
      success: true,
      callEnded: false,
      session: updatedSession,
      durationSeconds: effectiveDuration,
      billedMinutes: currentBilled,
      totalCoinsCharged: totalCoins,
    };
  });
}

// -----------------------------------------------------------------------------
// 6. END VIDEO CALL SESSION
// -----------------------------------------------------------------------------

/**
 * Ends a video call session and finalizes billing and duration.
 */
export async function endVideoCallSession(params: {
  sessionId: string;
  userId: string;
  reason?: string;
  clientDurationSeconds?: number;
}): Promise<{
  success: boolean;
  code?: string;
  error?: string;
  session?: VideoCallSession;
  summary?: {
    durationSeconds: number;
    billedMinutes: number;
    totalCoinsCharged: number;
    totalHostPointsEarned: number;
    endReason: string;
  };
}> {
  const { sessionId, userId, reason = 'user_hangup', clientDurationSeconds } = params;

  return withTransaction(async (client) => {
    const sessionRes = await client.query(
      `SELECT * FROM popolive.video_call_sessions WHERE session_id = $1 FOR UPDATE;`,
      [sessionId]
    );
    if (sessionRes.rows.length === 0) {
      return { success: false, code: 'SESSION_NOT_FOUND', error: 'Video call session not found.' };
    }

    const session = mapSessionRow(sessionRes.rows[0]);

    if (session.callerId !== userId && session.receiverId !== userId) {
      return { success: false, code: 'UNAUTHORIZED', error: 'You are not a participant in this call.' };
    }

    // If already terminated, return existing summary
    if (['ended', 'rejected', 'missed', 'cancelled', 'insufficient_coins'].includes(session.status)) {
      return {
        success: true,
        session,
        summary: {
          durationSeconds: session.durationSeconds,
          billedMinutes: session.billedMinutes,
          totalCoinsCharged: session.totalCoinsCharged,
          totalHostPointsEarned: session.totalHostPointsEarned,
          endReason: session.endReason || session.status,
        },
      };
    }

    // If call was not yet connected (e.g. ringing or initiated)
    if (session.status !== 'connected') {
      const finalStatus = userId === session.callerId ? 'cancelled' : 'rejected';
      const updated = await client.query(
        `UPDATE popolive.video_call_sessions
         SET status = $1, ended_at = NOW(), end_reason = $2, updated_at = NOW()
         WHERE session_id = $3
         RETURNING *;`,
        [finalStatus, reason, sessionId]
      );
      const s = mapSessionRow(updated.rows[0]);
      return {
        success: true,
        session: s,
        summary: {
          durationSeconds: 0,
          billedMinutes: 0,
          totalCoinsCharged: 0,
          totalHostPointsEarned: 0,
          endReason: reason,
        },
      };
    }

    // Call was connected: calculate final duration and bill any elapsed minutes
    const connectedTime = session.connectedAt ? new Date(session.connectedAt).getTime() : Date.now();
    const serverElapsedSeconds = Math.max(0, Math.floor((Date.now() - connectedTime) / 1000));
    const effectiveDuration =
      typeof clientDurationSeconds === 'number' && clientDurationSeconds > serverElapsedSeconds
        ? clientDurationSeconds
        : serverElapsedSeconds;

    const targetMinutes = Math.max(1, Math.floor(effectiveDuration / 60) + 1);
    let currentBilled = session.billedMinutes;
    let totalCoins = session.totalCoinsCharged;
    let totalPoints = session.totalHostPointsEarned;

    if (targetMinutes > currentBilled) {
      for (let minIdx = currentBilled + 1; minIdx <= targetMinutes; minIdx++) {
        const billRes = await billMinuteInTx(client, session, minIdx);
        if (!billRes.success) {
          break; // Stop billing if caller ran out of coins
        }
        currentBilled = minIdx;
        totalCoins += billRes.coinsCharged;
        totalPoints += billRes.hostPointsCredited;
      }
    }

    const updated = await client.query(
      `UPDATE popolive.video_call_sessions
       SET status = 'ended',
           ended_at = NOW(),
           duration_seconds = $1,
           billed_minutes = $2,
           total_coins_charged = $3,
           total_host_points_earned = $4,
           end_reason = $5,
           updated_at = NOW()
       WHERE session_id = $6
       RETURNING *;`,
      [effectiveDuration, currentBilled, totalCoins, totalPoints, reason, sessionId]
    );

    const s = mapSessionRow(updated.rows[0]);

    await broadcastCallEvent('call:ended', {
      sessionId,
      callerId: s.callerId,
      receiverId: s.receiverId,
      status: 'ended',
      durationSeconds: effectiveDuration,
      billedMinutes: currentBilled,
      totalCoinsCharged: totalCoins,
      reason,
      timestamp: new Date().toISOString(),
    });

    return {
      success: true,
      session: s,
      summary: {
        durationSeconds: effectiveDuration,
        billedMinutes: currentBilled,
        totalCoinsCharged: totalCoins,
        totalHostPointsEarned: totalPoints,
        endReason: reason,
      },
    };
  });
}

// -----------------------------------------------------------------------------
// 7. GET SESSION STATUS
// -----------------------------------------------------------------------------

export async function getVideoCallSessionStatus(
  sessionId: string,
  userId: string
): Promise<VideoCallSession | null> {
  const rows = await query(
    `SELECT * FROM popolive.video_call_sessions WHERE session_id = $1 LIMIT 1;`,
    [sessionId]
  );
  if (rows.length === 0) return null;

  const session = mapSessionRow(rows[0]);
  if (session.callerId !== userId && session.receiverId !== userId) {
    // Check if staff member
    const userRows = await query(
      `SELECT is_staff FROM popolive.users WHERE id = $1 LIMIT 1;`,
      [userId]
    );
    if (userRows.length === 0 || !userRows[0].is_staff) {
      throw Object.assign(new Error('Unauthorized access to session details.'), {
        code: 'UNAUTHORIZED',
        status: 403,
      });
    }
  }

  return session;
}

// -----------------------------------------------------------------------------
// 8. GET VIDEO CALL HISTORY
// -----------------------------------------------------------------------------

export interface VideoCallHistoryItem {
  sessionId: string;
  callerId: string;
  receiverId: string;
  isCaller: boolean;
  peerId: string;
  peerNickname: string;
  peerAvatarUrl: string;
  peerPoppoId?: string;
  status: string;
  startedAt: string;
  connectedAt?: string | null;
  endedAt?: string | null;
  durationSeconds: number;
  billedMinutes: number;
  coinsCharged: number;
  hostPointsEarned: number;
  coinsPerMinute: number;
  endReason?: string | null;
}

/**
 * Retrieves paginated video call history for the authenticated user.
 */
export async function getVideoCallHistory(
  userId: string,
  options: { page?: number; limit?: number } = {}
): Promise<{
  history: VideoCallHistoryItem[];
  pagination: { page: number; limit: number; total: number; hasMore: boolean };
}> {
  const page = Math.max(1, options.page || 1);
  const limit = Math.min(50, Math.max(1, options.limit || 20));
  const offset = (page - 1) * limit;

  const countRows = await query(
    `SELECT COUNT(*) AS total
     FROM popolive.video_call_sessions
     WHERE caller_id = $1 OR receiver_id = $1;`,
    [userId]
  );
  const total = parseInt(countRows[0]?.total || '0', 10);

  const rows = await query(
    `SELECT s.*,
            cu.nickname AS caller_nickname, cu.avatar_url AS caller_avatar_url, cu.poppo_id AS caller_poppo_id,
            ru.nickname AS receiver_nickname, ru.avatar_url AS receiver_avatar_url, ru.poppo_id AS receiver_poppo_id
     FROM popolive.video_call_sessions s
     LEFT JOIN popolive.users cu ON s.caller_id = cu.id::text OR s.caller_id = cu.poppo_id
     LEFT JOIN popolive.users ru ON s.receiver_id = ru.id::text OR s.receiver_id = ru.poppo_id
     WHERE s.caller_id = $1 OR s.receiver_id = $1
     ORDER BY s.started_at DESC
     LIMIT $2 OFFSET $3;`,
    [userId, limit, offset]
  );

  const history: VideoCallHistoryItem[] = rows.map((r) => {
    const isCaller = r.caller_id === userId;
    const peerId = isCaller ? r.receiver_id : r.caller_id;
    const peerNickname = isCaller ? r.receiver_nickname || 'Kigio User' : r.caller_nickname || 'Kigio User';
    const peerAvatarUrl = isCaller
      ? r.receiver_avatar_url || '/avatars/default.png'
      : r.caller_avatar_url || '/avatars/default.png';
    const peerPoppoId = isCaller ? r.receiver_poppo_id : r.caller_poppo_id;

    return {
      sessionId: r.session_id,
      callerId: r.caller_id,
      receiverId: r.receiver_id,
      isCaller,
      peerId,
      peerNickname,
      peerAvatarUrl,
      peerPoppoId,
      status: r.status,
      startedAt: r.started_at ? new Date(r.started_at).toISOString() : new Date().toISOString(),
      connectedAt: r.connected_at ? new Date(r.connected_at).toISOString() : null,
      endedAt: r.ended_at ? new Date(r.ended_at).toISOString() : null,
      durationSeconds: parseInt(String(r.duration_seconds || 0), 10),
      billedMinutes: parseInt(String(r.billed_minutes || 0), 10),
      coinsCharged: parseInt(String(r.total_coins_charged || 0), 10),
      hostPointsEarned: parseInt(String(r.total_host_points_earned || 0), 10),
      coinsPerMinute: parseInt(String(r.coins_per_minute || 60), 10),
      endReason: r.end_reason || null,
    };
  });

  return {
    history,
    pagination: {
      page,
      limit,
      total,
      hasMore: offset + history.length < total,
    },
  };
}

// -----------------------------------------------------------------------------
// Helper: Simple string hash for UID generation
// -----------------------------------------------------------------------------
function hashCode(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0; // Convert to 32bit integer
  }
  return hash;
}
