/**
 * =============================================================================
 * KIGIO LIVE — FULL PARITY PHASE F3: LUCKY GIFTS TYPES
 * Master Plan Reference: POPO-LIVE-FULL-PARITY-PLAN.pdf (Page 3 — F3)
 * =============================================================================
 */

export type LuckyGiftType = 'multiplier' | 'box' | 'wheel' | 'jackpot';
export type PrizePoolType = 'dynamic' | 'fixed_reserve' | 'jackpot_accumulating';

export interface LuckyGiftOddsTier {
  id?: string;
  configId?: string;
  tierName: string;
  multiplier: number;
  coinReward: number;
  probabilityWeight: number; // In basis points (0..10,000). Total must sum to 10,000 (100.0000%)
  probabilityPercent: number; // 0.0000 to 100.0000%
  isJackpot: boolean;
  displayLabel: string;
  displayOrder: number;
}

export interface PublicOddsTierPreview {
  tierName: string;
  multiplier: number;
  displayLabel: string;
  isJackpot: boolean;
  displayOrder: number;
}

export interface LuckyGiftConfig {
  id: string;
  giftId: string;
  name?: string;
  luckyType: LuckyGiftType;
  coinPrice: number;
  isActive: boolean;
  prizePoolId: string | null;
  prizePoolName?: string | null;
  minReturnMultiplier: number;
  maxReturnMultiplier: number;
  maxReturnCoins: number;
  hostPointsSharePercent: number;
  description: string | null;
  bannerUrl: string | null;
  iconUrl: string | null;
  version: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  oddsTiers?: LuckyGiftOddsTier[];
}

export interface PublicLuckyGiftItem {
  giftId: string;
  name: string;
  nameUr?: string;
  description: string;
  coinPrice: number;
  luckyType: LuckyGiftType;
  thumbnailUrl: string;
  imageUrl: string;
  animationUrl: string | null;
  minReturnMultiplier: number;
  maxReturnMultiplier: number;
  maxReturnCoins: number;
  isAvailable: boolean;
  bannerUrl: string | null;
  iconUrl: string | null;
  displayTiers: PublicOddsTierPreview[];
}

export interface LuckyGiftPrizePool {
  id: string;
  poolName: string;
  poolType: PrizePoolType;
  totalReserveCoins: number;
  allocatedCoins: number;
  availableCoins: number;
  maxPayoutPerDrop: number;
  isExhausted: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateLuckyGiftConfigInput {
  giftId: string;
  luckyType?: LuckyGiftType;
  coinPrice: number;
  prizePoolId?: string | null;
  minReturnMultiplier?: number;
  maxReturnMultiplier: number;
  maxReturnCoins: number;
  hostPointsSharePercent?: number;
  description?: string;
  bannerUrl?: string;
  iconUrl?: string;
  oddsTiers: Array<{
    tierName: string;
    multiplier: number;
    probabilityWeight: number; // Basis points (0..10,000)
    displayLabel: string;
    isJackpot?: boolean;
    displayOrder?: number;
  }>;
}

export interface UpdateLuckyGiftOddsInput {
  maxReturnMultiplier?: number;
  maxReturnCoins?: number;
  prizePoolId?: string | null;
  isActive?: boolean;
  oddsTiers: Array<{
    tierName: string;
    multiplier: number;
    probabilityWeight: number;
    displayLabel: string;
    isJackpot?: boolean;
    displayOrder?: number;
  }>;
  changeReason?: string;
}

export interface ExecuteLuckyGiftRollParams {
  senderId: string;
  giftId: string;
  recipientId: string;
  liveRoomId?: string | null;
  idempotencyKey?: string | null;
  clientSuppliedOdds?: any;
  clientSuppliedReward?: any;
}

export interface LuckyGiftRollResult {
  rollId: string;
  giftId: string;
  giftName?: string;
  senderId: string;
  recipientId: string;
  liveRoomId: string | null;
  coinSpend: number;
  randomBasisPoint: number;
  selectedTierName: string;
  multiplier: number;
  rewardCoins: number;
  isWin: boolean;
  isJackpot: boolean;
  displayLabel: string;
  senderNewBalance: number;
  spendTransactionId: string;
  rewardTransactionId: string | null;
  hostPointsEarned: number;
  hostSharePercentage: number;
  netSpendCoins: number;
  platformCoinsEarned: number;
  hostTransactionId: string | null;
  hostNewPoints?: number;
  createdAt: string;
  isDuplicate: boolean;
}

export interface LuckyGiftFinanceRules {
  hostSharePercent: number;
  platformSharePercent: number;
  isGloballyPaused: boolean;
}

export interface LuckyGiftActivityQuery {
  giftId?: string;
  senderId?: string;
  recipientId?: string;
  isWin?: boolean;
  limit?: number;
  offset?: number;
}
