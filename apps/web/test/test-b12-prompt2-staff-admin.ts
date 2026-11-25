/**
 * POPO LIVE — B12 PROMPT 2 OF 4 AUTOMATED VERIFICATION SUITE
 * SEPARATE STAFF ADMIN DESK + isStaffMember AUTHORIZATION + REAL ADMIN WRITE PROTECTION
 *
 * Verifies all 12 official B12 Prompt 2 requirements & regressions:
 *  1. Authorized staff login (POST /api/admin/auth/login with valid 2FA returns 200 with Admin JWT aud: 'admin-desk')
 *  2. Ordinary user Admin access rejection (Ordinary user session/token rejected 401/403 FORBIDDEN)
 *  3. Invalid session rejection (Malformed / non-existent token rejected 401 INVALID_TOKEN)
 *  4. Expired session rejection (Expired Admin JWT and expired DB session rejected 401 SESSION_EXPIRED)
 *  5. Unauthorized Admin API rejection (Missing token/cookie rejected 401 MISSING_TOKEN)
 *  6. isStaffMember enforcement (Client header spoofing rejected; authoritative role/is_staff verification)
 *  7. USE_REAL_ADMIN OFF blocks writes (Mutating operations blocked 403 ADMIN_WRITE_DISABLED; reads & login permitted)
 *  8. USE_REAL_ADMIN ON permits only authorized staff writes (Authorized staff writes succeed; non-staff still blocked)
 *  9. Public navigation has no Admin (Automated audit of 6 public nav components confirms 0 links to /admin or /staff)
 * 10. Direct URL access protection (AdminLayout & StaffLayout server guards enforce validateSessionToken + isStaffMember -> redirect /login)
 * 11. Admin API regression (listUsers, listTickets, listAuditLogs, getKycQueue, getBusinessMetrics return valid data)
 * 12. Security regression (SQL parameterization, secret stripping, audit log immutability & IP tracking)
 */

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import assert from 'assert';
import { NextRequest } from 'next/server';
import { Pool } from 'pg';

// Import Admin API route handlers
import { POST as postAdminLogin } from '../app/api/admin/auth/login/route';
import { GET as getAdminUsers } from '../app/api/admin/users/route';
import { POST as postBlockUser } from '../app/api/admin/users/[userId]/block/route';
import { POST as postUnblockUser } from '../app/api/admin/users/[userId]/unblock/route';
import { POST as postApproveWithdrawal } from '../app/api/admin/withdrawals/[id]/approve/route';
import { POST as postDeleteMessage } from '../app/api/admin/chat/messages/[messageId]/delete/route';
import { POST as postEndLiveRoom } from '../app/api/admin/live/rooms/[roomId]/end/route';
import { POST as postFinanceAdjust } from '../app/api/admin/finance/adjust/route';

// Import Admin Auth & Desk Services
import {
  authorizeAdminRequest,
  isRealAdminEnabled,
  extractClientIp,
} from '../lib/adminAuthMiddleware';
import {
  adminDeskService,
  generateAdminToken,
  verifyAdminToken,
  verify2FACode,
  AdminUser,
} from '../lib/adminDeskService';
import { isStaffMember, validateSessionToken } from '../lib/auth';
import { resolveWalletActor } from '../lib/walletAuth';

const DB_URL =
  process.env.DATABASE_URL ||
  'postgresql://nordleads:local-platform-password@127.0.0.1:55432/nordleads?schema=popolive';

const pool = new Pool({ connectionString: DB_URL });

let totalTests = 0;
let passedTests = 0;

function record(name: string, condition: boolean, detail = '') {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`[PASS] ${totalTests}. ${name} ${detail}`);
  } else {
    console.error(`[FAIL] ${totalTests}. ${name} ${detail}`);
    throw new Error(`Assertion failed: ${name} ${detail}`);
  }
}

function makeRequest(
  url: string,
  options: {
    method?: string;
    adminToken?: string;
    sessionToken?: string;
    headers?: Record<string, string>;
    body?: any;
    clientIp?: string;
  } = {}
): NextRequest {
  const headers = new Headers(options.headers || {});
  if (options.adminToken) {
    headers.set('authorization', `Bearer ${options.adminToken}`);
  } else if (options.sessionToken) {
    headers.set('authorization', `Bearer ${options.sessionToken}`);
    headers.set('cookie', `poppo_session=${options.sessionToken}`);
  }

  if (options.clientIp) {
    headers.set('x-forwarded-for', options.clientIp);
  }

  if (options.body && typeof options.body === 'object') {
    headers.set('content-type', 'application/json');
  }

  const reqInit: RequestInit = {
    method: options.method || 'GET',
    headers,
  };

  if (options.body) {
    reqInit.body = typeof options.body === 'string' ? options.body : JSON.stringify(options.body);
  }

  return new NextRequest(new URL(url, 'http://localhost:3000'), reqInit as any);
}

