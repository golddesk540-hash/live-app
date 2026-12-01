/**
 * KIGIO LIVE — ADMIN DESK AUTHENTICATION & SECURITY MIDDLEWARE (P8-B12)
 * 
 * Enforces:
 * 1. IP Whitelisting / VPN gateway check
 * 2. Admin JWT verification (Audience MUST be 'admin-desk') OR verified staff session via isStaffMember
 * 3. Granular RBAC permission check
 * 4. USE_REAL_ADMIN Write Protection: Write operations (POST, PUT, PATCH, DELETE) require USE_REAL_ADMIN=true
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  verifyAdminToken,
  isIpWhitelisted,
  hasPermission,
  AdminJwtPayload,
  AdminRole,
} from './adminDeskService';
import { validateSessionToken, isStaffMember } from './auth';

export interface AdminAuthResult {
  authorized: boolean;
  actor?: AdminJwtPayload;
  clientIp: string;
  response?: NextResponse;
}

export function isRealAdminEnabled(): boolean {
  return process.env.USE_REAL_ADMIN === 'true';
}

export function extractClientIp(req: NextRequest): string {
  const forwardedFor = req.headers.get('x-forwarded-for');
  if (forwardedFor) {
    return forwardedFor.split(',')[0].trim();
  }
  const realIp = req.headers.get('x-real-ip');
  if (realIp) {
    return realIp.trim();
  }
  return '127.0.0.1';
}

export async function authorizeAdminRequest(
  req: NextRequest,
  requiredPermission?: string
): Promise<AdminAuthResult> {
  const clientIp = extractClientIp(req);

  // 1. IP Whitelist Enforcement
  if (!isIpWhitelisted(clientIp)) {
    return {
      authorized: false,
      clientIp,
      response: NextResponse.json(
        {
          success: false,
          error: 'ACCESS_DENIED: IP address is not whitelisted for Admin Desk',
          code: 'IP_NOT_WHITELISTED',
        },
        { status: 403 }
      ),
    };
  }

  // 2. Token Extraction: Admin Desk Bearer Token or Staff Session Cookie/Header
  let token = '';
  const authHeader = req.headers.get('authorization') || '';
  if (authHeader.startsWith('Bearer ')) {
    token = authHeader.substring(7).trim();
  } else {
    token = req.cookies?.get?.('poppo_session')?.value || '';
  }

  if (!token) {
    return {
      authorized: false,
      clientIp,
      response: NextResponse.json(
        {
          success: false,
          error: 'UNAUTHORIZED: Admin Desk token or Staff session required',
          code: 'MISSING_TOKEN',
        },
        { status: 401 }
      ),
    };
  }

  let actor: AdminJwtPayload | undefined = undefined;

  // 3. Authenticate Token: Admin JWT or Database Session
  const verification = verifyAdminToken(token);
  if (verification.valid && verification.payload) {
    actor = verification.payload;
  } else {
    // If Admin JWT verification failed, check whether it's a valid staff database session
    const sessionUser = await validateSessionToken(token);
    if (sessionUser) {
      if (!isStaffMember(sessionUser)) {
        return {
          authorized: false,
          clientIp,
          response: NextResponse.json(
            {
              success: false,
              error: 'FORBIDDEN: Administrator clearance required.',
              code: 'FORBIDDEN',
            },
            { status: 403 }
          ),
        };
      }
      // Map authoritative database staff record to AdminJwtPayload
      const staffRole: AdminRole =
        sessionUser.role === 'admin' || sessionUser.role === 'super_admin'
          ? 'super-admin'
          : sessionUser.role === 'finance_admin'
          ? 'finance'
          : 'moderator';
      actor = {
        sub: sessionUser.id,
        email: sessionUser.email || `${sessionUser.poppo_id || sessionUser.id}@popolive.admin`,
        name: sessionUser.nickname || 'Staff Member',
        role: staffRole,
        aud: 'admin-desk',
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + 3600,
      };
    } else {
      // Token is neither a valid Admin JWT nor an active PostgreSQL session
      const isExpired = verification.error?.includes('SESSION_EXPIRED');
      const isAudienceMismatch = verification.error?.includes('INVALID_AUDIENCE');
      const status = isExpired ? 401 : isAudienceMismatch ? 403 : 401;

      return {
        authorized: false,
        clientIp,
        response: NextResponse.json(
          {
            success: false,
            error: verification.error || 'INVALID_ADMIN_TOKEN',
            code: isExpired ? 'SESSION_EXPIRED' : isAudienceMismatch ? 'INVALID_AUDIENCE' : 'INVALID_TOKEN',
          },
          { status }
        ),
      };
    }
  }

  // 4. RBAC Permission Check
  if (requiredPermission && !hasPermission(actor.role, requiredPermission)) {
    return {
      authorized: false,
      clientIp,
      actor,
      response: NextResponse.json(
        {
          success: false,
          error: `FORBIDDEN: Role ${actor.role} lacks '${requiredPermission}' permission`,
          code: 'INSUFFICIENT_PERMISSIONS',
        },
        { status: 403 }
      ),
    };
  }

  // 5. USE_REAL_ADMIN Write Protection
  // Official rule: USE_REAL_ADMIN gates write actions for the staff desk only.
  const isWriteMethod = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method.toUpperCase());
  const isLoginEndpoint = req.nextUrl?.pathname?.endsWith('/auth/login') || req.url.includes('/admin/auth/login');

  if (isWriteMethod && !isLoginEndpoint && !isRealAdminEnabled()) {
    return {
      authorized: false,
      clientIp,
      actor,
      response: NextResponse.json(
        {
          success: false,
          error: 'ADMIN_WRITE_DISABLED: Real admin desk modifications are locked by USE_REAL_ADMIN flag.',
          code: 'ADMIN_WRITE_DISABLED',
        },
        { status: 403 }
      ),
    };
  }

  return {
    authorized: true,
    actor,
    clientIp,
  };
}
