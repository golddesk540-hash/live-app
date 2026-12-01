// ============================================================================
// Module 6.1: PK Battle Types Interfaces & Types
// Reference: 06_01_battle_types.png
// ============================================================================

export type PKBattleTypeId = '1v1' | '4_host';

export interface PKBattleType {
  id: PKBattleTypeId;
  name: string;
  nameUr: string;
  description: string;
  descriptionUr: string;
  maxHosts: number;
  isEnabled: boolean;
  isLocked: boolean;
  featureFlag: string;
  displayOrder: number;
  badgeText?: string | null;
  badgeTextUr?: string | null;
}

export interface PKBattleSession {
  id: string;
  roomNumber: string;
  hostId: string;
  battleType: PKBattleTypeId;
  language: 'en' | 'ur';
  status: 'configured' | 'matching' | 'active' | 'ended' | 'cancelled';
  configuredAt: string;
  updatedAt: string;
}

export interface SelectPKBattleTypeDto {
  roomNumber: string;
  hostId?: string;
  battleType: PKBattleTypeId;
  language?: 'en' | 'ur';
}

export interface PKBattleTypesResponse {
  success: boolean;
  battleTypes: PKBattleType[];
  defaultType: PKBattleTypeId;
  featureFlags: {
    pk1v1Enabled: boolean;
    pk4hostEnabled: boolean;
  };
}

export const CANONICAL_PK_BATTLE_TYPES: PKBattleType[] = [
  {
    id: '1v1',
    name: '1 vs 1',
    nameUr: '1 بمقابلہ 1',
    description: 'Two hosts compete in real-time with separate scores and battle areas.',
    descriptionUr: 'دو میزبان الگ الگ اسکور اور میدانِ مقابلہ کے ساتھ آمنے سامنے مقابلہ کرتے ہیں۔',
    maxHosts: 2,
    isEnabled: true,
    isLocked: false,
    featureFlag: 'pk_1v1_enabled',
    displayOrder: 1,
    badgeText: 'Active',
    badgeTextUr: 'فعال',
  },
  {
    id: '4_host',
    name: '4-Host Battle',
    nameUr: '4 میزبان جنگ',
    description: 'Four hosts battle simultaneously with multi-grid scores (Coming Soon).',
    descriptionUr: 'چار میزبان بیک وقت مقابلہ کریں گے (جلد آرہا ہے)۔',
    maxHosts: 4,
    isEnabled: false,
    isLocked: true,
    featureFlag: 'pk_4host_enabled',
    displayOrder: 2,
    badgeText: 'Locked',
    badgeTextUr: 'مقفل',
  },
];

// ============================================================================
// Module 6.2: PK Host Invitation & Random Matchmaking
// Reference: 06_02_starting_a_battle_invite_random.png
// ============================================================================

export interface LiveHost {
  id: string;
  poppoId: string;
  nickname: string;
  avatarUrl: string;
  country: string;
  countryCode: string;
  flagEmoji: string;
  roomNumber: string;
  viewerCount: number;
  isLive: boolean;
  inPkBattle: boolean;
  pkInvitesEnabled: boolean;
  isOnline: boolean;
  isEligibleForPk: boolean;
}

export type PKInvitationStatus = 'pending' | 'accepted' | 'rejected' | 'expired' | 'cancelled';

export interface PKInvitation {
  id: string;
  senderHostId: string;
  senderRoomNumber: string;
  senderNickname: string;
  senderAvatar: string;
  receiverHostId: string;
  receiverRoomNumber: string;
  receiverNickname: string;
  receiverAvatar: string;
  battleType: PKBattleTypeId;
  status: PKInvitationStatus;
  rejectionReason?: string | null;
  expiresAt: string;
  createdAt: string;
  updatedAt: string;
  secondsRemaining?: number;
}

export type RandomMatchStatus =
  | 'idle'
  | 'finding_opponent'
  | 'opponent_found'
  | 'waiting_confirmation'
  | 'match_accepted'
  | 'match_cancelled'
  | 'no_opponent_available';

