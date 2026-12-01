/**
 * =============================================================================
 * KIGIO LIVE — FULL PARITY PHASE F2: AGORA 1-TO-1 MEDIA TOKEN SERVICE
 * Master Plan Reference: POPO-LIVE-FULL-PARITY-PLAN.pdf (Page 3 — F2)
 *
 * Capabilities:
 *  1. Scoped 1-to-1 Agora Token Generation: strictly isolated from live-room tokens.
 *  2. Server-side Secret Security: AGORA_APP_CERTIFICATE is never exposed.
 *  3. Authorized Participant Verification: tokens issued only to authenticated
 *     caller or receiver of an active, authorized video_call_sessions record.
 *  4. Deterministic UID Assignment: 32-bit integer UIDs bound to participants.
 *  5. Anti-Tamper & Expiry Controls: default 7200s TTL, channel-bound permissions.
 * =============================================================================
 */

import { RtcTokenBuilder, RtcRole } from 'agora-token';
import { getAgoraCredentials, validateAgoraCredentials, isRealMediaForced } from '@/lib/agora';
import { query } from '@/lib/db';

export interface VideoCallAgoraTokenResult {
  isConfigured: boolean;
  appId: string;
  channelName: string;
  sessionId: string;
  userId: string;
  uid: number;
  role: 'publisher';
  token: string;
  expiresInSeconds: number;
  mode: 'agora_cloud_rtc' | 'local_webrtc_camera_preview';
  message: string;
}

/**
 * Computes a deterministic positive 32-bit integer UID for Agora RTC.
 */
export function getAgoraUidForUser(userId: string): number {
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    const char = userId.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return (Math.abs(hash) % 100000000) + 1;
}

/**
 * Generates an authorized, scoped 1-to-1 Agora RTC token for a session participant.
 * Prevents arbitrary channel access and unauthorized token generation.
 */
export async function generate1v1VideoCallToken(params: {
  sessionId: string;
  userId: string;
  expireTimeInSeconds?: number;
}): Promise<{
  success: boolean;
  code?: string;
  error?: string;
  tokenResult?: VideoCallAgoraTokenResult;
}> {
  const { sessionId, userId, expireTimeInSeconds = 7200 } = params;

  if (!sessionId) {
    return { success: false, code: 'INVALID_SESSION', error: 'sessionId is required.' };
  }
  if (!userId) {
    return { success: false, code: 'UNAUTHORIZED', error: 'userId is required.' };
  }

  // 1. Authoritative PostgreSQL verification: session must exist and user must be participant
  const sessionRows = await query(
    `SELECT session_id, caller_id, receiver_id, status, channel_name, caller_uid, receiver_uid
     FROM popolive.video_call_sessions
     WHERE session_id = $1 LIMIT 1;`,
    [sessionId]
  );

  if (sessionRows.length === 0) {
    return { success: false, code: 'SESSION_NOT_FOUND', error: 'Video call session not found.' };
  }

  const session = sessionRows[0];
  const isCaller = session.caller_id === userId;
  const isReceiver = session.receiver_id === userId;

  if (!isCaller && !isReceiver) {
    return {
      success: false,
      code: 'UNAUTHORIZED',
      error: 'Access denied: User is not an authorized participant in this 1-to-1 call.',
    };
  }

  // 2. State verification: cannot issue tokens for terminated calls
  const allowedStatuses = ['requesting', 'initiated', 'ringing', 'accepted', 'connected'];
  if (!allowedStatuses.includes(session.status)) {
    return {
      success: false,
      code: 'SESSION_ALREADY_ENDED',
      error: `Cannot generate media token for call in status: ${session.status}.`,
    };
  }

  // 3. Resolve participant UID
  const targetUid = isCaller
    ? session.caller_uid || getAgoraUidForUser(session.caller_id)
    : session.receiver_uid || getAgoraUidForUser(session.receiver_id);

  const channelName = session.channel_name || `call_${sessionId}`;

  // 4. Server-side Agora credentials resolution
  const { appId, appCert } = getAgoraCredentials();
  const currentTimestamp = Math.floor(Date.now() / 1000);
  const privilegeExpiredTs = currentTimestamp + expireTimeInSeconds;

  const credCheck = validateAgoraCredentials(appId, appCert);

  if (credCheck.valid) {
    try {
      // 1-to-1 video calls require PUBLISHER role for both participants (bi-directional video/audio)
      const token = RtcTokenBuilder.buildTokenWithUid(
        appId,
        appCert,
        channelName,
        targetUid,
        RtcRole.PUBLISHER,
        privilegeExpiredTs,
        privilegeExpiredTs
      );

      return {
        success: true,
        tokenResult: {
          isConfigured: true,
          appId,
          channelName,
          sessionId,
          userId,
          uid: targetUid,
          role: 'publisher',
          token,
          expiresInSeconds: expireTimeInSeconds,
          mode: 'agora_cloud_rtc',
          message: 'Authorized 1-to-1 Agora RTC token issued successfully.',
        },
      };
    } catch (err: any) {
      return {
        success: false,
        code: 'TOKEN_BUILD_ERROR',
        error: `Failed to build Agora 1-to-1 token: ${err.message}`,
      };
    }
  }

  // If real media is strictly enforced, reject missing credentials
  if (isRealMediaForced()) {
    return {
      success: false,
      code: 'INVALID_CREDENTIALS',
      error: credCheck.error || 'Agora credentials missing or invalid for real media operation.',
    };
  }

  // Development & staging sandbox fallback
  return {
    success: true,
    tokenResult: {
      isConfigured: false,
      appId: appId || 'agora_dev_appid_1v1_pending',
      channelName,
      sessionId,
      userId,
      uid: targetUid,
      role: 'publisher',
      token: `rtc_1v1_${channelName}_${targetUid}_${Date.now()}`,
      expiresInSeconds: expireTimeInSeconds,
      mode: 'local_webrtc_camera_preview',
      message: 'Agora credentials pending. Operating in secure local development preview mode.',
    },
  };
}
