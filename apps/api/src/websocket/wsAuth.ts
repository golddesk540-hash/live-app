/**
 * POPO LIVE — REAL-TIME WEBSOCKET AUTHENTICATION
 * 
 * Verifies JWT / session tokens, loads user sessions,
 * and tracks token expiration to trigger automatic disconnect.
 */

import crypto from 'crypto';
import { Pool } from 'pg';
import { WsUserSession } from './wsTypes';

const AUTH_SECRET = process.env.AUTH_SECRET || 'poppo-live-auth-secret-super-secure-key-2026';

let pgPool: Pool | null = null;

export function getDatabasePool(): Pool {
  if (!pgPool) {
    pgPool = new Pool({
      connectionString:
        process.env.DATABASE_URL ||
        'postgresql://nordleads:local-platform-password@127.0.0.1:55432/nordleads?schema=popolive',
      max: 5,
      idleTimeoutMillis: 10000,
      connectionTimeoutMillis: 3000,
    });
  }
  return pgPool;
}

export async function closeDatabasePool(): Promise<void> {
  if (pgPool) {
    await pgPool.end();
    pgPool = null;
  }
}

export class WsAuthService {
  /**
   * Generates a signed stateless token for testing and direct WS authentication
   */
  public static createSignedToken(session: Partial<WsUserSession>, ttlSeconds = 86400): string {
    const expiresAt = Math.floor(Date.now() / 1000) + ttlSeconds;
    const payload = {
      userId: session.userId || 'user-default',
      poppoId: session.poppoId || '1234567',
      nickname: session.nickname || 'PopoUser',
      avatarUrl: session.avatarUrl || '/avatars/default.png',
      role: session.role || 'user',
      isStaff: Boolean(session.isStaff),
      expiresAt,
    };
    const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64url');
    const signature = crypto
      .createHmac('sha256', AUTH_SECRET)
      .update(encodedPayload)
      .digest('base64url');
    return `${encodedPayload}.${signature}`;
  }

  /**
   * Validates a token against database sessions or HMAC signature.
   * Returns WsUserSession if valid, or null if invalid, expired, revoked, or user inactive.
   */
  public static async validateToken(token: string): Promise<WsUserSession | null> {
    if (!token || typeof token !== 'string') return null;

    const trimmedToken = token.trim();
    if (!trimmedToken) return null;

    // 1. Check database session token first (authoritative PostgreSQL sessions)
    try {
      const pool = getDatabasePool();
      const res = await pool.query(
        `SELECT u.id, u.poppo_id, u.nickname, u.avatar_url, u.role, u.status, u.is_staff,
                s.expires_at, s.is_revoked
         FROM popolive.sessions s
         JOIN popolive.users u ON s.user_id = u.id
         WHERE s.session_token = $1
           AND s.is_revoked = false
           AND s.expires_at > CURRENT_TIMESTAMP
           AND u.status NOT IN ('banned', 'suspended', 'closed')
         LIMIT 1`,
        [trimmedToken]
      );

      if (res.rows.length > 0) {
        const r = res.rows[0];
        const expiresAtSeconds = Math.floor(new Date(r.expires_at).getTime() / 1000);

        // Update last_active_at asynchronously on successful connection
        pool.query(
          'UPDATE popolive.sessions SET last_active_at = CURRENT_TIMESTAMP WHERE session_token = $1',
          [trimmedToken]
        ).catch(() => {});

        return {
          userId: String(r.id),
          poppoId: String(r.poppo_id),
          nickname: r.nickname || 'User',
          avatarUrl: r.avatar_url || '/avatars/default.png',
          role: r.role || 'user',
          isStaff: Boolean(r.is_staff),
          expiresAt: expiresAtSeconds,
        };
      }
    } catch (err) {
      // In case DB query fails or throws, log and fall through to HMAC check
      console.error('[WsAuthService] Error validating DB session token:', err);
    }

    // 2. Check for HMAC-signed token structure (stateless fallback / tests)
    const dotIndex = trimmedToken.lastIndexOf('.');
    if (dotIndex > 0) {
      const payloadPart = trimmedToken.substring(0, dotIndex);
      const signaturePart = trimmedToken.substring(dotIndex + 1);

      const expectedSig = crypto
        .createHmac('sha256', AUTH_SECRET)
        .update(payloadPart)
        .digest('base64url');

      if (signaturePart === expectedSig) {
        try {
          const payloadJson = Buffer.from(payloadPart, 'base64url').toString('utf-8');
          const payload = JSON.parse(payloadJson);
          const nowSeconds = Math.floor(Date.now() / 1000);

          if (payload.expiresAt && nowSeconds > payload.expiresAt) {
            return null; // Expired
          }

          return {
            userId: String(payload.userId),
            poppoId: String(payload.poppoId || '1000000'),
            nickname: payload.nickname || 'User',
            avatarUrl: payload.avatarUrl || '/avatars/default.png',
            role: payload.role || 'user',
            isStaff: Boolean(payload.isStaff),
            expiresAt: Number(payload.expiresAt) || (nowSeconds + 86400),
          };
        } catch (_) {
          return null;
        }
      }
    }

    return null;
  }
}
