/**
 * POPO LIVE — CLIENT FEATURE FLAGS
 * Pure client-side constants with zero Node.js/database dependencies.
 * 
 * Master Plan Reference: POPO-LIVE-BACKEND-REALTIME-PLAN.pdf (Phase B0)
 * All module flags evaluate strictly to FALSE when unset or set to 'false'.
 * To enable during subsequent backend phases (B2–B12), set the corresponding
 * NEXT_PUBLIC_USE_* environment variable to 'true'.
 */

export const USE_LIVE_API: boolean = process.env.NEXT_PUBLIC_USE_LIVE_API === 'true';
export const USE_PARTY_API: boolean = process.env.NEXT_PUBLIC_USE_PARTY_API === 'true';
export const USE_MESSAGE_API: boolean = process.env.NEXT_PUBLIC_USE_MESSAGE_API === 'true';
export const USE_ECONOMY_API: boolean = process.env.NEXT_PUBLIC_USE_ECONOMY_API === 'true';
export const ECONOMY: boolean = USE_ECONOMY_API || process.env.NEXT_PUBLIC_ECONOMY === 'true' || process.env.ECONOMY === 'true';
export const USE_VIP_API: boolean = process.env.NEXT_PUBLIC_USE_VIP_API === 'true';
export const VIP: boolean = USE_VIP_API || process.env.NEXT_PUBLIC_VIP === 'true' || process.env.VIP === 'true';
export const USE_STORE_API: boolean = process.env.NEXT_PUBLIC_USE_STORE_API === 'true';
export const STORE: boolean = USE_STORE_API || process.env.NEXT_PUBLIC_STORE === 'true' || process.env.STORE === 'true';
export const USE_COMMUNITY_API: boolean = process.env.NEXT_PUBLIC_USE_COMMUNITY_API === 'true';
export const COMMUNITY: boolean = USE_COMMUNITY_API || process.env.NEXT_PUBLIC_COMMUNITY === 'true' || process.env.COMMUNITY === 'true';
export const USE_FINAL_API: boolean = process.env.NEXT_PUBLIC_USE_FINAL_API === 'true';
export const FINAL: boolean = USE_FINAL_API || process.env.NEXT_PUBLIC_FINAL === 'true' || process.env.FINAL === 'true';
export const USE_NEAR: boolean = process.env.NEXT_PUBLIC_USE_NEAR === 'true' || process.env.NEXT_PUBLIC_USE_NEAR_API === 'true';
export const USE_VIDEO_CALL: boolean = process.env.NEXT_PUBLIC_USE_VIDEO_CALL === 'true' || process.env.USE_VIDEO_CALL === 'true';
export const VIDEO_CALL: boolean = USE_VIDEO_CALL || process.env.NEXT_PUBLIC_VIDEO_CALL === 'true' || process.env.VIDEO_CALL === 'true';
export const USE_VIDEO_CALL_API: boolean = process.env.NEXT_PUBLIC_USE_VIDEO_CALL_API === 'true' || process.env.USE_VIDEO_CALL_API === 'true';
export const USE_LUCKY_GIFTS: boolean = process.env.NEXT_PUBLIC_USE_LUCKY_GIFTS === 'true' || process.env.USE_LUCKY_GIFTS === 'true';
export const LUCKY_GIFTS: boolean = USE_LUCKY_GIFTS || process.env.NEXT_PUBLIC_LUCKY_GIFTS === 'true' || process.env.LUCKY_GIFTS === 'true';
export const USE_LUCKY_GIFTS_API: boolean = process.env.NEXT_PUBLIC_USE_LUCKY_GIFTS_API === 'true' || process.env.USE_LUCKY_GIFTS_API === 'true';
export const USE_REAL_WEBSOCKET: boolean = process.env.NEXT_PUBLIC_USE_REAL_WEBSOCKET === 'true';