export interface PKMatchmakingStatusResponse {
  success: boolean;
  status: RandomMatchStatus;
  hostId: string;
  roomNumber: string;
  opponent?: Partial<LiveHost> | null;
  battleId?: string | null;
  message?: string;
  messageUr?: string;
}

export interface PKBattleRecord {
  id: string;
  battleType: PKBattleTypeId;
  hostAId: string;
  hostARoom: string;
  hostANickname: string;
  hostAAvatar: string;
  hostBId: string;
  hostBRoom: string;
  hostBNickname: string;
  hostBAvatar: string;
  matchMethod: 'invite' | 'random';
  status: 'confirmed' | 'starting' | 'active' | 'completed' | 'cancelled';
  createdAt: string;
  startedAt?: string | null;
}

// ============================================================================
// Module 6.3: PK Battle Score and Timer
// Reference: 06_03_score_and_timer.png
// ============================================================================

export type PKTimerVisualState = 'normal' | 'warning_60s' | 'warning_10s' | 'time_expired';

export interface PKScoreEvent {
  id: string;
  battleId: string;
  hostSide: 'host_a' | 'host_b';
  targetHostId: string;
  senderId: string;
  senderName: string;
  points: number;
  giftName?: string;
  idempotencyKey: string;
  createdAt: string;
}

export interface PKBattleComment {
  id: string;
  battleId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  content: string;
  createdAt: string;
}

export interface PKHostScoreParticipant {
  id: string;
  poppoId: string;
  nickname: string;
  avatarUrl: string;
  roomNumber: string;
  score: number;
  viewerCount: number;
  country: string;
  countryCode: string;
  flagEmoji: string;
}

export interface PKBattleTimerState {
  durationSeconds: number;
  remainingSeconds: number;
  elapsedSeconds: number;
  formattedTime: string; // 'MM:SS'
  status: PKTimerVisualState;
  serverTime: string;
  startedAt: string;
  expiresAt: string;
}

export interface PKBattleScoreTimerData {
  battleId: string;
  battleType: PKBattleTypeId;
  status: 'starting' | 'active' | 'time_expired' | 'completed' | 'cancelled';
  hostA: PKHostScoreParticipant;
  hostB: PKHostScoreParticipant;
  timer: PKBattleTimerState;
  leadingSide: 'host_a' | 'host_b' | 'tie';
  leadingHostId?: string | null;
  ratioA: number; // percentage (0-100)
  ratioB: number; // percentage (0-100)
  recentEvents: PKScoreEvent[];
  recentComments: PKBattleComment[];
}

export interface SendScoreDto {
  hostSide: 'host_a' | 'host_b';
  targetHostId: string;
  senderId: string;
  senderName: string;
  points: number;
  giftName?: string;
  idempotencyKey: string;
}

/**
 * Format seconds into authoritative MM:SS display
 */
