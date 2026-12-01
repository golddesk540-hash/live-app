/**
 * =============================================================================
 * KIGIO LIVE — FULL PARITY PHASE F2: VIDEO CALL REAL-TIME SIGNALING
 * Master Plan Reference: POPO-LIVE-FULL-PARITY-PLAN.pdf (Page 3 — F2)
 *
 * Capabilities:
 *  1. Authenticated WebSocket event dispatching via Kigio Live WS server (port 4001).
 *  2. Scoped channel delivery: `user:${receiverId}`, `user:${callerId}`, `call:${sessionId}`.
 *  3. Full Event Catalog: incoming, ringing, accepted, rejected, cancelled,
 *     media_connected, media_disconnected, ended, failed, timeout.
 *  4. Database-backed payload verification.
 * =============================================================================
 */

import { broadcastToWs } from '@/lib/wsBroadcast';

export type VideoCallEventType =
  | 'call:incoming'
  | 'call:ringing'
  | 'call:accepted'
  | 'call:rejected'
  | 'call:cancelled'
  | 'call:media_connected'
  | 'call:media_disconnected'
  | 'call:ended'
  | 'call:failed'
  | 'call:timeout';

export interface VideoCallSignalingPayload {
  sessionId: string;
  callerId: string;
  receiverId: string;
  status: string;
  callerNickname?: string;
  callerAvatarUrl?: string;
  callerPoppoId?: string;
  rate?: {
    coinsPerMinute: number;
    tierName: string;
  };
  channelName?: string;
  agoraUid?: number;
  durationSeconds?: number;
  billedMinutes?: number;
  totalCoinsCharged?: number;
  reason?: string;
  timestamp: string;
}

/**
 * Dispatches a confirmed real-time call event to participants and the call session channel.
 */
export async function broadcastCallEvent(
  event: VideoCallEventType,
  payload: VideoCallSignalingPayload
): Promise<void> {
  const { sessionId, callerId, receiverId } = payload;
  const promises: Promise<boolean>[] = [];

  // 1. Channel for the specific call session
  if (sessionId) {
    promises.push(broadcastToWs(event, `call:${sessionId}`, payload));
  }

  // 2. Targeted dispatch based on event semantics
  switch (event) {
    case 'call:incoming':
      // Send directly to receiver's private notification channel
      if (receiverId) {
        promises.push(broadcastToWs('call:incoming', `user:${receiverId}`, payload));
      }
      break;

    case 'call:ringing':
      // Notify caller that receiver device is ringing
      if (callerId) {
        promises.push(broadcastToWs('call:ringing', `user:${callerId}`, payload));
      }
      break;

    case 'call:accepted':
      // Notify caller that receiver accepted
      if (callerId) {
        promises.push(broadcastToWs('call:accepted', `user:${callerId}`, payload));
      }
      break;

    case 'call:rejected':
      // Notify caller that receiver rejected
      if (callerId) {
        promises.push(broadcastToWs('call:rejected', `user:${callerId}`, payload));
      }
      break;

    case 'call:cancelled':
      // Notify receiver that caller cancelled before answer
      if (receiverId) {
        promises.push(broadcastToWs('call:cancelled', `user:${receiverId}`, payload));
      }
      break;

    case 'call:ended':
    case 'call:timeout':
    case 'call:failed':
      // Notify both participants
      if (callerId) {
        promises.push(broadcastToWs(event, `user:${callerId}`, payload));
      }
      if (receiverId) {
        promises.push(broadcastToWs(event, `user:${receiverId}`, payload));
      }
      break;

    case 'call:media_connected':
    case 'call:media_disconnected':
      // Handled via session channel
      break;
  }

  await Promise.all(promises).catch(() => {});
}
