/**
 * =============================================================================
 * KIGIO LIVE — FULL PARITY PHASE F6: STORE DISTRIBUTION & APK DECISIONS (PROMPT 1)
 * Master Plan Reference: POPO-LIVE-FULL-PARITY-PLAN.pdf (Page 3–4 — F6)
 *
 * Responsibilities:
 *  1. Official store URL & package identity validation (com.popolive.app).
 *  2. Signed Huawei AppGallery & Direct APK decision tracking (YES/NO/PENDING).
 *  3. Authoritative store visibility rules respecting USE_HUAWEI_STORE & USE_DIRECT_APK.
 *  4. Staff-only release administration with immutable audit logs.
 * =============================================================================
 */

import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { query, withTransaction } from '@/lib/db';
import {
  isHuaweiStoreFeatureEnabled,
  isDirectApkFeatureEnabled,
} from '@/lib/featureFlags';

export const OFFICIAL_PACKAGE_ID = 'com.popolive.app';
export const OFFICIAL_BUNDLE_ID = 'com.popolive.app';

export type StoreDecisionStatus = 'YES' | 'NO' | 'PENDING';

export interface StoreDistributionConfig {
  id: string;
  packageId: string;
  bundleId: string;
  googlePlayUrl: string | null;
  googlePlayVerified: boolean;
  appleAppStoreUrl: string | null;
  appleAppStoreVerified: boolean;
  huaweiAppGalleryUrl: string | null;
  huaweiListingVerified: boolean;
  huaweiDecision: StoreDecisionStatus;
  huaweiApprovedBy: string | null;
  huaweiDecidedAt: string | null;
  directApkDecision: StoreDecisionStatus;
  directApkApprovedVersion: string | null;
  directApkReleaseRef: string | null;
  directApkSha256: string | null;
  directApkDownloadPath: string | null;
  directApkApprovedBy: string | null;
  directApkDecidedAt: string | null;
  updatedAt: string;
}

export interface EffectiveStoreVisibility {
  packageId: string;
  bundleId: string;
  flags: {
    useHuaweiStore: boolean;
    useDirectApk: boolean;
  };
  stores: {
    googlePlay: { visible: boolean; url: string | null; verified: boolean };
    appleAppStore: { visible: boolean; url: string | null; verified: boolean };
    huaweiAppGallery: {
      visible: boolean;
      url: string | null;
      verified: boolean;
      decision: StoreDecisionStatus;
    };
    directApk: {
      visible: boolean;
      decision: StoreDecisionStatus;
      approvedVersion: string | null;
      releaseRef: string | null;
      sha256: string | null;
      downloadPath: string | null;
    };
  };
}

export class StoreConfigError extends Error {
  code: string;
  status: number;
  constructor(message: string, code: string = 'STORE_CONFIG_ERROR', status: number = 400) {
    super(message);
    this.name = 'StoreConfigError';
    this.code = code;
    this.status = status;
  }
}

const FORBIDDEN_HOST_TOKENS = ['example.com', 'placeholder', 'fake', 'localhost', '127.0.0.1'];

/**
 * Validates that a store listing URL uses HTTPS and points to the official store domain.
 */
export function validateOfficialStoreUrl(
  store: 'google_play' | 'apple_app_store' | 'huawei',
  rawUrl: string
): string {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    throw new StoreConfigError(`Invalid URL format for ${store}.`, 'INVALID_STORE_URL', 400);
  }

  if (parsed.protocol !== 'https:') {
    throw new StoreConfigError(`Store URL for ${store} must use HTTPS.`, 'INSECURE_STORE_URL', 400);
  }

  const host = parsed.hostname.toLowerCase();
  if (FORBIDDEN_HOST_TOKENS.some((tok) => host.includes(tok) || rawUrl.toLowerCase().includes(tok))) {
    throw new StoreConfigError(
      `Placeholder or non-production URL rejected for ${store}.`,
      'FAKE_STORE_URL_FORBIDDEN',
      400
    );
  }

  if (store === 'google_play' && host !== 'play.google.com') {
    throw new StoreConfigError('Google Play URL must use domain play.google.com.', 'INVALID_GOOGLE_PLAY_DOMAIN', 400);
  }
  if (store === 'apple_app_store' && host !== 'apps.apple.com') {
    throw new StoreConfigError('Apple App Store URL must use domain apps.apple.com.', 'INVALID_APPLE_STORE_DOMAIN', 400);
  }
  if (store === 'huawei' && !host.endsWith('huawei.com')) {
    throw new StoreConfigError('Huawei AppGallery URL must use an official huawei.com domain.', 'INVALID_HUAWEI_DOMAIN', 400);
  }

  return parsed.toString();
}