export function formatPKTime(seconds: number): string {
  if (isNaN(seconds) || seconds <= 0) return '00:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

/**
 * Determine visual state based on remaining time
 */
export function determinePKTimerState(remainingSeconds: number): PKTimerVisualState {
  if (remainingSeconds <= 0) return 'time_expired';
  if (remainingSeconds <= 10) return 'warning_10s';
  if (remainingSeconds <= 60) return 'warning_60s';
  return 'normal';
}

/**
 * Calculate dynamic score bar ratios with safe boundaries so scores remain readable
 */
export function calculatePKScoreRatios(scoreA: number, scoreB: number): { ratioA: number; ratioB: number } {
  const safeA = Math.max(0, scoreA || 0);
  const safeB = Math.max(0, scoreB || 0);
  const total = safeA + safeB;

  if (total === 0) {
    return { ratioA: 50, ratioB: 50 };
  }

  // Raw percentage
  let rawA = (safeA / total) * 100;

  // Clamp between 15% and 85% for UI balance and legibility
  if (rawA < 15) rawA = 15;
  if (rawA > 85) rawA = 85;

  return {
    ratioA: Math.round(rawA * 10) / 10,
    ratioB: Math.round((100 - rawA) * 10) / 10,
  };
}

// ============================================================================
// Module 6.4: PK Battle Results and Winner Declaration
// Reference: 06_04_result.png
// ============================================================================

export type PKResultType = 'winner_declared' | 'draw' | 'cancelled';

export interface PKBattleResult {
  id: string;
  battleId: string;
  battleType: PKBattleTypeId;
  hostAId: string;
  hostANickname: string;
  hostAAvatar: string;
  hostAScore: number;
  hostBId: string;
  hostBNickname: string;
  hostBAvatar: string;
  hostBScore: number;
  resultType: PKResultType;
  winnerHostId: string | null;
  winnerNickname: string | null;
  winnerAvatar: string | null;
  winnerScore: number | null;
  loserHostId: string | null;
  loserNickname: string | null;
  loserAvatar: string | null;
  loserScore: number | null;
  scoreDiff: number;
  durationSeconds: number;
  startedAt: string;
  endedAt: string;
  createdAt: string;
}

export interface PKBattleHistoryItem {
  battleId: string;
  opponentId: string;
  opponentName: string;
  opponentAvatar: string;
  myScore: number;
  opponentScore: number;
  outcome: 'win' | 'loss' | 'draw';
  battleDate: string;
  durationFormatted: string;
}

export function calculatePKBattleWinner(
  scoreA: number,
  scoreB: number,
  hostA: { id: string; nickname: string; avatarUrl: string },
  hostB: { id: string; nickname: string; avatarUrl: string }
): {
  resultType: PKResultType;
  winnerHostId: string | null;
  winnerNickname: string | null;
  winnerAvatar: string | null;
  winnerScore: number | null;
  loserHostId: string | null;
  loserNickname: string | null;
  loserAvatar: string | null;
  loserScore: number | null;
  scoreDiff: number;
} {
  const diff = Math.abs(scoreA - scoreB);
  if (scoreA > scoreB) {
    return {
      resultType: 'winner_declared',
      winnerHostId: hostA.id,
      winnerNickname: hostA.nickname,
      winnerAvatar: hostA.avatarUrl,
      winnerScore: scoreA,
      loserHostId: hostB.id,
      loserNickname: hostB.nickname,
      loserAvatar: hostB.avatarUrl,
      loserScore: scoreB,
      scoreDiff: diff,
    };
  } else if (scoreB > scoreA) {
    return {
      resultType: 'winner_declared',
      winnerHostId: hostB.id,
      winnerNickname: hostB.nickname,
      winnerAvatar: hostB.avatarUrl,
      winnerScore: scoreB,
      loserHostId: hostA.id,
      loserNickname: hostA.nickname,
      loserAvatar: hostA.avatarUrl,
      loserScore: scoreA,
      scoreDiff: diff,
    };
  } else {
    return {
      resultType: 'draw',
      winnerHostId: null,
      winnerNickname: null,
      winnerAvatar: null,
      winnerScore: null,
      loserHostId: null,
      loserNickname: null,
      loserAvatar: null,
      loserScore: null,
      scoreDiff: 0,
    };
  }
}

// ============================================================================
// Module 6.6: PK Discovery Tab System
// Reference: 06_06_pk_discovery_tab.png
// ============================================================================

export type PKDiscoveryTab = 'all' | 'live' | 'available_hosts' | 'popular' | 'recent' | 'featured';

export interface PKDiscoveryHostSummary {
  id: string;
  poppoId: string;
  nickname: string;
  avatarUrl: string;
  country: string;
  countryCode: string;
  flagEmoji: string;
  roomNumber: string;
  score: number;
}

export interface PKDiscoveryBattleItem {
  id: string;
  battleType: string;
  status: 'active' | 'completed' | 'cancelled';
  hostA: PKDiscoveryHostSummary;
  hostB: PKDiscoveryHostSummary;
  viewerCount: number;
  viewersFormatted: string;
  remainingSeconds: number;
  formattedTimer: string;
  timerStatus: string;
  isFeatured: boolean;
  featuredOrder: number;
  startedAt: string;
  endedAt?: string | null;
  winnerHostId?: string | null;
}

export interface PKAvailableHostItem {
  id: string;
  poppoId: string;
  nickname: string;
  avatarUrl: string;
  country: string;
  countryCode: string;
  flagEmoji: string;
  roomNumber: string;
  viewerCount: number;
  viewersFormatted: string;
  isLive: boolean;
  inPkBattle: boolean;
  pkInvitesEnabled: boolean;
  isEligibleForPk: boolean;
}

export interface PKDiscoveryCounts {
  all: number;
  live: number;
  availableHosts: number;
  popular: number;
  recent: number;
  featured: number;
}

export interface PKDiscoveryResponse {
  success: boolean;
  tab: PKDiscoveryTab;
  battles: PKDiscoveryBattleItem[];
  hosts: PKAvailableHostItem[];
  counts: PKDiscoveryCounts;
  pagination: {
    page: number;
    limit: number;
    total: number;
    hasMore: boolean;
  };
}

export interface PKFeaturedManageDto {
  battleId: string;
  isFeatured: boolean;
  featuredOrder?: number;
  adminId?: string;
}

/**
 * Format viewer count for PK display (e.g. 24.8K watching)
 */
export function formatPKViewers(count: number, isUrdu: boolean = false): string {
  if (isNaN(count) || count <= 0) {
    return isUrdu ? '0 ناظرین' : '0 watching';
  }
  let formatted = count.toString();
  if (count >= 1000000) {
    formatted = (count / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
  } else if (count >= 1000) {
    formatted = (count / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
  }
  return isUrdu ? `${formatted} ناظرین` : `${formatted} watching`;
}

// ============================================================================
// Module 6.5: PK Winner Boost System
// Reference: 06_05_winner_boost.png
// ============================================================================

export type PKWinnerBoostStatus = 'pending' | 'active' | 'expired' | 'cancelled' | 'rejected';
export type PKBoostType = 'points_boost' | 'temporary_badge' | 'profile_highlight' | 'winner_animation';

export interface PKWinnerBoost {
  id: string;
  battleId: string;
  resultId?: string | null;
  winnerUserId: string;
  winnerNickname: string;
  winnerAvatar: string;
  boostType: PKBoostType;
  boostTitle: string;
  boostDescription: string;
  multiplierPercentage: number;
  status: PKWinnerBoostStatus;
  durationMinutes: number;
  remainingSeconds: number;
  formattedCountdown: string; // 'MM:SS'
  activatedAt: string;
  expiresAt: string;
  createdAt: string;
  isExpired: boolean;
}

export interface PKBoostAuditLog {
  id: string;
  boostId: string;
  battleId?: string | null;
  action: string;
  actorId: string;
  actorRole: string;
  previousStatus?: string | null;
  newStatus: string;
  reason?: string | null;
  createdAt: string;
}

/**
 * Format remaining boost seconds into authoritative MM:SS display
 */
export function formatBoostTime(seconds: number): string {
  if (isNaN(seconds) || seconds <= 0) return '00:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

// ============================================================================
// Module 6.7: PK Activity Slot System
// Reference: 06_07_activity_slot.png
// ============================================================================

export type PKActivityType = 'featured' | 'daily' | 'special' | 'challenge' | 'campaign';

export type PKActivityStatus = 'draft' | 'scheduled' | 'active' | 'paused' | 'completed' | 'cancelled';

export interface PKActivitySlot {
  id: string;
  title: string;
  titleUr: string;
  subtitle: string;
  subtitleUr: string;
  description: string;
  descriptionUr: string;
  activityType: PKActivityType;
  bannerUrl?: string | null;
  thumbnailUrl?: string | null;
  targetBattles: number;
  currentBattles: number;
  rewardPoints: number;
  rewardCoins: number;
  status: PKActivityStatus;
  startsAt: string;
  endsAt: string;
  remainingSeconds: number;
  formattedCountdown: string;
  displayOrder: number;
  isVisible: boolean;
  linkedBattleIds: string[];
  participatingHostIds: string[];
  progressPercentage: number;
  isCompleted: boolean;
  isExpired: boolean;
}

export interface PKActivityAuditLog {
  id: string;
  activityId: string;
  action: string;
  adminId: string;
  previousStatus?: string | null;
  newStatus?: string | null;
  details?: any;
  createdAt: string;
}

export interface PKActivityUserProgress {
  id: string;
  userId: string;
  activityId: string;
  completedBattles: number;
  targetBattles: number;
  isRewardClaimed: boolean;
  claimedAt?: string | null;
  updatedAt: string;
}

/**
 * Format activity countdown into authoritative Days / Hours / Minutes / Seconds
 */
export function formatActivityCountdown(seconds: number, isUrdu: boolean = false): string {
  if (isNaN(seconds) || seconds <= 0) {
    return isUrdu ? 'ختم ہو چکا' : 'Ended';
  }
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  if (days > 0) {
    return isUrdu ? `${days} دن ${hours} گھنٹے` : `${days}d ${hours}h`;
  }
  if (hours > 0) {
    return isUrdu ? `${hours} گھنٹے ${minutes} منٹ` : `${hours}h ${minutes}m`;
  }
  return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

// ============================================================================
// Module 6.8: PK Battle Reactions System
// Reference: 06_08_reactions.png
// ============================================================================

export type PKReactionType =
  | 'heart'
  | 'laugh'
  | 'fire'
  | 'clap'
  | 'love'
  | 'like'
  | 'wow'
  | 'party'
  | 'strong'
  | 'cry';

export type PKReactionTarget = 'host_a' | 'host_b' | 'both';

export interface PKReactionCatalogItem {
  id: PKReactionType;
  emoji: string;
  label: string;
  labelUr: string;
}

export const APPROVED_PK_REACTIONS: PKReactionCatalogItem[] = [
  { id: 'heart', emoji: '❤️', label: 'Heart', labelUr: 'دل' },
  { id: 'like', emoji: '👍', label: 'Like', labelUr: 'پسند' },
  { id: 'fire', emoji: '🔥', label: 'Fire', labelUr: 'آگ' },
  { id: 'clap', emoji: '👏', label: 'Clap', labelUr: 'تالیاں' },
  { id: 'love', emoji: '😍', label: 'Love', labelUr: 'محبت' },
  { id: 'laugh', emoji: '😂', label: 'Laugh', labelUr: 'ہنسی' },
  { id: 'wow', emoji: '😮', label: 'Wow', labelUr: 'حیرت' },
  { id: 'party', emoji: '🎉', label: 'Party', labelUr: 'جشن' },
  { id: 'strong', emoji: '💪', label: 'Strong', labelUr: 'طاقت' },
  { id: 'cry', emoji: '😭', label: 'Cry', labelUr: 'رونا' },
];

export interface PKReaction {
  id: string;
  battleId: string;
  userId: string;
  userNickname: string;
  userAvatar?: string | null;
  targetHostSide: PKReactionTarget;
  reactionType: PKReactionType;
  emoji: string;
  createdAt: string;
}

export interface PKReactionCounters {
  total: number;
  hostA: number;
  hostB: number;
  byType: Record<string, number>;
}

export interface SendPKReactionDto {
  battleId: string;
  reactionType: PKReactionType;
  targetHostSide?: PKReactionTarget;
  userId?: string;
  userNickname?: string;
  userAvatar?: string;
}

// ============================================================================
// Module 6.9: PK Battle Fair Play & Anti-Cheat Security System
// Reference: 06_09_fair_play_basics.png
// ============================================================================

export interface PKFairPlayRule {
  id: 'no_fake_traffic' | 'no_gift_abuse' | 'no_multi_account_pk' | 'report_violations';
  title: string;
  titleUr: string;
  summary: string;
  summaryUr: string;
  description: string;
  displayOrder: number;
  iconName: string;
  isActive: boolean;
}

export const CANONICAL_FAIR_PLAY_RULES: PKFairPlayRule[] = [
  {
    id: 'no_fake_traffic',
    title: 'No fake traffic',
    titleUr: 'جعلی ٹریفک کی ممانعت',
    summary: 'Simulated viewer traffic, bot views, or spoofed devices are strictly prohibited.',
    summaryUr: 'جعلی ناظرین، بوٹ ٹریفک، یا مصنوعی ڈیوائسز کا استعمال سختی سے ممنوع ہے۔',
    description: 'Any form of artificial audience inflation, automated viewer emulation, headless browser spam, or spoofed IP clusters will lead to battle cancellation and host disqualification.',
    displayOrder: 1,
    iconName: 'users',
    isActive: true,
  },
  {
    id: 'no_gift_abuse',
    title: 'No gift abuse',
    titleUr: 'تحائف کے غلط استعمال پر پابندی',
    summary: 'Self-gifting, chargeback rings, or wallet fraud strictly violate platform integrity.',
    summaryUr: 'سیلف گفٹنگ، چارج بیک یا بٹوے کا فراڈ پلیٹ فارم کے اصولوں کی خلاف ورزی ہے۔',
    description: 'Kigio Live prohibits all circular gift-swapping rings, unauthorized payment laundering, or self-tipping between alt accounts. Legitimate audience appreciation is required.',
    displayOrder: 2,
    iconName: 'gift',
    isActive: true,
  },
  {
    id: 'no_multi_account_pk',
    title: 'No multi-account PK',
    titleUr: 'ملٹی اکاؤنٹ پی کے ممنوع',
    summary: 'Operating both competing host accounts in a battle is strictly forbidden.',
    summaryUr: 'ایک ہی مقابلے میں دونوں مد مقابل اکاؤنٹس چلانا مکمل طور پر ممنوع ہے۔',
    description: 'Hosts are not permitted to match against their own sub-accounts, farm victory boosts dishonestly, or coordinate staged win-loss streaks across device farms.',
    displayOrder: 3,
    iconName: 'user-x',
    isActive: true,
  },
  {
    id: 'report_violations',
    title: 'Report violations',
    titleUr: 'خلاف ورزی کی اطلاع دیں',
    summary: 'Real-time reporting of suspicious actions with 24/7 moderation audit review.',
    summaryUr: 'مشکوک سرگرمیوں کی فوری اطلاع 24 گھنٹے فعال ٹیم کو دیں۔',
    description: 'Viewers and hosts can immediately flag suspected score tampering, cheating, invitation harassment, or bot activity. Every report is audited with cryptographic score validation.',
    displayOrder: 4,
    iconName: 'flag',
    isActive: true,
  },
];

export type PKAbuseReportCategory =
  | 'fake_traffic'
  | 'gift_abuse'
  | 'multi_account'
  | 'score_manipulation'
  | 'cheating'
  | 'invitation_abuse'
  | 'spam'
  | 'suspicious_behavior'
  | 'other';

export type PKAbuseReportStatus = 'pending' | 'reviewed' | 'resolved' | 'dismissed';

export interface PKAbuseReport {
  id: string;
  battleId?: string | null;
  reporterId: string;
  reporterName: string;
  reportedUserId: string;
  reportedUserName: string;
  category: PKAbuseReportCategory;
  description: string;
  status: PKAbuseReportStatus;
  reviewNotes?: string | null;
  reviewedBy?: string | null;
  reviewedAt?: string | null;
  createdAt: string;
}

export type PKSecuritySeverity = 'low' | 'medium' | 'high' | 'critical';

export interface PKSecurityEvent {
  id: string;
  userId: string;
  battleId: string;
  eventType: string;
  severity: PKSecuritySeverity;
  reason: string;
  detectionSource: string;
  metadata?: Record<string, any>;
  status: 'logged' | 'flagged' | 'reviewed' | 'resolved';
  createdAt: string;
}

export interface PKSecurityAuditLog {
  id: string;
  action: string;
  targetId?: string;
  adminId: string;
  adminName: string;
  notes?: string;
  createdAt: string;
}

export interface PKScoreValidationDto {
  battleId: string;
  userId: string;
  source: 'client' | 'backend_service' | 'payment_gateway';
  attemptedScoreA?: number;
  attemptedScoreB?: number;
  idempotencyKey?: string;
}

export interface PKTimerValidationDto {
  battleId: string;
  userId: string;
  clientRemainingSeconds: number;
  source: 'client' | 'backend_authoritative';
}

// ============================================================================
// Module 6.10: PK Battle Hand-off to Real Gifts
// Reference: 06_10_hand_off_to_real_gifts.png
// ============================================================================

export interface PKRealGiftItem {
  id: string;
  name: string;
  nameUr: string;
  coinPrice: number;
  currencyIcon: 'heart' | 'coin' | 'diamond';
  imageUrl: string;
  animationName: string;
  category: string;
  displayOrder: number;
  isActive: boolean;
}

export const CANONICAL_PK_REAL_GIFTS: PKRealGiftItem[] = [
  {
    id: 'rose',
    name: 'Rose',
    nameUr: 'گلاب',
    coinPrice: 1,
    currencyIcon: 'heart',
    imageUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=300&auto=format&fit=crop&q=80',
    animationName: 'rose_bloom',
    category: 'popular',
    displayOrder: 1,
    isActive: true,
  },
  {
    id: 'heart',
    name: 'Heart',
    nameUr: 'دل',
    coinPrice: 10,
    currencyIcon: 'heart',
    imageUrl: 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?w=300&auto=format&fit=crop&q=80',
    animationName: 'heart_burst',
    category: 'romantic',
    displayOrder: 2,
    isActive: true,
  },
  {
    id: 'crown',
    name: 'Crown',
    nameUr: 'تاج',
    coinPrice: 50,
    currencyIcon: 'coin',
    imageUrl: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?w=300&auto=format&fit=crop&q=80',
    animationName: 'crown_shine',
    category: 'luxury',
    displayOrder: 3,
    isActive: true,
  },
  {
    id: 'car',
    name: 'Sports Car',
    nameUr: 'اسپورٹس کار',
    coinPrice: 200,
    currencyIcon: 'coin',
    imageUrl: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=300&auto=format&fit=crop&q=80',
    animationName: 'car_drive',
    category: 'luxury',
    displayOrder: 4,
    isActive: true,
  },
  {
    id: 'castle',
    name: 'Magic Castle',
    nameUr: 'جادوئی محل',
    coinPrice: 500,
    currencyIcon: 'coin',
    imageUrl: 'https://images.unsplash.com/photo-1533158326339-7f3cf2404354?w=300&auto=format&fit=crop&q=80',
    animationName: 'castle_fireworks',
    category: 'special',
    displayOrder: 5,
    isActive: true,
  },
  {
    id: 'rocket',
    name: 'Space Rocket',
    nameUr: 'خلائی راکٹ',
    coinPrice: 1000,
    currencyIcon: 'diamond',
    imageUrl: 'https://images.unsplash.com/photo-1517976487507-5b3b4b45a9d7?w=300&auto=format&fit=crop&q=80',
    animationName: 'rocket_launch',
    category: 'legendary',
    displayOrder: 6,
    isActive: true,
  },
];

export interface PKViewerWallet {
  userId: string;
  coins: number;
  diamondPoints: number;
  totalSpentCoins: number;
  totalReceivedPoints: number;
}

export interface PKSendRealGiftDto {
  battleId: string;
  senderId: string;
  senderName?: string;
  receiverSide: 'host_a' | 'host_b';
  receiverId?: string;
  receiverName?: string;
  giftId: string;
  quantity?: number;
  idempotencyKey?: string;
}

export interface PKGiftTransaction {
  id: string;
  transactionId: string;
  battleId: string;
  senderId: string;
  senderName: string;
  receiverId: string;
  receiverName: string;
  receiverSide: 'host_a' | 'host_b';
  giftId: string;
  giftName: string;
  coinPrice: number;
  quantity: number;
  totalCoins: number;
  hostPoints: number;
  pkScoreAdded: number;
  status: 'pending' | 'completed' | 'failed' | 'reversed';
  createdAt: string;
}








