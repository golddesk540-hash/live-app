import { RtcTokenBuilder, RtcRole } from 'agora-token';

export interface AgoraTokenResult {
  isConfigured: boolean;
  appId: string;
  channelName: string;
  uid: number;
  token: string | null;
  role: 'publisher' | 'subscriber';
  expiresInSeconds: number;
  mode: 'agora_cloud_rtc' | 'local_webrtc_camera_preview';
  message: string;
}

export interface GenerateAgoraTokenOptions {
  channelName: string;
  uid: number;
  role?: 'publisher' | 'subscriber';
  expireTimeInSeconds?: number;
  appId?: string;
  appCertificate?: string;
}

/**
 * Retrieve current Agora credentials dynamically from environment
 */
export function getAgoraCredentials(): { appId: string; appCert: string } {
  const appId =
    process.env.AGORA_APP_ID ||
    process.env.NEXT_PUBLIC_AGORA_APP_ID ||
    process.env.AGORA_PARTY_APP_ID ||
    '';
  const appCert =
    process.env.AGORA_APP_CERTIFICATE ||
    process.env.AGORA_PARTY_CERTIFICATE ||
    '';
  return { appId, appCert };
}

/**
 * Validates Agora credentials format.
 * Valid Agora App ID and Certificate are 32-character hexadecimal strings.
 */
export function validateAgoraCredentials(appId?: string, appCert?: string): { valid: boolean; error?: string } {
  const { appId: envId, appCert: envCert } = getAgoraCredentials();
  const id = appId !== undefined ? appId : envId;
  const cert = appCert !== undefined ? appCert : envCert;

  if (!id || typeof id !== 'string' || id.trim().length === 0) {
    return { valid: false, error: 'Agora App ID is missing or empty.' };
  }
  if (!cert || typeof cert !== 'string' || cert.trim().length === 0) {
    return { valid: false, error: 'Agora App Certificate is missing or empty.' };
  }
  if (!/^[a-fA-F0-9]{32}$/.test(id.trim())) {
    return { valid: false, error: 'Invalid Agora App ID format. Must be a 32-character hexadecimal string.' };
  }
  if (!/^[a-fA-F0-9]{32}$/.test(cert.trim())) {
    return { valid: false, error: 'Invalid Agora App Certificate format. Must be a 32-character hexadecimal string.' };
  }
  return { valid: true };
}

/**
 * Checks if real media is strictly enforced
 */
export function isRealMediaForced(): boolean {
  return (
    process.env.USE_REAL_MEDIA === 'true' ||
    process.env.USE_REAL_PARTY_MEDIA === 'true' ||
    process.env.NEXT_PUBLIC_USE_REAL_MEDIA === 'true' ||
    process.env.NEXT_PUBLIC_USE_REAL_PARTY_MEDIA === 'true'
  );
}

/**
 * Core Agora RTC Token Generator
 * Ensures that AGORA_APP_CERTIFICATE is NEVER exposed to the frontend.
 */
export function generateAgoraRtcToken(options: GenerateAgoraTokenOptions): {
  success: boolean;
  tokenResult?: AgoraTokenResult;
  error?: string;
  code?: string;
} {
  const { channelName, uid, role = 'subscriber', expireTimeInSeconds = 3600 } = options;
  const { appId: envId, appCert: envCert } = getAgoraCredentials();
  const appId = options.appId ?? envId;
  const appCert = options.appCertificate ?? envCert;

  const currentTimestamp = Math.floor(Date.now() / 1000);
  const privilegeExpiredTs = currentTimestamp + expireTimeInSeconds;

  const credCheck = validateAgoraCredentials(appId, appCert);

  if (credCheck.valid) {
    try {
      const rtcRole = role === 'publisher' ? RtcRole.PUBLISHER : RtcRole.SUBSCRIBER;
      const token = RtcTokenBuilder.buildTokenWithUid(
        appId,
        appCert,
        channelName,
        uid,
        rtcRole,
        privilegeExpiredTs,
        privilegeExpiredTs
      );

      return {
        success: true,
        tokenResult: {
          isConfigured: true,
          appId,
          channelName,
          uid,
          token,
          role,
          expiresInSeconds: expireTimeInSeconds,
          mode: 'agora_cloud_rtc',
          message: 'Secure Agora RTC token generated successfully.',
        },
      };
    } catch (err: any) {
      return {
        success: false,
        error: `Failed to build Agora token: ${err.message}`,
        code: 'TOKEN_BUILD_ERROR',
      };
    }
  }

  // If real media is required, reject invalid credentials
  if (isRealMediaForced()) {
    return {
      success: false,
      error: credCheck.error || 'Invalid Agora credentials for real media operation.',
      code: 'INVALID_CREDENTIALS',
    };
  }

  // Development/Staging fallback only when real media is NOT enforced
  return {
    success: true,
    tokenResult: {
      isConfigured: false,
      appId: appId || 'agora_dev_appid_pending',
      channelName,
      uid,
      token: `rtc_token_preview_${channelName}_${uid}`,
      role,
      expiresInSeconds: expireTimeInSeconds,
      mode: 'local_webrtc_camera_preview',
      message: 'Agora credentials not configured. Operating in preview mode.',
    },
  };
}

/**
 * Secure Server-side Agora Host/Publisher Token Generator
 * AGORA_APP_CERTIFICATE is NEVER exposed to the frontend.
 */
export function generateHostRtcToken(
  channelName: string,
  uid: number,
  expireTimeInSeconds = 3600 * 24
): AgoraTokenResult {
  const res = generateAgoraRtcToken({
    channelName,
    uid,
    role: 'publisher',
    expireTimeInSeconds,
  });

  if (res.success && res.tokenResult) {
    return res.tokenResult;
  }

  // If rejected by strict check, return an unconfigured result or throw
  if (res.code === 'INVALID_CREDENTIALS') {
    throw new Error(res.error || 'Invalid Agora credentials');
  }

  return {
    isConfigured: false,
    appId: 'agora_dev_appid_pending',
    channelName,
    uid,
    token: null,
    role: 'publisher',
    expiresInSeconds: expireTimeInSeconds,
    mode: 'local_webrtc_camera_preview',
    message: res.error || 'Token generation failed',
  };
}

/**
 * Secure Server-side Agora Audience/Viewer Token Generator
 * Ensures viewer joins exclusively as SUBSCRIBER (audience), NEVER as host/publisher.
 * AGORA_APP_CERTIFICATE is NEVER exposed to the frontend.
 */
export function generateViewerRtcToken(
  channelName: string,
  uid: number,
  expireTimeInSeconds = 3600 * 24
): AgoraTokenResult {
  const res = generateAgoraRtcToken({
    channelName,
    uid,
    role: 'subscriber',
    expireTimeInSeconds,
  });

  if (res.success && res.tokenResult) {
    return res.tokenResult;
  }

  if (res.code === 'INVALID_CREDENTIALS') {
    throw new Error(res.error || 'Invalid Agora credentials');
  }

  return {
    isConfigured: false,
    appId: 'agora_dev_appid_pending',
    channelName,
    uid,
    token: null,
    role: 'subscriber',
    expiresInSeconds: expireTimeInSeconds,
    mode: 'local_webrtc_camera_preview',
    message: res.error || 'Token generation failed',
  };
}