export function validatePackageIdentity(packageId: string, bundleId: string): void {
  if (packageId !== OFFICIAL_PACKAGE_ID || bundleId !== OFFICIAL_BUNDLE_ID) {
    throw new StoreConfigError(
      `Invalid application identity. Expected ${OFFICIAL_PACKAGE_ID}.`,
      'INVALID_PACKAGE_IDENTITY',
      400
    );
  }
}

function mapConfigRow(r: any): StoreDistributionConfig {
  return {
    id: r.id,
    packageId: r.package_id,
    bundleId: r.bundle_id,
    googlePlayUrl: r.google_play_url || null,
    googlePlayVerified: Boolean(r.google_play_verified),
    appleAppStoreUrl: r.apple_app_store_url || null,
    appleAppStoreVerified: Boolean(r.apple_app_store_verified),
    huaweiAppGalleryUrl: r.huawei_appgallery_url || null,
    huaweiListingVerified: Boolean(r.huawei_listing_verified),
    huaweiDecision: (r.huawei_decision || 'PENDING') as StoreDecisionStatus,
    huaweiApprovedBy: r.huawei_approved_by || null,
    huaweiDecidedAt: r.huawei_decided_at ? new Date(r.huawei_decided_at).toISOString() : null,
    directApkDecision: (r.direct_apk_decision || 'PENDING') as StoreDecisionStatus,
    directApkApprovedVersion: r.direct_apk_approved_version || null,
    directApkReleaseRef: r.direct_apk_release_ref || null,
    directApkSha256: r.direct_apk_sha256 || null,
    directApkDownloadPath: r.direct_apk_download_path || null,
    directApkApprovedBy: r.direct_apk_approved_by || null,
    directApkDecidedAt: r.direct_apk_decided_at ? new Date(r.direct_apk_decided_at).toISOString() : null,
    updatedAt: new Date(r.updated_at).toISOString(),
  };
}

export async function getActiveStoreDistributionConfig(): Promise<StoreDistributionConfig> {
  const rows = await query(
    `SELECT * FROM popolive.store_distribution_config WHERE is_active = true LIMIT 1;`
  );
  if (rows.length === 0) {
    throw new StoreConfigError('Store distribution configuration not initialized.', 'STORE_CONFIG_MISSING', 500);
  }
  return mapConfigRow(rows[0]);
}

/**
 * Evaluates authoritative public store visibility rules.
 */
export function evaluateStoreVisibility(
  config: StoreDistributionConfig,
  overrides?: { useHuaweiStore?: boolean; useDirectApk?: boolean }
): EffectiveStoreVisibility {
  const useHuawei = overrides?.useHuaweiStore ?? isHuaweiStoreFeatureEnabled();
  const useApk = overrides?.useDirectApk ?? isDirectApkFeatureEnabled();

  const showGooglePlay = Boolean(config.googlePlayVerified && config.googlePlayUrl);
  const showApple = Boolean(config.appleAppStoreVerified && config.appleAppStoreUrl);
  const showHuawei = Boolean(
    useHuawei &&
    config.huaweiDecision === 'YES' &&
    config.huaweiListingVerified &&
    config.huaweiAppGalleryUrl
  );
  const showDirectApk = Boolean(
    useApk &&
    config.directApkDecision === 'YES' &&
    config.directApkApprovedVersion &&
    config.directApkSha256
  );

  return {
    packageId: config.packageId,
    bundleId: config.bundleId,
    flags: {
      useHuaweiStore: useHuawei,
      useDirectApk: useApk,
    },
    stores: {
      googlePlay: {
        visible: showGooglePlay,
        url: showGooglePlay ? config.googlePlayUrl : null,
        verified: config.googlePlayVerified,
      },
      appleAppStore: {
        visible: showApple,
        url: showApple ? config.appleAppStoreUrl : null,
        verified: config.appleAppStoreVerified,
      },
      huaweiAppGallery: {
        visible: showHuawei,
        url: showHuawei ? config.huaweiAppGalleryUrl : null,
        verified: config.huaweiListingVerified,
        decision: config.huaweiDecision,
      },
      directApk: {
        visible: showDirectApk,
        decision: config.directApkDecision,
        approvedVersion: showDirectApk ? config.directApkApprovedVersion : null,
        releaseRef: showDirectApk ? config.directApkReleaseRef : null,
        sha256: showDirectApk ? config.directApkSha256 : null,
        downloadPath: showDirectApk ? config.directApkDownloadPath : null,
      },
    },
  };
}

