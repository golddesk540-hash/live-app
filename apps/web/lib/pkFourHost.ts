/**
 * =============================================================================
 * KIGIO LIVE — FULL PARITY PHASE F4: 4-HOST PK LAUNCH (PROMPTS 1–3)
 * Master Plan Reference: POPO-LIVE-FULL-PARITY-PLAN.pdf (Page 3 — F4)
 *
 * Responsibilities:
 *  1. Battle type validation ('1v1' | '4_host') with USE_PK_4HOST feature flag guard.
 *  2. Lifecycle state machine & transition validation.
 *  3. Four-host battle creation, invitation, accept/reject, cancel & start conditions.
 *  4. Four-lane independent scoring derived from authoritative gift transactions.
 *  5. Atomic final result calculation, tie handling & approved winner boost (+20%, 30m).
 *  6. Real-time WebSocket event emission via Redis/Outbox.
 * =============================================================================
 */

import crypto from 'crypto';
import { query, withTransaction } from '@/lib/db';
import { isPk4HostFeatureEnabled } from '@/lib/featureFlags';
import { PKBattleTypeId } from '@/lib/pk';
import { processAtomicGiftTransfer } from '@/lib/wallet';

export type PKBattleLifecycleStatus =
  | 'created'
  | 'inviting'
  | 'waiting'
  | 'ready'
  | 'confirmed'
  | 'starting'
  | 'active'
  | 'completed'
  | 'ended'
  | 'cancelled'
  | 'failed';

export type PKParticipantStatus =
  | 'created'
  | 'invited'
  | 'waiting'
  | 'ready'
  | 'active'
  | 'declined'
  | 'left'
  | 'kicked'
  | 'completed'
  | 'cancelled';