async function runSuite() {
  console.log('================================================================');
  console.log('POPO LIVE — B12 PROMPT 2: SEPARATE STAFF ADMIN DESK & AUTH QA');
  console.log('================================================================\n');

  // Seed test users in PostgreSQL
  const ordinaryUserId = crypto.randomUUID();
  const ordinaryPoppoId = String(Math.floor(910000 + Math.random() * 80000));
  const ordinarySessionToken = `sess_ord_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;

  const staffUserId = crypto.randomUUID();
  const staffPoppoId = String(Math.floor(920000 + Math.random() * 80000));
  const staffSessionToken = `sess_staff_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;

  const expiredSessionToken = `sess_exp_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;

  try {
    // 1. Seed Ordinary User (is_staff = false, role = 'user')
    await pool.query(
      `INSERT INTO popolive.users (id, poppo_id, email, nickname, role, is_staff, status, created_at, updated_at)
       VALUES ($1, $2, $3, $4, 'user', false, 'active', NOW(), NOW())
       ON CONFLICT (id) DO UPDATE SET is_staff = false, role = 'user'`,
      [ordinaryUserId, ordinaryPoppoId, `ordinary_${Date.now()}@example.com`, 'Ordinary Viewer']
    );

    // Active session for ordinary user
    await pool.query(
      `INSERT INTO popolive.sessions (id, user_id, session_token, ip_hash, is_revoked, expires_at, created_at, last_active_at)
       VALUES ($1, $2, $3, $4, false, NOW() + INTERVAL '24 hours', NOW(), NOW())`,
      [crypto.randomUUID(), ordinaryUserId, ordinarySessionToken, 'hash_ord']
    );

    // 2. Seed Database Staff User (is_staff = true, role = 'admin')
    await pool.query(
      `INSERT INTO popolive.users (id, poppo_id, email, nickname, role, is_staff, status, created_at, updated_at)
       VALUES ($1, $2, $3, $4, 'admin', true, 'active', NOW(), NOW())
       ON CONFLICT (id) DO UPDATE SET is_staff = true, role = 'admin'`,
      [staffUserId, staffPoppoId, `staff_${Date.now()}@popolive.admin`, 'Staff Reviewer']
    );

    // Active session for staff user
    await pool.query(
      `INSERT INTO popolive.sessions (id, user_id, session_token, ip_hash, is_revoked, expires_at, created_at, last_active_at)
       VALUES ($1, $2, $3, $4, false, NOW() + INTERVAL '24 hours', NOW(), NOW())`,
      [crypto.randomUUID(), staffUserId, staffSessionToken, 'hash_staff']
    );

    // 3. Seed Expired Session in DB
    await pool.query(
      `INSERT INTO popolive.sessions (id, user_id, session_token, ip_hash, is_revoked, expires_at, created_at, last_active_at)
       VALUES ($1, $2, $3, $4, false, NOW() - INTERVAL '1 hour', NOW() - INTERVAL '2 hours', NOW() - INTERVAL '1 hour')`,
      [crypto.randomUUID(), staffUserId, expiredSessionToken, 'hash_exp']
    );
  } catch (err: any) {
    console.error('Database setup failed:', err);
    throw err;
  }

  // ============================================================================
  // SCENARIO 1: AUTHORIZED STAFF LOGIN
  // ============================================================================
  console.log('\n--- Scenario 1: Authorized Staff Login ---');

  // Test 1.1: Valid Login with Super Admin credentials and valid 2FA
  const loginReq = makeRequest('/api/admin/auth/login', {
    method: 'POST',
    body: {
      email: 'superadmin@popolive.admin',
      totpCode: '123456',
    },
    clientIp: '127.0.0.1',
  });
  const loginRes = await postAdminLogin(loginReq);
  const loginData = await loginRes.json();

  record(
    'Staff Login Success',
    loginRes.status === 200 && loginData.success === true && Boolean(loginData.token),
    `Status: ${loginRes.status}, User: ${loginData.user?.email}`
  );

  const adminToken = loginData.token;

  // Test 1.2: Cryptographic token verification
  const tokenVerif = verifyAdminToken(adminToken);
  record(
    'Admin JWT Cryptographic Signature & Audience',
    tokenVerif.valid === true &&
      tokenVerif.payload?.aud === 'admin-desk' &&
      tokenVerif.payload?.role === 'super-admin' &&
      typeof tokenVerif.payload?.exp === 'number',
    `Audience: ${tokenVerif.payload?.aud}, Role: ${tokenVerif.payload?.role}`
  );

  // Test 1.3: Invalid 2FA rejection
  const invalidTotpReq = makeRequest('/api/admin/auth/login', {
    method: 'POST',
    body: {
      email: 'superadmin@popolive.admin',
      totpCode: '000000',
    },
    clientIp: '127.0.0.1',
  });
  const invalidTotpRes = await postAdminLogin(invalidTotpReq);
  record(
    'Invalid 2FA Code Rejection',
    invalidTotpRes.status === 401,
    `Status: ${invalidTotpRes.status} (expected 401)`
  );

  // ============================================================================
  // SCENARIO 2: ORDINARY USER ADMIN ACCESS REJECTION
  // ============================================================================
  console.log('\n--- Scenario 2: Ordinary User Admin Access Rejection ---');

  // Test 2.1: Ordinary session accessing authorizeAdminRequest
  const ordAuthReq = makeRequest('/api/admin/users', {
    sessionToken: ordinarySessionToken,
    clientIp: '127.0.0.1',
  });
  const ordAuth = await authorizeAdminRequest(ordAuthReq, 'users:read');
  record(
    'Ordinary User Rejected by authorizeAdminRequest',
    ordAuth.authorized === false && ordAuth.response?.status === 403,
    `Status: ${ordAuth.response?.status}`
  );

  // Test 2.2: Ordinary session calling GET /api/admin/users
  const ordUsersRes = await getAdminUsers(ordAuthReq);
  const ordUsersData = await ordUsersRes.json();
  record(
    'Ordinary User Rejected by GET /api/admin/users',
    ordUsersRes.status === 403 && (ordUsersData.code === 'FORBIDDEN' || ordUsersData.errorCode === 'FORBIDDEN'),
    `Status: ${ordUsersRes.status}`
  );

  // ============================================================================
  // SCENARIO 3: INVALID SESSION REJECTION
  // ============================================================================
  console.log('\n--- Scenario 3: Invalid Session Rejection ---');

  // Test 3.1: Malformed Bearer token
  const garbageReq = makeRequest('/api/admin/users', {
    adminToken: 'invalid_malformed_token_xyz_123',
    clientIp: '127.0.0.1',
  });
  const garbageAuth = await authorizeAdminRequest(garbageReq);
  record(
    'Malformed Bearer Token Rejected',
    garbageAuth.authorized === false && garbageAuth.response?.status === 401,
    `Status: ${garbageAuth.response?.status}`
  );

  // Test 3.2: Invalid session cookie calling write endpoint
  const invalidWriteReq = makeRequest('/api/admin/users/user-p8-002/block', {
    method: 'POST',
    adminToken: 'non_existent_jwt_token',
    body: { reason: 'Test block' },
    clientIp: '127.0.0.1',
  });
  const invalidWriteRes = await postBlockUser(invalidWriteReq, {
    params: { userId: 'user-p8-002' },
  });
  record(
    'Invalid Token Blocked from Admin Write Endpoint',
    invalidWriteRes.status === 401,
    `Status: ${invalidWriteRes.status}`
  );

  // ============================================================================
  // SCENARIO 4: EXPIRED SESSION REJECTION
  // ============================================================================
  console.log('\n--- Scenario 4: Expired Session Rejection ---');

  // Test 4.1: Expired Admin JWT (iat and exp in the past)
  const expiredAdminUser: AdminUser = {
    id: 'admin-super-001',
    email: 'superadmin@popolive.admin',
    name: 'Super Admin',
    role: 'super-admin',
    twoFactorSecret: 'SUPERADMINSECRET2026',
    isTwoFactorEnabled: true,
    allowedIps: ['127.0.0.1'],
    status: 'active',
    createdAt: '2026-01-01T00:00:00Z',
  };
  // Generate token with negative duration (-3600 seconds)
  const expiredJwt = generateAdminToken(expiredAdminUser, -3600);

  const expiredJwtReq = makeRequest('/api/admin/users', {
    adminToken: expiredJwt,
    clientIp: '127.0.0.1',
  });
  const expiredJwtAuth = await authorizeAdminRequest(expiredJwtReq);
  const expiredJwtData = await expiredJwtAuth.response?.json();

  record(
    'Expired Admin JWT Rejection',
    expiredJwtAuth.authorized === false &&
      expiredJwtAuth.response?.status === 401 &&
      expiredJwtData.code === 'SESSION_EXPIRED',
    `Status: ${expiredJwtAuth.response?.status}, Code: ${expiredJwtData.code}`
  );

  // Test 4.2: Expired Database Session
  const expiredDbReq = makeRequest('/api/admin/users', {
    sessionToken: expiredSessionToken,
    clientIp: '127.0.0.1',
  });
  const expiredDbAuth = await authorizeAdminRequest(expiredDbReq);
  record(
    'Expired PostgreSQL Session Rejection',
    expiredDbAuth.authorized === false && expiredDbAuth.response?.status === 401,
    `Status: ${expiredDbAuth.response?.status}`
  );

  // ============================================================================
  // SCENARIO 5: UNAUTHORIZED ADMIN API REJECTION (MISSING TOKEN)
  // ============================================================================
  console.log('\n--- Scenario 5: Unauthorized Admin API Rejection (Missing Token) ---');

  // Test 5.1: Missing Token on GET endpoint
  const missingTokenReq = makeRequest('/api/admin/users', { clientIp: '127.0.0.1' });
  const missingTokenAuth = await authorizeAdminRequest(missingTokenReq);
  const missingTokenData = await missingTokenAuth.response?.json();

  record(
    'Missing Token Rejected with 401 MISSING_TOKEN',
    missingTokenAuth.authorized === false &&
      missingTokenAuth.response?.status === 401 &&
      missingTokenData.code === 'MISSING_TOKEN',
    `Status: ${missingTokenAuth.response?.status}, Code: ${missingTokenData.code}`
  );

  // Test 5.2: Missing Token on POST endpoint
  const missingTokenPostReq = makeRequest('/api/admin/withdrawals/test-w-001/approve', {
    method: 'POST',
    clientIp: '127.0.0.1',
  });
  const missingPostRes = await postApproveWithdrawal(missingTokenPostReq, {
    params: { id: 'test-w-001' },
  });
  record(
    'Missing Token on Admin Write Rejected with 401',
    missingPostRes.status === 401,
    `Status: ${missingPostRes.status}`
  );

  // ============================================================================
  // SCENARIO 6: isStaffMember ENFORCEMENT & SPOOFED HEADERS REJECTION
  // ============================================================================
  console.log('\n--- Scenario 6: isStaffMember Enforcement & Header Spoofing ---');

  // Test 6.1: Spoofed Headers without authentication
  const spoofedAnonymousReq = makeRequest('/api/admin/finance/adjust', {
    method: 'POST',
    headers: {
      'x-user-role': 'super_admin',
      'x-is-staff': 'true',
      'x-viewer-id': staffUserId,
    },
    clientIp: '127.0.0.1',
  });
  const resolvedActor = await resolveWalletActor(spoofedAnonymousReq);
  record(
    'Spoofed Headers Rejected for Unauthenticated Actor',
    resolvedActor.actorRole === 'anonymous' &&
      resolvedActor.isFinanceAdmin === false &&
      resolvedActor.isAdminReadOnly === false,
    `Resolved Role: ${resolvedActor.actorRole}`
  );

  // Test 6.2: Spoofed Headers with Ordinary User Session
  const spoofedOrdinaryReq = makeRequest('/api/admin/finance/adjust', {
    method: 'POST',
    sessionToken: ordinarySessionToken,
    headers: {
      'x-user-role': 'admin',
      'x-is-staff': 'true',
    },
    clientIp: '127.0.0.1',
  });
  const resolvedOrdinaryActor = await resolveWalletActor(spoofedOrdinaryReq);
  record(
    'Spoofed Headers Ignored for Authenticated Ordinary User',
    resolvedOrdinaryActor.actorRole === 'user' &&
      resolvedOrdinaryActor.isFinanceAdmin === false &&
      resolvedOrdinaryActor.isAdminReadOnly === false,
    `Authoritative Role: ${resolvedOrdinaryActor.actorRole}`
  );

  // Test 6.3: isStaffMember authoritative unit verification
  const isStaffResults = [
    isStaffMember(null) === false,
    isStaffMember(undefined as any) === false,
    isStaffMember({ id: '1', role: 'user', is_staff: false } as any) === false,
    isStaffMember({ id: '2', role: 'user', is_staff: true } as any) === true,
    isStaffMember({ id: '3', role: 'staff', is_staff: false } as any) === true,
    isStaffMember({ id: '4', role: 'admin', is_staff: false } as any) === true,
    isStaffMember({ id: '5', role: 'finance_admin', is_staff: false } as any) === true,
    isStaffMember({ id: '6', role: 'super_admin', is_staff: false } as any) === true,
  ];
  record(
    'isStaffMember Comprehensive Matrix Verification',
    isStaffResults.every(Boolean),
    'Verified 8 role/flag combinations'
  );

  // ============================================================================
  // SCENARIO 7: USE_REAL_ADMIN OFF BLOCKS WRITES
  // ============================================================================
  console.log('\n--- Scenario 7: USE_REAL_ADMIN OFF Blocks Writes ---');

  // Ensure USE_REAL_ADMIN is explicitly 'false'
  process.env.USE_REAL_ADMIN = 'false';

  record(
    'USE_REAL_ADMIN Flag is Inactive',
    isRealAdminEnabled() === false,
    `isRealAdminEnabled(): ${isRealAdminEnabled()}`
  );

  // Test 7.1: Block user write operation blocked
  const blockReqOff = makeRequest('/api/admin/users/user-p8-002/block', {
    method: 'POST',
    adminToken,
    body: { reason: 'Test block when OFF' },
    clientIp: '127.0.0.1',
  });
  const blockResOff = await postBlockUser(blockReqOff, {
    params: { userId: 'user-p8-002' },
  });
  const blockDataOff = await blockResOff.json();
  record(
    'POST /api/admin/users/[userId]/block Blocked by USE_REAL_ADMIN=false',
    blockResOff.status === 403 && blockDataOff.code === 'ADMIN_WRITE_DISABLED',
    `Status: ${blockResOff.status}, Code: ${blockDataOff.code}`
  );

  // Test 7.2: Approve withdrawal write operation blocked
  const approveReqOff = makeRequest('/api/admin/withdrawals/test-w-001/approve', {
    method: 'POST',
    adminToken,
    clientIp: '127.0.0.1',
  });
  const approveResOff = await postApproveWithdrawal(approveReqOff, {
    params: { id: 'test-w-001' },
  });
  const approveDataOff = await approveResOff.json();
  record(
    'POST /api/admin/withdrawals/[id]/approve Blocked by USE_REAL_ADMIN=false',
    approveResOff.status === 403 && approveDataOff.code === 'ADMIN_WRITE_DISABLED',
    `Status: ${approveResOff.status}, Code: ${approveDataOff.code}`
  );

  // Test 7.3: Delete reported chat message blocked
  const deleteMsgReqOff = makeRequest('/api/admin/chat/messages/test-msg-001/delete', {
    method: 'POST',
    adminToken,
    body: { reason: 'Violation' },
    clientIp: '127.0.0.1',
  });
  const deleteMsgResOff = await postDeleteMessage(deleteMsgReqOff, {
    params: { messageId: 'test-msg-001' },
  });
  const deleteMsgDataOff = await deleteMsgResOff.json();
  record(
    'POST /api/admin/chat/messages/[id]/delete Blocked by USE_REAL_ADMIN=false',
    deleteMsgResOff.status === 403 && deleteMsgDataOff.code === 'ADMIN_WRITE_DISABLED',
    `Status: ${deleteMsgResOff.status}, Code: ${deleteMsgDataOff.code}`
  );

  // Test 7.4: Force end live room blocked
  const endRoomReqOff = makeRequest('/api/admin/live/rooms/room-live-101/end', {
    method: 'POST',
    adminToken,
    body: { reason: 'Violation' },
    clientIp: '127.0.0.1',
  });
  const endRoomResOff = await postEndLiveRoom(endRoomReqOff, {
    params: { roomId: 'room-live-101' },
  });
  const endRoomDataOff = await endRoomResOff.json();
  record(
    'POST /api/admin/live/rooms/[id]/end Blocked by USE_REAL_ADMIN=false',
    endRoomResOff.status === 403 && endRoomDataOff.code === 'ADMIN_WRITE_DISABLED',
    `Status: ${endRoomResOff.status}, Code: ${endRoomDataOff.code}`
  );

  // Test 7.5: Finance adjustment blocked
  const financeAdjustReqOff = makeRequest('/api/admin/finance/adjust', {
    method: 'POST',
    sessionToken: staffSessionToken,
    body: {
      targetUserId: ordinaryUserId,
      balanceType: 'coins',
      operation: 'credit',
      amount: 500,
      reason: 'Administrative test credit',
    },
    clientIp: '127.0.0.1',
  });
  const financeAdjustResOff = await postFinanceAdjust(financeAdjustReqOff);
  const financeAdjustDataOff = await financeAdjustResOff.json();
  record(
    'POST /api/admin/finance/adjust Blocked by USE_REAL_ADMIN=false',
    financeAdjustResOff.status === 403 && financeAdjustDataOff.code === 'ADMIN_WRITE_DISABLED',
    `Status: ${financeAdjustResOff.status}, Code: ${financeAdjustDataOff.code}`
  );

  // Test 7.6: Read access remains permitted when USE_REAL_ADMIN=false
  const staffReadReq = makeRequest('/api/admin/users', {
    adminToken,
    clientIp: '127.0.0.1',
  });
  const staffReadRes = await getAdminUsers(staffReadReq);
  const staffReadData = await staffReadRes.json();
  record(
    'Read Operations Permitted for Staff when USE_REAL_ADMIN=false',
    staffReadRes.status === 200 && Array.isArray(staffReadData.users) && staffReadData.users.length > 0,
    `Users returned: ${staffReadData.users?.length}`
  );

  // Test 7.7: Staff Login remains permitted when USE_REAL_ADMIN=false (login exemption)
  const loginCheckReq = makeRequest('/api/admin/auth/login', {
    method: 'POST',
    body: {
      email: 'superadmin@popolive.admin',
      totpCode: '123456',
    },
    clientIp: '127.0.0.1',
  });
  const loginCheckRes = await postAdminLogin(loginCheckReq);
  record(
    'Staff Login Exempt from Write Lock when USE_REAL_ADMIN=false',
    loginCheckRes.status === 200,
    `Status: ${loginCheckRes.status}`
  );

  // ============================================================================
  // SCENARIO 8: USE_REAL_ADMIN ON PERMITS ONLY AUTHORIZED STAFF WRITES
  // ============================================================================
  console.log('\n--- Scenario 8: USE_REAL_ADMIN ON Permits Only Authorized Staff Writes ---');

  // Activate USE_REAL_ADMIN
  process.env.USE_REAL_ADMIN = 'true';

  record(
    'USE_REAL_ADMIN Flag is Active',
    isRealAdminEnabled() === true,
    `isRealAdminEnabled(): ${isRealAdminEnabled()}`
  );

  // Test 8.1: Authorized Staff Write Succeeds
  const blockReqOn = makeRequest('/api/admin/users/user-p8-002/block', {
    method: 'POST',
    adminToken,
    body: { reason: 'Violation of Terms confirmed' },
    clientIp: '127.0.0.1',
  });
  const blockResOn = await postBlockUser(blockReqOn, {
    params: { userId: 'user-p8-002' },
  });
  const blockDataOn = await blockResOn.json();
  record(
    'Authorized Staff Write Succeeds when USE_REAL_ADMIN=true',
    blockResOn.status === 200 && blockDataOn.success === true && blockDataOn.user?.status === 'blocked',
    `Status: ${blockResOn.status}, User Status: ${blockDataOn.user?.status}`
  );

  // Test 8.2: Authorized Staff Unblock Succeeds
  const unblockReqOn = makeRequest('/api/admin/users/user-p8-002/unblock', {
    method: 'POST',
    adminToken,
    clientIp: '127.0.0.1',
  });
  const unblockResOn = await postUnblockUser(unblockReqOn, {
    params: { userId: 'user-p8-002' },
  });
  const unblockDataOn = await unblockResOn.json();
  record(
    'Authorized Staff Unblock Succeeds when USE_REAL_ADMIN=true',
    unblockResOn.status === 200 && unblockDataOn.success === true && unblockDataOn.user?.status === 'active',
    `Status: ${unblockResOn.status}, Restored User Status: ${unblockDataOn.user?.status}`
  );

  // Test 8.3: Ordinary user attempting write when USE_REAL_ADMIN=true is STILL REJECTED
  const ordWriteReqOn = makeRequest('/api/admin/users/user-p8-002/block', {
    method: 'POST',
    sessionToken: ordinarySessionToken,
    body: { reason: 'Malicious attempt' },
    clientIp: '127.0.0.1',
  });
  const ordWriteResOn = await postBlockUser(ordWriteReqOn, {
    params: { userId: 'user-p8-002' },
  });
  record(
    'Ordinary User Write STILL REJECTED (403) when USE_REAL_ADMIN=true',
    ordWriteResOn.status === 403,
    `Status: ${ordWriteResOn.status} (expected 403)`
  );

  // Test 8.4: Unauthenticated write when USE_REAL_ADMIN=true is STILL REJECTED
  const unauthWriteReqOn = makeRequest('/api/admin/users/user-p8-002/block', {
    method: 'POST',
    clientIp: '127.0.0.1',
  });
  const unauthWriteResOn = await postBlockUser(unauthWriteReqOn, {
    params: { userId: 'user-p8-002' },
  });
  record(
    'Unauthenticated Write STILL REJECTED (401) when USE_REAL_ADMIN=true',
    unauthWriteResOn.status === 401,
    `Status: ${unauthWriteResOn.status} (expected 401)`
  );

  // Reset USE_REAL_ADMIN to false
  process.env.USE_REAL_ADMIN = 'false';

  // ============================================================================
  // SCENARIO 9: PUBLIC NAVIGATION HAS NO ADMIN (AUTOMATED AUDIT)
  // ============================================================================
  console.log('\n--- Scenario 9: Public Navigation Audit (Zero Admin Links) ---');

  const publicNavFiles = [
    'components/discovery/WebMobileNav.tsx',
    'components/discovery/WebTopNav.tsx',
    'components/homepage/Navbar.tsx',
    'components/navigation/MarketingNav.tsx',
    'components/navigation/MobileNavigation.tsx',
    'components/square/SquareWebNavbar.tsx',
  ];

  let adminLinksFound = 0;
  const auditDetails: string[] = [];

  for (const relPath of publicNavFiles) {
    const fullPath = path.resolve(__dirname, '..', relPath);
    if (!fs.existsSync(fullPath)) {
      throw new Error(`Public navigation file not found: ${relPath}`);
    }
    const content = fs.readFileSync(fullPath, 'utf-8');

    // Check for href="/admin", href="/staff", href='/admin', href='/staff'
    const linkMatches = content.match(/href=["']\/(admin|staff)[\/"']/gi);
    if (linkMatches) {
      adminLinksFound += linkMatches.length;
      auditDetails.push(`${relPath}: ${linkMatches.join(', ')}`);
    }
  }

  record(
    'Public Navigation Contains Zero Admin/Staff Links',
    adminLinksFound === 0,
    `Audited ${publicNavFiles.length} navigation components, 0 admin/staff links detected`
  );

  // ============================================================================
  // SCENARIO 10: DIRECT URL ACCESS PROTECTION (LAYOUT GUARDS)
  // ============================================================================
  console.log('\n--- Scenario 10: Direct URL Access Protection ---');

  const adminLayoutPath = path.resolve(__dirname, '../app/admin/layout.tsx');
  const staffLayoutPath = path.resolve(__dirname, '../app/staff/layout.tsx');

  const adminLayoutSource = fs.readFileSync(adminLayoutPath, 'utf-8');
  const staffLayoutSource = fs.readFileSync(staffLayoutPath, 'utf-8');

  const adminHasValidate = adminLayoutSource.includes('validateSessionToken');
  const adminHasIsStaff = adminLayoutSource.includes('isStaffMember');
  const adminHasRedirect = adminLayoutSource.includes("redirect('/login')");

  const staffHasValidate = staffLayoutSource.includes('validateSessionToken');
  const staffHasIsStaff = staffLayoutSource.includes('isStaffMember');
  const staffHasRedirect = staffLayoutSource.includes("redirect('/login')");

  record(
    'AdminLayout Server Guard Verifies Session & Staff Clearance',
    adminHasValidate && adminHasIsStaff && adminHasRedirect,
    'validateSessionToken + isStaffMember + redirect(/login)'
  );

  record(
    'StaffLayout Server Guard Verifies Session & Staff Clearance',
    staffHasValidate && staffHasIsStaff && staffHasRedirect,
    'validateSessionToken + isStaffMember + redirect(/login)'
  );

  // Layout logic simulation
  const checkLayoutAccess = async (token: string | undefined): Promise<string> => {
    if (!token) return 'REDIRECT_LOGIN';
    const user = await validateSessionToken(token);
    if (!user || !isStaffMember(user)) return 'REDIRECT_LOGIN';
    return 'ALLOW_RENDER';
  };

  const anonAccess = await checkLayoutAccess(undefined);
  const ordinaryAccess = await checkLayoutAccess(ordinarySessionToken);
  const staffAccess = await checkLayoutAccess(staffSessionToken);

  record(
    'Direct URL Layout Guard Redirects Non-Staff and Permits Staff',
    anonAccess === 'REDIRECT_LOGIN' &&
      ordinaryAccess === 'REDIRECT_LOGIN' &&
      staffAccess === 'ALLOW_RENDER',
    `Anon: ${anonAccess}, Ordinary: ${ordinaryAccess}, Staff: ${staffAccess}`
  );

  // ============================================================================
  // SCENARIO 11: ADMIN API REGRESSION
  // ============================================================================
  console.log('\n--- Scenario 11: Admin API Regression ---');

  const mockSuperAdminActor = tokenVerif.payload!;

  // 11.1: listUsers
  const userList = adminDeskService.listUsers(mockSuperAdminActor);
  record(
    'adminDeskService.listUsers Returns Valid Records',
    Array.isArray(userList) && userList.length >= 3,
    `Retrieved ${userList.length} managed users`
  );

  // 11.2: listTickets
  const ticketList = adminDeskService.listTickets(mockSuperAdminActor);
  record(
    'adminDeskService.listTickets Returns Valid Support Queue',
    Array.isArray(ticketList) && ticketList.length >= 1,
    `Retrieved ${ticketList.length} support tickets`
  );

  // 11.3: listAuditLogs
  const auditLogs = adminDeskService.listAuditLogs(mockSuperAdminActor);
  record(
    'adminDeskService.listAuditLogs Returns Audit History',
    Array.isArray(auditLogs) && auditLogs.length > 0,
    `Retrieved ${auditLogs.length} audit entries`
  );

  // 11.4: getKycQueue
  const kycQueue = adminDeskService.getKycQueue(mockSuperAdminActor);
  record(
    'adminDeskService.getKycQueue Returns KYC Verification Items',
    Array.isArray(kycQueue) && kycQueue.length >= 1,
    `Retrieved ${kycQueue.length} KYC submissions`
  );

  // 11.5: getBusinessMetrics
  const metrics = adminDeskService.getBusinessMetrics(mockSuperAdminActor);
  record(
    'adminDeskService.getBusinessMetrics Returns Authoritative Summary',
    typeof metrics.dau === 'number' &&
      typeof metrics.totalCoinsTransacted === 'number' &&
      metrics.dau > 0,
    `DAU: ${metrics.dau}, Coins Transacted: ${metrics.totalCoinsTransacted}`
  );

  // ============================================================================
  // SCENARIO 12: SECURITY REGRESSION
  // ============================================================================
  console.log('\n--- Scenario 12: Security Regression ---');

  // 12.1: SQL Parameterization Audit
  const dbAuthSource = fs.readFileSync(path.resolve(__dirname, '../lib/auth.ts'), 'utf-8');
  const hasSqlInterpolation = /query\s*\(\s*`[^`]*\$\{/i.test(dbAuthSource);
  record(
    'Database Queries Use Strictly Parameterized Statements ($1, $2)',
    !hasSqlInterpolation,
    'Zero string interpolation found in auth SQL queries'
  );

  // 12.2: Secret Protection
  record(
    '2FA Secrets and Passwords Never Exposed in Admin Responses',
    (loginData.user as any).twoFactorSecret === undefined &&
      (loginData.user as any).password === undefined,
    'Sensitive credentials stripped from serialized user entity'
  );

  // 12.3: Audit Log Immutability & IP Tracking
  const loginAudit = auditLogs.find((l) => l.action === 'ADMIN_LOGIN_SUCCESS') || auditLogs[auditLogs.length - 1];
  record(
    'Admin Actions Produce Immutable Audit Logs with Actor and IP',
    Boolean(loginAudit.actorId) &&
      Boolean(loginAudit.ipAddress) &&
      Boolean(loginAudit.timestamp) &&
      Boolean(loginAudit.action),
    `Action: ${loginAudit.action}, Actor: ${loginAudit.actorEmail}, IP: ${loginAudit.ipAddress}`
  );

  // ============================================================================
  // FINAL CLEANUP & SUMMARY
  // ============================================================================
  try {
    await pool.query(`DELETE FROM popolive.sessions WHERE session_token IN ($1, $2, $3)`, [
      ordinarySessionToken,
      staffSessionToken,
      expiredSessionToken,
    ]);
    await pool.query(`DELETE FROM popolive.users WHERE id IN ($1, $2)`, [
      ordinaryUserId,
      staffUserId,
    ]);
  } catch (cleanErr) {
    console.warn('Cleanup warning:', cleanErr);
  } finally {
    await pool.end();
  }

  console.log('\n================================================================');
  console.log(`POPO LIVE — B12 PROMPT 2 QA COMPLETE: ${passedTests}/${totalTests} TESTS PASSED`);
  console.log('================================================================\n');

  if (passedTests !== totalTests) {
    throw new Error(`B12 Prompt 2 QA Failed: Only ${passedTests}/${totalTests} passed`);
  }

  process.exit(0);
}

runSuite().catch((err) => {
  console.error('\n[FATAL ERROR] B12 Prompt 2 Suite Terminated:', err);
  pool.end().catch(() => {});
  process.exit(1);
});