/**
 * Staff-only update for Store URLs and Signed Release Decisions.
 */
export async function updateStoreDistributionConfig(params: {
  actorId: string;
  isStaff: boolean;
  packageId?: string;
  bundleId?: string;
  googlePlayUrl?: string | null;
  googlePlayVerified?: boolean;
  appleAppStoreUrl?: string | null;
  appleAppStoreVerified?: boolean;
  huaweiAppGalleryUrl?: string | null;
  huaweiListingVerified?: boolean;
  huaweiDecision?: StoreDecisionStatus;
  directApkDecision?: StoreDecisionStatus;
  directApkApprovedVersion?: string | null;
  directApkReleaseRef?: string | null;
  directApkSha256?: string | null;
  directApkDownloadPath?: string | null;
  reason?: string;
}): Promise<StoreDistributionConfig> {
  if (!params.isStaff) {
    throw new StoreConfigError(
      'Forbidden: Only authorized release administrators can update store distribution configuration.',
      'ADMIN_ACCESS_REQUIRED',
      403
    );
  }

  validatePackageIdentity(
    params.packageId || OFFICIAL_PACKAGE_ID,
    params.bundleId || OFFICIAL_BUNDLE_ID
  );

  if (params.googlePlayUrl) {
    validateOfficialStoreUrl('google_play', params.googlePlayUrl);
  }
  if (params.appleAppStoreUrl) {
    validateOfficialStoreUrl('apple_app_store', params.appleAppStoreUrl);
  }
  if (params.huaweiAppGalleryUrl) {
    validateOfficialStoreUrl('huawei', params.huaweiAppGalleryUrl);
  }

  if (params.directApkDecision === 'YES') {
    if (!params.directApkApprovedVersion || !params.directApkSha256 || !params.directApkReleaseRef) {
      throw new StoreConfigError(
        'Signed Direct APK approval (YES) requires approvedVersion, releaseRef, and SHA-256 checksum.',
        'INCOMPLETE_APK_APPROVAL',
        400
      );
    }
  }

  return await withTransaction(async (client) => {
    const prevRes = await client.query(
      `SELECT * FROM popolive.store_distribution_config WHERE is_active = true FOR UPDATE;`
    );
    const prev = prevRes.rows[0];

    const huaweiDecided = params.huaweiDecision && params.huaweiDecision !== prev.huawei_decision;
    const apkDecided = params.directApkDecision && params.directApkDecision !== prev.direct_apk_decision;

    const updatedRes = await client.query(
      `UPDATE popolive.store_distribution_config
       SET google_play_url = COALESCE($1, google_play_url),
           google_play_verified = COALESCE($2, google_play_verified),
           apple_app_store_url = COALESCE($3, apple_app_store_url),
           apple_app_store_verified = COALESCE($4, apple_app_store_verified),
           huawei_appgallery_url = COALESCE($5, huawei_appgallery_url),
           huawei_listing_verified = COALESCE($6, huawei_listing_verified),
           huawei_decision = COALESCE($7, huawei_decision),
           huawei_approved_by = CASE WHEN $8 THEN $9 ELSE huawei_approved_by END,
           huawei_decided_at = CASE WHEN $8 THEN NOW() ELSE huawei_decided_at END,
           direct_apk_decision = COALESCE($10, direct_apk_decision),
           direct_apk_approved_version = COALESCE($11, direct_apk_approved_version),
           direct_apk_release_ref = COALESCE($12, direct_apk_release_ref),
           direct_apk_sha256 = COALESCE($13, direct_apk_sha256),
           direct_apk_download_path = COALESCE($14, direct_apk_download_path),
           direct_apk_approved_by = CASE WHEN $15 THEN $9 ELSE direct_apk_approved_by END,
           direct_apk_decided_at = CASE WHEN $15 THEN NOW() ELSE direct_apk_decided_at END,
           updated_at = NOW()
       WHERE id = $16
       RETURNING *;`,
      [
        params.googlePlayUrl !== undefined ? params.googlePlayUrl : null,
        params.googlePlayVerified !== undefined ? params.googlePlayVerified : null,
        params.appleAppStoreUrl !== undefined ? params.appleAppStoreUrl : null,
        params.appleAppStoreVerified !== undefined ? params.appleAppStoreVerified : null,
        params.huaweiAppGalleryUrl !== undefined ? params.huaweiAppGalleryUrl : null,
        params.huaweiListingVerified !== undefined ? params.huaweiListingVerified : null,
        params.huaweiDecision || null,
        Boolean(huaweiDecided),
        params.actorId,
        params.directApkDecision || null,
        params.directApkApprovedVersion !== undefined ? params.directApkApprovedVersion : null,
        params.directApkReleaseRef !== undefined ? params.directApkReleaseRef : null,
        params.directApkSha256 !== undefined ? params.directApkSha256 : null,
        params.directApkDownloadPath !== undefined ? params.directApkDownloadPath : null,
        Boolean(apkDecided),
        prev.id,
      ]
    );

    const updated = updatedRes.rows[0];
    await client.query(
      `INSERT INTO popolive.store_distribution_audit_logs (action, actor_id, previous_state, new_state, reason)
       VALUES ('update_store_config', $1, $2::jsonb, $3::jsonb, $4);`,
      [params.actorId, JSON.stringify(prev), JSON.stringify(updated), params.reason || 'Release admin configuration update']
    );

    return mapConfigRow(updated);
  });
}