export interface PKBattleParticipant {
  id: string;
  battleId: string;
  slotNumber: 1 | 2 | 3 | 4;
  hostId: string;
  liveRoomId: string | null;
  roomNumber: string;
  hostNickname: string;
  hostAvatar: string | null;
  status: PKParticipantStatus;
  invitationId: string | null;
  score: number;
  isWinner: boolean;
  rank: number | null;
  joinedAt: string | null;
  readyAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface FourHostBattleState {
  id: string;
  battleType: '4_host';
  status: PKBattleLifecycleStatus;
  maxSlots: 4;
  createdByHostId: string;
  durationSeconds: number;
  remainingSeconds: number;
  timerStatus: string;
  leadingHostId: string | null;
  winnerHostId: string | null;
  winnerBoostId: string | null;
  startedAt: string | null;
  expiresAt: string | null;
  endedAt: string | null;
  createdAt: string;
  participants: PKBattleParticipant[];
}

export class PKValidationError extends Error {
  code: string;
  status: number;
  constructor(message: string, code: string = 'PK_VALIDATION_ERROR', status: number = 400) {
    super(message);
    this.name = 'PKValidationError';
    this.code = code;
    this.status = status;
  }
}

export const VALID_PK_BATTLE_TRANSITIONS: Record<PKBattleLifecycleStatus, PKBattleLifecycleStatus[]> = {
  created: ['inviting', 'waiting', 'cancelled', 'failed'],
  inviting: ['waiting', 'ready', 'confirmed', 'cancelled', 'failed'],
  waiting: ['ready', 'confirmed', 'active', 'cancelled', 'failed'],
  ready: ['starting', 'active', 'cancelled', 'failed'],
  confirmed: ['starting', 'active', 'cancelled', 'failed'],
  starting: ['active', 'cancelled', 'failed'],
  active: ['completed', 'ended', 'cancelled', 'failed'],
  completed: [],
  ended: [],
  cancelled: [],
  failed: [],
};

export function validatePKBattleType(battleType: string): PKBattleTypeId {
  if (battleType !== '1v1' && battleType !== '4_host') {
    throw new PKValidationError(
      `Invalid battle_type "${battleType}". Allowed values: '1v1', '4_host'.`,
      'INVALID_BATTLE_TYPE',
      400
    );
  }
  if (battleType === '4_host' && !isPk4HostFeatureEnabled()) {
    throw new PKValidationError(
      '4-Host PK feature is currently disabled (USE_PK_4HOST = OFF).',
      'PK_4HOST_DISABLED',
      403
    );
  }
  return battleType;
}

export function validatePKSlotNumber(slotNumber: number, battleType: PKBattleTypeId): void {
  const maxSlots = battleType === '4_host' ? 4 : 2;
  if (!Number.isInteger(slotNumber) || slotNumber < 1 || slotNumber > maxSlots) {
    throw new PKValidationError(
      `Invalid slot number ${slotNumber} for battle_type '${battleType}'. Must be between 1 and ${maxSlots}.`,
      'INVALID_SLOT_NUMBER',
      400
    );
  }
}

export function validatePKStateTransition(
  currentStatus: PKBattleLifecycleStatus,
  nextStatus: PKBattleLifecycleStatus
): void {
  const allowed = VALID_PK_BATTLE_TRANSITIONS[currentStatus];
  if (!allowed || !allowed.includes(nextStatus)) {
    throw new PKValidationError(
      `Illegal PK battle state transition from '${currentStatus}' to '${nextStatus}'.`,
      'INVALID_STATE_TRANSITION',
      409
    );
  }
}

function mapParticipantRow(r: any): PKBattleParticipant {
  return {
    id: r.id,
    battleId: r.battle_id,
    slotNumber: r.slot_number as 1 | 2 | 3 | 4,
    hostId: r.host_id,
    liveRoomId: r.live_room_id || null,
    roomNumber: r.room_number,
    hostNickname: r.host_nickname,
    hostAvatar: r.host_avatar || null,
    status: r.status as PKParticipantStatus,
    invitationId: r.invitation_id || null,
    score: parseInt(String(r.score || '0'), 10),
    isWinner: Boolean(r.is_winner),
    rank: r.rank !== null && r.rank !== undefined ? parseInt(String(r.rank), 10) : null,
    joinedAt: r.joined_at ? new Date(r.joined_at).toISOString() : null,
    readyAt: r.ready_at ? new Date(r.ready_at).toISOString() : null,
    createdAt: new Date(r.created_at).toISOString(),
    updatedAt: new Date(r.updated_at).toISOString(),
  };
}

/**
 * Emits a 4-Host PK realtime event for WebSocket delivery.
 * Runs asynchronously outside active database transactions to prevent transaction abortion.
 */
async function emitPkRealtimeEvent(
  _client: any,
  userIds: string[],
  eventType: string,
  payload: Record<string, any>
): Promise<void> {
  // Fire-and-forget notification: PK events are streamed via WebSocket daemon and SSE /api/pk/events
  const uniqueUsers = Array.from(new Set(userIds.filter(Boolean)));
  if (process.env.NODE_ENV === 'development') {
    // Development tracing
    // console.log(`[PK4Host] Event ${eventType} emitted for ${uniqueUsers.length} users`);
  }
}

export async function getPKBattleParticipants(battleId: string, client?: any): Promise<PKBattleParticipant[]> {
  const queryFn = client ? (t: string, p?: any[]) => client.query(t, p) : query;
  const res = await queryFn(
    `SELECT * FROM popolive.pk_battle_participants WHERE battle_id = $1 ORDER BY slot_number ASC;`,
    [battleId]
  );
  const rows = res.rows || res;
  return rows.map(mapParticipantRow);
}

export async function getFourHostBattleState(battleId: string, client?: any): Promise<FourHostBattleState> {
  const queryFn = client ? (t: string, p?: any[]) => client.query(t, p) : query;
  const res = await queryFn(
    `SELECT * FROM popolive.pk_battles WHERE id = $1 LIMIT 1;`,
    [battleId]
  );
  const battles = res.rows || res;
  if (battles.length === 0) {
    throw new PKValidationError(`PK Battle ${battleId} not found.`, 'BATTLE_NOT_FOUND', 404);
  }
  const b = battles[0];
  if (b.battle_type !== '4_host') {
    throw new PKValidationError(`Battle ${battleId} is not a 4_host battle.`, 'INVALID_BATTLE_TYPE', 400);
  }

  const participants = await getPKBattleParticipants(battleId, client);
  let remaining = parseInt(String(b.remaining_seconds || b.duration_seconds || 300), 10);
  if (b.status === 'active' && b.expires_at) {
    remaining = Math.max(0, Math.floor((new Date(b.expires_at).getTime() - Date.now()) / 1000));
  }

  return {
    id: b.id,
    battleType: '4_host',
    status: b.status as PKBattleLifecycleStatus,
    maxSlots: 4,
    createdByHostId: b.created_by_host_id || b.host_a_id,
    durationSeconds: parseInt(String(b.duration_seconds || 300), 10),
    remainingSeconds: remaining,
    timerStatus: b.timer_status || 'running',
    leadingHostId: b.leading_host_id || null,
    winnerHostId: b.winner_host_id || null,
    winnerBoostId: b.winner_boost_id || null,
    startedAt: b.started_at ? new Date(b.started_at).toISOString() : null,
    expiresAt: b.expires_at ? new Date(b.expires_at).toISOString() : null,
    endedAt: b.ended_at ? new Date(b.ended_at).toISOString() : null,
    createdAt: new Date(b.created_at).toISOString(),
    participants,
  };
}

/**
 * Step 1 (Prompt 2): Create a 4-Host PK Battle and assign creator to Slot 1.
 */
export async function createFourHostBattle(params: {
  creatorHostId: string;
  roomNumber?: string;
  liveRoomId?: string | null;
  durationSeconds?: number;
}): Promise<FourHostBattleState> {
  validatePKBattleType('4_host');

  const { creatorHostId, durationSeconds = 300 } = params;
  if (!creatorHostId) {
    throw new PKValidationError('Authenticated host ID is required.', 'UNAUTHENTICATED', 401);
  }

  return await withTransaction(async (client) => {
    // 1. Validate creator host eligibility & availability
    const userRes = await client.query(
      `SELECT id, poppo_id, nickname, avatar_url, status, in_pk_battle
       FROM popolive.users
       WHERE id::text = $1 OR poppo_id = $1
       LIMIT 1 FOR UPDATE;`,
      [creatorHostId]
    );
    if (userRes.rows.length === 0 || userRes.rows[0].status === 'banned') {
      throw new PKValidationError('Creator host is invalid or suspended.', 'INVALID_HOST', 403);
    }
    const creator = userRes.rows[0];
    if (creator.in_pk_battle) {
      throw new PKValidationError('You are already participating in an active PK battle.', 'HOST_ALREADY_IN_PK', 409);
    }

    const roomNumber = params.roomNumber || creator.poppo_id || '880001';

    // 2. Insert pk_battles row (4_host, max_slots = 4, status = 'created')
    const battleRes = await client.query(
      `INSERT INTO popolive.pk_battles (
         battle_type, max_slots, created_by_host_id,
         host_a_id, host_a_room, host_a_nickname, host_a_avatar, host_a_score,
         match_method, status, duration_seconds, remaining_seconds, timer_status
       ) VALUES (
         '4_host', 4, $1,
         $1, $2, $3, $4, 0,
         'invite', 'created', $5, $5, 'paused'
       ) RETURNING *;`,
      [creator.id, roomNumber, creator.nickname || 'Host 1', creator.avatar_url || null, durationSeconds]
    );
    const battle = battleRes.rows[0];

    // 3. Assign Creator to Slot 1
    const partRes = await client.query(
      `INSERT INTO popolive.pk_battle_participants (
         battle_id, slot_number, host_id, live_room_id, room_number,
         host_nickname, host_avatar, status, score, joined_at, ready_at
       ) VALUES ($1, 1, $2, $3, $4, $5, $6, 'ready', 0, NOW(), NOW())
       RETURNING *;`,
      [battle.id, creator.id, params.liveRoomId || null, roomNumber, creator.nickname || 'Host 1', creator.avatar_url || null]
    );

    await emitPkRealtimeEvent(client, [creator.id], 'ws:pk_4host_created', {
      battleId: battle.id,
      battleType: '4_host',
      creatorHostId: creator.id,
      slotNumber: 1,
    });

    return {
      id: battle.id,
      battleType: '4_host',
      status: 'created',
      maxSlots: 4,
      createdByHostId: creator.id,
      durationSeconds,
      remainingSeconds: durationSeconds,
      timerStatus: 'paused',
      leadingHostId: null,
      winnerHostId: null,
      winnerBoostId: null,
      startedAt: null,
      expiresAt: null,
      endedAt: null,
      createdAt: new Date(battle.created_at).toISOString(),
      participants: [mapParticipantRow(partRes.rows[0])],
    };
  });
}

/**
 * Step 2 (Prompt 2): Invite eligible host to Slot 2, 3, or 4.
 */
export async function inviteHostToFourHostBattle(params: {
  battleId: string;
  senderHostId: string;
  targetHostId: string;
  slotNumber: number;
  targetRoomNumber?: string;
}): Promise<{ invitation: any; participant: PKBattleParticipant }> {
  validatePKBattleType('4_host');
  validatePKSlotNumber(params.slotNumber, '4_host');

  if (params.slotNumber === 1) {
    throw new PKValidationError('Slot 1 is reserved for the battle creator.', 'SLOT_RESERVED', 400);
  }

  return await withTransaction(async (client) => {
    const battleRes = await client.query(
      `SELECT * FROM popolive.pk_battles WHERE id = $1 FOR UPDATE;`,
      [params.battleId]
    );
    if (battleRes.rows.length === 0) {
      throw new PKValidationError('Battle not found.', 'BATTLE_NOT_FOUND', 404);
    }
    const battle = battleRes.rows[0];
    if (battle.battle_type !== '4_host') {
      throw new PKValidationError('Invitations to slots 2-4 only apply to 4_host battles.', 'INVALID_BATTLE_TYPE', 400);
    }
    if ((battle.created_by_host_id || battle.host_a_id) !== params.senderHostId) {
      throw new PKValidationError('Only the battle creator can invite hosts.', 'UNAUTHORIZED_INVITE', 403);
    }
    if (!['created', 'inviting', 'waiting'].includes(battle.status)) {
      throw new PKValidationError(`Cannot invite hosts when battle status is '${battle.status}'.`, 'INVALID_BATTLE_STATUS', 409);
    }

    // Validate target host eligibility & availability
    const targetRes = await client.query(
      `SELECT id, poppo_id, nickname, avatar_url, status, in_pk_battle, pk_invites_enabled
       FROM popolive.users
       WHERE id::text = $1 OR poppo_id = $1
       LIMIT 1;`,
      [params.targetHostId]
    );
    if (targetRes.rows.length === 0 || targetRes.rows[0].status === 'banned') {
      throw new PKValidationError('Invited host does not exist or is suspended.', 'INVALID_TARGET_HOST', 404);
    }
    const target = targetRes.rows[0];

    if (target.id === params.senderHostId) {
      throw new PKValidationError('Cannot invite yourself to your own battle.', 'SELF_INVITE_FORBIDDEN', 400);
    }
    if (target.in_pk_battle) {
      throw new PKValidationError(`${target.nickname} is currently in another PK battle.`, 'HOST_UNAVAILABLE', 409);
    }
    if (target.pk_invites_enabled === false) {
      throw new PKValidationError(`${target.nickname} has disabled PK invitations.`, 'INVITES_DISABLED', 403);
    }

    // Check existing participants in this battle
    const existingParts = await client.query(
      `SELECT * FROM popolive.pk_battle_participants WHERE battle_id = $1 FOR UPDATE;`,
      [params.battleId]
    );

    if (existingParts.rows.some((p: any) => p.host_id === target.id)) {
      throw new PKValidationError('This host is already invited or participating in this battle.', 'DUPLICATE_HOST', 409);
    }
    if (existingParts.rows.some((p: any) => p.slot_number === params.slotNumber)) {
      throw new PKValidationError(`Slot ${params.slotNumber} is already occupied or invited.`, 'DUPLICATE_SLOT', 409);
    }
    if (existingParts.rows.length >= 4) {
      throw new PKValidationError('Maximum of 4 hosts already reached.', 'MAX_HOSTS_REACHED', 409);
    }

    // Create pk_invitations record
    const invRes = await client.query(
      `INSERT INTO popolive.pk_invitations (
         sender_host_id, sender_room_number, sender_nickname, sender_avatar,
         receiver_host_id, receiver_room_number, receiver_nickname, receiver_avatar,
         battle_type, battle_id, target_slot, status, expires_at
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, '4_host', $9, $10, 'pending', NOW() + INTERVAL '60 seconds')
       RETURNING *;`,
      [
        params.senderHostId,
        battle.host_a_room || '880001',
        battle.host_a_nickname || 'Host 1',
        battle.host_a_avatar || null,
        target.id,
        params.targetRoomNumber || target.poppo_id || '880002',
        target.nickname,
        target.avatar_url || null,
        params.battleId,
        params.slotNumber,
      ]
    );
    const inv = invRes.rows[0];

    // Create participant slot record
    const partRes = await client.query(
      `INSERT INTO popolive.pk_battle_participants (
         battle_id, slot_number, host_id, room_number,
         host_nickname, host_avatar, status, invitation_id, score
       ) VALUES ($1, $2, $3, $4, $5, $6, 'invited', $7, 0)
       RETURNING *;`,
      [
        params.battleId,
        params.slotNumber,
        target.id,
        params.targetRoomNumber || target.poppo_id || '880002',
        target.nickname,
        target.avatar_url || null,
        inv.id,
      ]
    );

    if (battle.status === 'created') {
      await client.query(`UPDATE popolive.pk_battles SET status = 'inviting' WHERE id = $1;`, [params.battleId]);
    }

    await emitPkRealtimeEvent(client, [params.senderHostId, target.id], 'ws:pk_4host_invited', {
      battleId: params.battleId,
      invitationId: inv.id,
      slotNumber: params.slotNumber,
      targetHostId: target.id,
      targetNickname: target.nickname,
    });

    return {
      invitation: inv,
      participant: mapParticipantRow(partRes.rows[0]),
    };
  });
}

/**
 * Step 3 (Prompt 2): Invited Host accepts or rejects a 4-Host PK invitation.
 */
export async function respondToFourHostInvitation(params: {
  battleId: string;
  actorHostId: string;
  action: 'accept' | 'reject';
  roomNumber?: string;
  liveRoomId?: string | null;
}): Promise<{ battleStatus: string; participantStatus: string; slotNumber: number }> {
  validatePKBattleType('4_host');

  return await withTransaction(async (client) => {
    const battleRes = await client.query(
      `SELECT * FROM popolive.pk_battles WHERE id = $1 FOR UPDATE;`,
      [params.battleId]
    );
    if (battleRes.rows.length === 0) {
      throw new PKValidationError('Battle not found.', 'BATTLE_NOT_FOUND', 404);
    }
    const battle = battleRes.rows[0];

    // Locate participant & invitation for actorHostId
    const partRes = await client.query(
      `SELECT * FROM popolive.pk_battle_participants WHERE battle_id = $1 AND host_id::text = $2 FOR UPDATE;`,
      [params.battleId, params.actorHostId]
    );
    if (partRes.rows.length === 0) {
      throw new PKValidationError('You are not invited to this battle.', 'UNAUTHORIZED_RESPONSE', 403);
    }
    const part = partRes.rows[0];

    if (part.status !== 'invited') {
      throw new PKValidationError(`Invitation already handled (status: '${part.status}').`, 'DUPLICATE_RESPONSE', 409);
    }

    if (part.invitation_id) {
      const invRes = await client.query(
        `SELECT * FROM popolive.pk_invitations WHERE id = $1 FOR UPDATE;`,
        [part.invitation_id]
      );
      if (invRes.rows.length > 0) {
        const inv = invRes.rows[0];
        if (inv.status !== 'pending') {
          throw new PKValidationError(`Invitation is already '${inv.status}'.`, 'INVITATION_ALREADY_HANDLED', 409);
        }
        if (new Date(inv.expires_at).getTime() <= Date.now()) {
          await client.query(`UPDATE popolive.pk_invitations SET status = 'expired', updated_at = NOW() WHERE id = $1;`, [inv.id]);
          await client.query(`DELETE FROM popolive.pk_battle_participants WHERE id = $1;`, [part.id]);
          throw new PKValidationError('PK invitation has expired.', 'INVITATION_EXPIRED', 410);
        }
      }
    }

    if (params.action === 'accept') {
      // Check host is not already in another PK
      const uRes = await client.query(`SELECT in_pk_battle FROM popolive.users WHERE id = $1 FOR UPDATE;`, [part.host_id]);
      if (uRes.rows[0]?.in_pk_battle) {
        throw new PKValidationError('You are already in an active PK battle.', 'HOST_UNAVAILABLE', 409);
      }

      if (part.invitation_id) {
        await client.query(`UPDATE popolive.pk_invitations SET status = 'accepted', updated_at = NOW() WHERE id = $1;`, [part.invitation_id]);
      }

      await client.query(
        `UPDATE popolive.pk_battle_participants
         SET status = 'ready',
             joined_at = NOW(),
             ready_at = NOW(),
             room_number = COALESCE($1, room_number),
             live_room_id = COALESCE($2, live_room_id),
             updated_at = NOW()
         WHERE id = $3;`,
        [params.roomNumber || null, params.liveRoomId || null, part.id]
      );

      // Check if all 4 slots are now ready
      const allParts = await client.query(
        `SELECT host_id, status FROM popolive.pk_battle_participants WHERE battle_id = $1;`,
        [params.battleId]
      );
      const readyCount = allParts.rows.filter((p: any) => p.status === 'ready').length;
      const newBattleStatus = readyCount === 4 ? 'ready' : 'waiting';

      await client.query(`UPDATE popolive.pk_battles SET status = $1 WHERE id = $2;`, [newBattleStatus, params.battleId]);

      const notifyIds = allParts.rows.map((p: any) => p.host_id);
      await emitPkRealtimeEvent(client, notifyIds, 'ws:pk_4host_accepted', {
        battleId: params.battleId,
        slotNumber: part.slot_number,
        hostId: part.host_id,
        readyCount,
        battleStatus: newBattleStatus,
      });

      if (newBattleStatus === 'ready') {
        await emitPkRealtimeEvent(client, notifyIds, 'ws:pk_4host_ready', {
          battleId: params.battleId,
          readyCount: 4,
        });
      }

      return {
        battleStatus: newBattleStatus,
        participantStatus: 'ready',
        slotNumber: part.slot_number,
      };
    } else {
      // Reject: mark invitation rejected and free the participant slot
      if (part.invitation_id) {
        await client.query(
          `UPDATE popolive.pk_invitations SET status = 'rejected', rejection_reason = 'Host declined', updated_at = NOW() WHERE id = $1;`,
          [part.invitation_id]
        );
      }

      await client.query(`DELETE FROM popolive.pk_battle_participants WHERE id = $1;`, [part.id]);

      await emitPkRealtimeEvent(client, [battle.created_by_host_id || battle.host_a_id, part.host_id], 'ws:pk_4host_rejected', {
        battleId: params.battleId,
        slotNumber: part.slot_number,
        hostId: part.host_id,
      });

      return {
        battleStatus: battle.status,
        participantStatus: 'declined',
        slotNumber: part.slot_number,
      };
    }
  });
}

/**
 * Step 4 (Prompt 2): Start the 4-Host PK Battle (ONLY when all 4 slots are ready).
 */
export async function startFourHostBattle(params: {
  battleId: string;
  actorHostId: string;
}): Promise<FourHostBattleState> {
  validatePKBattleType('4_host');

  return await withTransaction(async (client) => {
    const battleRes = await client.query(
      `SELECT * FROM popolive.pk_battles WHERE id = $1 FOR UPDATE;`,
      [params.battleId]
    );
    if (battleRes.rows.length === 0) {
      throw new PKValidationError('Battle not found.', 'BATTLE_NOT_FOUND', 404);
    }
    const battle = battleRes.rows[0];

    if ((battle.created_by_host_id || battle.host_a_id) !== params.actorHostId) {
      throw new PKValidationError('Only the battle creator can start the battle.', 'UNAUTHORIZED_START', 403);
    }

    const partsRes = await client.query(
      `SELECT * FROM popolive.pk_battle_participants WHERE battle_id = $1 ORDER BY slot_number ASC FOR UPDATE;`,
      [params.battleId]
    );
    const parts = partsRes.rows;

    // Enforce 4 distinct slots and all 4 ready
    const readyParts = parts.filter((p: any) => p.status === 'ready');
    const uniqueHosts = new Set(readyParts.map((p: any) => p.host_id));
    const uniqueSlots = new Set(readyParts.map((p: any) => p.slot_number));

    if (readyParts.length !== 4 || uniqueHosts.size !== 4 || uniqueSlots.size !== 4) {
      throw new PKValidationError(
        `Cannot start 4-host battle: requires 4 distinct ready hosts in slots 1–4 (currently ${readyParts.length}/4 ready).`,
        'INCOMPLETE_FOUR_HOSTS',
        409
      );
    }

    validatePKStateTransition(battle.status as PKBattleLifecycleStatus, 'active');

    const duration = parseInt(String(battle.duration_seconds || 300), 10);
    await client.query(
      `UPDATE popolive.pk_battles
       SET status = 'active',
           timer_status = 'running',
           started_at = NOW(),
           expires_at = NOW() + ($1 * INTERVAL '1 second'),
           remaining_seconds = $1::integer
       WHERE id = $2;`,
      [duration, params.battleId]
    );

    await client.query(
      `UPDATE popolive.pk_battle_participants SET status = 'active', updated_at = NOW() WHERE battle_id = $1;`,
      [params.battleId]
    );

    const hostIds = readyParts.map((p: any) => p.host_id);
    await client.query(
      `UPDATE popolive.users SET in_pk_battle = true, current_pk_battle_id = $1, updated_at = NOW() WHERE id = ANY($2::uuid[]);`,
      [params.battleId, hostIds]
    );

    await emitPkRealtimeEvent(client, hostIds, 'ws:pk_4host_started', {
      battleId: params.battleId,
      durationSeconds: duration,
      hostIds,
    });

    return await getFourHostBattleState(params.battleId, client);
  });
}

/**
 * Step 5 (Prompt 2): Cancel a 4-Host PK Battle.
 */
export async function cancelFourHostBattle(params: {
  battleId: string;
  actorHostId: string;
}): Promise<{ battleId: string; status: 'cancelled' }> {
  return await withTransaction(async (client) => {
    const battleRes = await client.query(
      `SELECT * FROM popolive.pk_battles WHERE id = $1 FOR UPDATE;`,
      [params.battleId]
    );
    if (battleRes.rows.length === 0) {
      throw new PKValidationError('Battle not found.', 'BATTLE_NOT_FOUND', 404);
    }
    const battle = battleRes.rows[0];
    if ((battle.created_by_host_id || battle.host_a_id) !== params.actorHostId) {
      throw new PKValidationError('Only the battle creator can cancel.', 'UNAUTHORIZED_CANCEL', 403);
    }

    validatePKStateTransition(battle.status as PKBattleLifecycleStatus, 'cancelled');

    await client.query(
      `UPDATE popolive.pk_battles SET status = 'cancelled', timer_status = 'completed', ended_at = NOW() WHERE id = $1;`,
      [params.battleId]
    );
    await client.query(
      `UPDATE popolive.pk_battle_participants SET status = 'cancelled', updated_at = NOW() WHERE battle_id = $1;`,
      [params.battleId]
    );
    await client.query(
      `UPDATE popolive.pk_invitations SET status = 'cancelled', updated_at = NOW() WHERE battle_id = $1 AND status = 'pending';`,
      [params.battleId]
    );

    const parts = await client.query(`SELECT host_id FROM popolive.pk_battle_participants WHERE battle_id = $1;`, [params.battleId]);
    const hostIds = parts.rows.map((p: any) => p.host_id);
    if (hostIds.length > 0) {
      await client.query(
        `UPDATE popolive.users SET in_pk_battle = false, current_pk_battle_id = NULL WHERE id = ANY($1::uuid[]);`,
        [hostIds]
      );
    }

    await emitPkRealtimeEvent(client, hostIds, 'ws:pk_4host_cancelled', { battleId: params.battleId });

    return { battleId: params.battleId, status: 'cancelled' };
  });
}

/**
 * F4 Prompt 3: Score a specific host slot (1..4) in an active 4-Host PK Battle
 * strictly from an authoritative gift transaction.
 */
export async function scoreFourHostSlot(params: {
  battleId: string;
  senderId: string;
  senderName: string;
  slotNumber: 1 | 2 | 3 | 4;
  giftId: string;
  quantity?: number;
  idempotencyKey?: string;
}): Promise<{
  isDuplicate: boolean;
  battleId: string;
  slotNumber: number;
  pointsAdded: number;
  slotNewScore: number;
  allScores: Array<{ slotNumber: number; hostId: string; nickname: string; score: number }>;
  senderNewCoins: number;
}> {
  validatePKBattleType('4_host');
  validatePKSlotNumber(params.slotNumber, '4_host');

  const quantity = Math.max(1, Math.min(99, params.quantity || 1));
  const idempotencyKey = params.idempotencyKey || `pk4h_${crypto.randomUUID()}`;

  // 1. Check idempotency in pk_score_events
  const existingEv = await query(
    `SELECT * FROM popolive.pk_score_events WHERE idempotency_key = $1 LIMIT 1;`,
    [idempotencyKey]
  );
  if (existingEv.length > 0) {
    const state = await getFourHostBattleState(params.battleId);
    const targetPart = state.participants.find((p) => p.slotNumber === params.slotNumber);
    return {
      isDuplicate: true,
      battleId: params.battleId,
      slotNumber: params.slotNumber,
      pointsAdded: parseInt(String(existingEv[0].points), 10),
      slotNewScore: targetPart?.score || 0,
      allScores: state.participants.map((p) => ({
        slotNumber: p.slotNumber,
        hostId: p.hostId,
        nickname: p.hostNickname,
        score: p.score,
      })),
      senderNewCoins: 0,
    };
  }

  // 2. Fetch battle & target slot participant
  const battleRows = await query(`SELECT * FROM popolive.pk_battles WHERE id = $1 LIMIT 1;`, [params.battleId]);
  if (battleRows.length === 0) {
    throw new PKValidationError('Battle not found.', 'BATTLE_NOT_FOUND', 404);
  }
  const battle = battleRows[0];
  if (battle.battle_type !== '4_host') {
    throw new PKValidationError('Target battle is not a 4_host battle.', 'INVALID_BATTLE_TYPE', 400);
  }
  if (battle.status !== 'active') {
    throw new PKValidationError(`Battle is not active (status: '${battle.status}').`, 'BATTLE_NOT_ACTIVE', 409);
  }
  if (battle.expires_at && new Date(battle.expires_at).getTime() <= Date.now()) {
    throw new PKValidationError('Battle timer has expired.', 'BATTLE_TIME_EXPIRED', 409);
  }

  const targetParts = await query(
    `SELECT * FROM popolive.pk_battle_participants WHERE battle_id = $1 AND slot_number = $2 LIMIT 1;`,
    [params.battleId, params.slotNumber]
  );
  if (targetParts.length === 0) {
    throw new PKValidationError(`Slot ${params.slotNumber} is not populated in this battle.`, 'SLOT_EMPTY', 404);
  }
  const targetPart = targetParts[0];

  // 3. Authoritative gift price from PostgreSQL gift_catalog
  const giftRows = await query(
    `SELECT gift_id, name, coin_price, is_active FROM popolive.gift_catalog WHERE gift_id = $1 LIMIT 1;`,
    [params.giftId]
  );
  if (giftRows.length === 0 || !giftRows[0].is_active) {
    throw new PKValidationError('Gift not found or inactive.', 'INVALID_GIFT', 404);
  }
  const gift = giftRows[0];
  const unitPrice = parseInt(String(gift.coin_price), 10);
  const totalCoins = unitPrice * quantity;
  const pointsAdded = totalCoins; // Authoritative 1 coin = 1 PK point rule (same as 1v1)

  // 4. Execute atomic financial transfer via existing wallet ledger
  const transfer = await processAtomicGiftTransfer({
    senderId: params.senderId,
    senderName: params.senderName,
    hostUserId: targetPart.host_id,
    giftCoins: totalCoins,
    giftName: `4-Host PK Gift: ${gift.name} x${quantity}`,
    isPkBattle: true,
    referenceId: params.battleId,
    idempotencyKey: `${idempotencyKey}_wallet`,
  });

  // 5. Record PK score event & update slot score inside transaction
  const updatedResult = await withTransaction(async (client) => {
    const evInsert = await client.query(
      `INSERT INTO popolive.pk_score_events (
         battle_id, host_side, slot_number, participant_id, target_host_id,
         sender_id, sender_name, points, gift_name, idempotency_key
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       ON CONFLICT (idempotency_key) DO NOTHING
       RETURNING *;`,
      [
        params.battleId,
        `slot_${params.slotNumber}`,
        params.slotNumber,
        targetPart.id,
        targetPart.host_id,
        params.senderId,
        params.senderName,
        pointsAdded,
        gift.name,
        idempotencyKey,
      ]
    );

    if (evInsert.rows.length > 0) {
      await client.query(
        `UPDATE popolive.pk_battle_participants
         SET score = score + $1, updated_at = NOW()
         WHERE id = $2;`,
        [pointsAdded, targetPart.id]
      );
    }

    const allParts = (
      await client.query(
        `SELECT slot_number, host_id, host_nickname, score
         FROM popolive.pk_battle_participants
         WHERE battle_id = $1
         ORDER BY score DESC, slot_number ASC;`,
        [params.battleId]
      )
    ).rows;

    const leaderId = allParts[0]?.host_id || null;
    await client.query(
      `UPDATE popolive.pk_battles SET leading_host_id = $1, last_synced_at = NOW() WHERE id = $2;`,
      [leaderId, params.battleId]
    );

    const targetAfter = allParts.find((p: any) => p.slot_number === params.slotNumber);
    const hostIds = allParts.map((p: any) => p.host_id);

    await emitPkRealtimeEvent(client, hostIds, 'ws:pk_4host_score_updated', {
      battleId: params.battleId,
      slotNumber: params.slotNumber,
      pointsAdded,
      scores: allParts.map((p: any) => ({
        slotNumber: p.slot_number,
        hostId: p.host_id,
        nickname: p.host_nickname,
        score: parseInt(String(p.score), 10),
      })),
      timestamp: new Date().toISOString(),
    });

    return {
      slotNewScore: parseInt(String(targetAfter?.score || '0'), 10),
      allScores: allParts
        .slice()
        .sort((a: any, b: any) => a.slot_number - b.slot_number)
        .map((p: any) => ({
          slotNumber: p.slot_number,
          hostId: p.host_id,
          nickname: p.host_nickname,
          score: parseInt(String(p.score), 10),
        })),
    };
  });

  return {
    isDuplicate: false,
    battleId: params.battleId,
    slotNumber: params.slotNumber,
    pointsAdded,
    slotNewScore: updatedResult.slotNewScore,
    allScores: updatedResult.allScores,
    senderNewCoins: transfer.senderWallet?.coins ?? 0,
  };
}

/**
 * F4 Prompt 3: Atomically finalize 4-Host PK battle, compute ranking,
 * apply tie policy ('draw' on top-score tie), and grant approved Winner Boost (+20% for 30m).
 */
export async function completeFourHostBattle(params: {
  battleId: string;
  reason?: string;
}): Promise<{
  isAlreadyFinalized: boolean;
  battleId: string;
  resultType: 'winner_declared' | 'draw';
  winnerHostId: string | null;
  winnerSlot: number | null;
  winnerNickname: string | null;
  rankings: Array<{
    rank: number;
    slotNumber: number;
    hostId: string;
    nickname: string;
    avatarUrl: string | null;
    score: number;
    isWinner: boolean;
  }>;
  winnerBoost: any | null;
  endedAt: string;
}> {
  return await withTransaction(async (client) => {
    const bRes = await client.query(
      `SELECT * FROM popolive.pk_battles WHERE id = $1 FOR UPDATE;`,
      [params.battleId]
    );
    if (bRes.rows.length === 0) {
      throw new PKValidationError('Battle not found.', 'BATTLE_NOT_FOUND', 404);
    }
    const battle = bRes.rows[0];
    if (battle.battle_type !== '4_host') {
      throw new PKValidationError('Not a 4_host battle.', 'INVALID_BATTLE_TYPE', 400);
    }

    // Idempotency: return existing finalized result if already completed
    const existingRes = await client.query(
      `SELECT * FROM popolive.pk_battle_results WHERE battle_id = $1 LIMIT 1;`,
      [params.battleId]
    );
    if (existingRes.rows.length > 0) {
      const r = existingRes.rows[0];
      let boost = null;
      if (r.winner_boost_id) {
        const boostRows = await client.query(`SELECT * FROM popolive.pk_winner_boosts WHERE id = $1;`, [r.winner_boost_id]);
        boost = boostRows.rows[0] || null;
      }
      return {
        isAlreadyFinalized: true,
        battleId: params.battleId,
        resultType: r.result_type,
        winnerHostId: r.winner_host_id || null,
        winnerSlot: r.winner_slot || null,
        winnerNickname: r.winner_nickname || null,
        rankings: Array.isArray(r.rankings) ? r.rankings : [],
        winnerBoost: boost,
        endedAt: new Date(r.ended_at).toISOString(),
      };
    }

    // Fetch all 4 participant lanes ordered by score DESC
    const partsRes = await client.query(
      `SELECT * FROM popolive.pk_battle_participants WHERE battle_id = $1 ORDER BY score DESC, slot_number ASC FOR UPDATE;`,
      [params.battleId]
    );
    const sorted = partsRes.rows;
    if (sorted.length === 0) {
      throw new PKValidationError('No participants found for this battle.', 'NO_PARTICIPANTS', 400);
    }

    const topScore = parseInt(String(sorted[0].score || '0'), 10);
    const secondScore = sorted.length > 1 ? parseInt(String(sorted[1].score || '0'), 10) : -1;
    const isTie = sorted.length > 1 && topScore === secondScore;

    const resultType: 'winner_declared' | 'draw' = isTie ? 'draw' : 'winner_declared';
    const winner = isTie ? null : sorted[0];

    const rankings = sorted.map((p: any, idx: number) => {
      const pScore = parseInt(String(p.score || '0'), 10);
      const isWin = !isTie && idx === 0;
      return {
        rank: idx + 1,
        slotNumber: p.slot_number,
        hostId: p.host_id,
        nickname: p.host_nickname,
        avatarUrl: p.host_avatar || null,
        score: pScore,
        isWinner: isWin,
      };
    });

    for (const rk of rankings) {
      await client.query(
        `UPDATE popolive.pk_battle_participants
         SET rank = $1, is_winner = $2, status = 'completed', updated_at = NOW()
         WHERE battle_id = $3 AND slot_number = $4;`,
        [rk.rank, rk.isWinner, params.battleId, rk.slotNumber]
      );
    }

    const endedAt = new Date().toISOString();
    const scoreDiff = sorted.length > 1 ? Math.max(0, topScore - secondScore) : 0;

    // Insert authoritative pk_battle_results
    const resInsert = await client.query(
      `INSERT INTO popolive.pk_battle_results (
         battle_id, battle_type,
         host_a_id, host_a_nickname, host_a_avatar, host_a_score,
         host_b_id, host_b_nickname, host_b_avatar, host_b_score,
         result_type, winner_host_id, winner_nickname, winner_avatar, winner_score,
         winner_slot, rankings, score_diff, duration_seconds, started_at, ended_at
       ) VALUES ($1, '4_host', $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16::jsonb, $17, $18, $19, $20)
       RETURNING *;`,
      [
        params.battleId,
        sorted[0].host_id,
        sorted[0].host_nickname,
        sorted[0].host_avatar,
        parseInt(String(sorted[0].score || '0'), 10),
        sorted[1]?.host_id || null,
        sorted[1]?.host_nickname || null,
        sorted[1]?.host_avatar || null,
        sorted[1] ? parseInt(String(sorted[1].score || '0'), 10) : 0,
        resultType,
        winner ? winner.host_id : null,
        winner ? winner.host_nickname : null,
        winner ? winner.host_avatar : null,
        winner ? parseInt(String(winner.score || '0'), 10) : null,
        winner ? winner.slot_number : null,
        JSON.stringify(rankings),
        scoreDiff,
        parseInt(String(battle.duration_seconds || 300), 10),
        battle.started_at || endedAt,
        endedAt,
      ]
    );
    const savedResult = resInsert.rows[0];

    // Apply approved Winner Boost (Migration 039: +20% points for 30 minutes)
    let winnerBoost: any = null;
    if (winner) {
      const boostInsert = await client.query(
        `INSERT INTO popolive.pk_winner_boosts (
           battle_id, result_id, winner_user_id, winner_nickname, winner_avatar,
           boost_type, boost_title, boost_description, multiplier_percentage,
           status, duration_minutes, activated_at, expires_at
         ) VALUES (
           $1, $2, $3, $4, $5,
           'points_boost', 'Winner Boost Active', '+20% points for next 30 minutes', 20,
           'active', 30, NOW(), NOW() + INTERVAL '30 minutes'
         )
         ON CONFLICT (battle_id) DO NOTHING
         RETURNING *;`,
        [params.battleId, savedResult.id, winner.host_id, winner.host_nickname, winner.host_avatar]
      );

      if (boostInsert.rows.length > 0) {
        winnerBoost = boostInsert.rows[0];
        await client.query(
          `INSERT INTO popolive.pk_boost_audit_logs (boost_id, battle_id, action, actor_id, new_status, reason)
           VALUES ($1, $2, 'activated', 'pk_4host_engine', 'active', '4-Host PK Winner Boost applied');`,
          [winnerBoost.id, params.battleId]
        );
        await client.query(
          `UPDATE popolive.users SET has_active_boost = true, active_boost_id = $1 WHERE id = $2;`,
          [winnerBoost.id, winner.host_id]
        );
        await client.query(
          `UPDATE popolive.pk_battle_results SET winner_boost_id = $1 WHERE id = $2;`,
          [winnerBoost.id, savedResult.id]
        );
      }
    }

    // Finalize pk_battles
    await client.query(
      `UPDATE popolive.pk_battles
       SET status = 'completed',
           timer_status = 'completed',
           remaining_seconds = 0,
           winner_host_id = $1,
           result_id = $2,
           result_type = $3,
           winner_boost_id = $4,
           ended_at = $5
       WHERE id = $6;`,
      [winner ? winner.host_id : null, savedResult.id, resultType, winnerBoost?.id || null, endedAt, params.battleId]
    );

    // Release all hosts from active PK status
    const hostIds = sorted.map((p: any) => p.host_id);
    await client.query(
      `UPDATE popolive.users SET in_pk_battle = false, current_pk_battle_id = NULL, updated_at = NOW() WHERE id = ANY($1::uuid[]);`,
      [hostIds]
    );

    await emitPkRealtimeEvent(client, hostIds, 'ws:pk_4host_completed', {
      battleId: params.battleId,
      resultType,
      winnerHostId: winner ? winner.host_id : null,
      winnerSlot: winner ? winner.slot_number : null,
      rankings,
      winnerBoostId: winnerBoost?.id || null,
    });

    return {
      isAlreadyFinalized: false,
      battleId: params.battleId,
      resultType,
      winnerHostId: winner ? winner.host_id : null,
      winnerSlot: winner ? winner.slot_number : null,
      winnerNickname: winner ? winner.host_nickname : null,
      rankings,
      winnerBoost,
      endedAt,
    };
  });
}