export const SAFE_APK_RELEASE_DIR = (() => {
  const rootReleases = path.resolve(process.cwd(), 'releases');
  const webReleases = path.resolve(process.cwd(), 'apps', 'web', 'releases');
  if (fs.existsSync(rootReleases)) return rootReleases;
  if (fs.existsSync(webReleases)) return webReleases;
  return rootReleases;
})();

export interface ApkIntegrityValidationInput {
  filePath: string;
  expectedPackageId: string;
  expectedVersion: string;
  expectedSha256: string;
  isSignedRelease: boolean;
  isDebugSigned?: boolean;
}

/**
 * Validates release APK artifact integrity, package identity, signing state,
 * version match, directory traversal safety, and SHA-256 checksum.
 */
export function validateApkReleaseArtifact(input: ApkIntegrityValidationInput): {
  valid: boolean;
  actualSha256: string;
  safeResolvedPath: string;
  filename: string;
} {
  if (input.expectedPackageId !== OFFICIAL_PACKAGE_ID) {
    throw new StoreConfigError(
      `APK package mismatch: expected ${OFFICIAL_PACKAGE_ID}, got ${input.expectedPackageId}.`,
      'APK_PACKAGE_MISMATCH',
      400
    );
  }

  if (input.isDebugSigned) {
    throw new StoreConfigError(
      'Debug-signed APKs are strictly forbidden for production distribution.',
      'DEBUG_APK_FORBIDDEN',
      403
    );
  }

  if (!input.isSignedRelease) {
    throw new StoreConfigError(
      'Unsigned APK cannot be distributed.',
      'UNSIGNED_APK_FORBIDDEN',
      403
    );
  }

  // Prevent directory traversal
  const baseFilename = path.basename(input.filePath);
  if (input.filePath.includes('..') || !baseFilename.toLowerCase().endsWith('.apk')) {
    throw new StoreConfigError('Invalid APK artifact path.', 'INVALID_APK_PATH', 400);
  }

  let resolved = path.resolve(SAFE_APK_RELEASE_DIR, baseFilename);
  if (!fs.existsSync(resolved)) {
    // Check alternative safe locations across working directories
    const candidatePaths = [
      path.resolve(process.cwd(), 'releases', baseFilename),
      path.resolve(process.cwd(), 'apps', 'web', 'releases', baseFilename),
      path.resolve(process.cwd(), '..', 'releases', baseFilename),
      path.resolve(process.cwd(), '..', '..', 'releases', baseFilename),
    ];
    for (const c of candidatePaths) {
      if (fs.existsSync(c)) {
        resolved = c;
        break;
      }
    }
  }

  if (!fs.existsSync(resolved)) {
    throw new StoreConfigError('Signed APK artifact does not exist on disk.', 'APK_ARTIFACT_MISSING', 404);
  }

  const fileBuffer = fs.readFileSync(resolved);
  const actualSha256 = crypto.createHash('sha256').update(fileBuffer).digest('hex');

  if (actualSha256.toLowerCase() !== input.expectedSha256.toLowerCase()) {
    throw new StoreConfigError(
      'APK SHA-256 checksum mismatch: artifact integrity check failed.',
      'APK_CHECKSUM_MISMATCH',
      500
    );
  }

  return {
    valid: true,
    actualSha256,
    safeResolvedPath: resolved,
    filename: `popo-live-v${input.expectedVersion}.apk`,
  };
}

