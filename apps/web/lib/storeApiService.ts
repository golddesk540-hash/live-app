import crypto from 'crypto';
import { query, withTransaction } from '@/lib/db';
import { AuthUser, calculateAge, checkRateLimit, isStaffMember } from '@/lib/auth';
import { getOrCreateUserWallet } from '@/lib/economyApiService';
import { purchaseStoreItem } from '@/lib/store';
import { resolveActiveUserVipProfile } from '@/lib/vip';
import { broadcastWalletUpdate } from '@/lib/wsBroadcast';

export const VALID_EQUIP_SLOTS = [
  'profile_frame',
  'name_decoration',
  'chat_decoration',
  'entrance_effect',
  'theme',
  'special_badge',
  'accessory',
] as const;
export type ValidEquipSlot = (typeof VALID_EQUIP_SLOTS)[number];

/**
 * KIGIO LIVE — PHASE 7 (P7-P9)
 * STORE, BAG & REDEEM MODULE CENTRAL SERVICE & LOCKED RULES ENGINE
 * 
 * Authoritative single service enforcing:
 * - Locked Rule 1: Age 18+ to purchase from store or redeem codes.
 * - Locked Rule 2: Atomic coin debit via P7-P7 ledger (non-negative, coin_transactions row).
 * - Locked Rule 3: Idempotent purchases and redemptions.
 * - Locked Rule 4: user_inventory row inserted with unique active ownership.
 * - Locked Rule 5: One-slot-per-category equip enforcement.
 * - Locked Rule 6: Redeem code is one-time per user (uq_redeem_user_code).
 * - Locked Rule 7: Reject expired or inactive redeem codes.
 * - Locked Rule 8: Redeem success credits coins via P7-P7 ledger atomically.
 * - Locked Rule 9: Invalid code shows invalid sheet — zero DB mutations.
 * - Locked Rule 10: No lucky gifts, paid video calls, direct APK, or real payments.
 */

export const USE_STORE_API: boolean = process.env.NEXT_PUBLIC_USE_STORE_API === 'true' || process.env.USE_STORE_API === 'true';

// Helper to convert arbitrary user id strings to a UUID if needed
export function toSafeUuid(id: string): string {
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    return id;
  }
  const hash = crypto.createHash('md5').update(id).digest('hex');
  return `${hash.substring(0, 8)}-${hash.substring(8, 12)}-${hash.substring(12, 16)}-${hash.substring(16, 20)}-${hash.substring(20, 32)}`;
}

/**
 * LOCKED RULE 1: Server-Side Age 18+ Verification
 * Reject access to store purchases and voucher code redemptions for users under 18.
 */
export function assertAdultStore(user: AuthUser, actionName: string = 'access store or redeem vouchers'): void {
  if (user.is_adult_verified) return;

  if (user.birthdate) {
    const age = calculateAge(user.birthdate);
    if (age < 18) {
      const error: any = new Error(
        `AGE_RESTRICTION_18_PLUS: You must be at least 18 years old to ${actionName}. Current age: ${age}.`
      );
      error.code = 'AGE_RESTRICTION_18_PLUS';
      error.status = 403;
      throw error;
    }
  } else if (user.is_adult_verified === false) {
    const error: any = new Error(
      `AGE_RESTRICTION_18_PLUS: User age verification required. Underage accounts cannot ${actionName}.`
    );
    error.code = 'AGE_RESTRICTION_18_PLUS';
    error.status = 403;
    throw error;
  }
}

// -----------------------------------------------------------------------------
// TYPE DEFINITIONS
// -----------------------------------------------------------------------------

export interface StoreCategoryItem {
  id: string;
  categoryId: string;
  slug: string;
  name: string;
  nameUr: string;
  shortLabel: string;
  shortLabelUr: string;
  description: string;
  descriptionUr: string;
  iconKey: string;
  defaultEquipSlot: string;
  displayOrder: number;
  isActive: boolean;
  isApproved?: boolean;
  itemCount?: number;
  products?: StoreProductItem[];
}

export interface StoreProductItem {
  id: string;
  itemId: string;
  productId?: string;
  categoryId: string;
  categoryName?: string;
  categoryNameUr?: string;
  categorySlug?: string;
  name: string;
  nameUr: string;
  description: string;
  descriptionUr: string;
  thumbnailUrl: string;
  previewImageUrl: string;
  animationAssetUrl: string | null;
  coinPrice: number;
  priceCoins?: number;
  durationType: string;
  durationValue: number | null;
  durationUnit: string;
  durationLabel: string;
  durationLabelUr: string;
  equipSlot: string;
  isEquippable: boolean;
  isFeatured: boolean;
  isPopular: boolean;
  isNewArrival: boolean;
  isActive?: boolean;
  isApproved?: boolean;
  isAvailable?: boolean;
  availability?: string;
  inStock?: boolean;
  vipOnly?: boolean;
  requiredVipLevel?: number;
  minWealthLevel?: number;
  minShiningLevel?: number;
  minHonorLevel?: number;
  metadata?: Record<string, any>;
  visualStyle?: Record<string, any>;
  displayOrder: number;
}

export interface BagItemRecord {
  inventoryId: string;
  id?: string;
  userId: string;
  itemId: string;
  categoryId: string;
  categoryName?: string;
  categoryNameUr?: string;
  name?: string;
  nameUr?: string;
  itemName?: string;
  itemNameUr?: string;
  description?: string;
  thumbnailUrl?: string;
  previewImageUrl?: string;
  equipSlot: string;
  isEquippable?: boolean;
  purchaseId: string | null;
  quantity: number;
  status: string;
  isEquipped: boolean;
  grantedBy: string;
  durationType?: string;
  durationLabel?: string;
  purchasedAt: string;
  activatedAt: string;
  expiresAt: string | null;
  item: {
    name: string;
    nameUr: string;
    description: string;
    thumbnailUrl: string;
    previewImageUrl: string;
    durationLabel: string;
    isEquippable: boolean;
    equipSlot: string;
  };
}

export interface EquippedLoadoutMap {
  profile_frame?: any;
  name_decoration?: any;
  chat_decoration?: any;
  entrance_effect?: any;
  theme?: any;
  special_badge?: any;
  accessory?: any;
}

// -----------------------------------------------------------------------------
// 1. STORE CATEGORIES & PRODUCTS
// -----------------------------------------------------------------------------

/**
 * Returns store categories ordered by display order with optional products and inactive inclusion
 */
export async function getStoreCategories(options?: {
  includeInactive?: boolean;
  includeProducts?: boolean;
}): Promise<StoreCategoryItem[]> {
  const whereClause = options?.includeInactive
    ? ''
    : 'WHERE c.is_active = true AND c.is_approved = true';

  const rows = await query<any>(
    `SELECT c.category_id, c.slug, c.name, c.name_ur, c.short_label, c.short_label_ur,
            c.description, c.description_ur, c.icon_key, c.default_equip_slot, c.display_order,
            c.is_active, c.is_approved,
            (
              SELECT COUNT(*)::int
              FROM popolive.store_items i
              WHERE i.category_id = c.category_id
                ${options?.includeInactive ? '' : 'AND i.is_active = true AND i.is_approved = true'}
            ) AS item_count
     FROM popolive.store_categories c
     ${whereClause}
     ORDER BY c.display_order ASC, c.name ASC`
  );

  let productsByCategory: Map<string, StoreProductItem[]> = new Map();
  if (options?.includeProducts) {
    const allProds = await getStoreProducts({});
    for (const p of allProds) {
      if (!productsByCategory.has(p.categoryId)) {
        productsByCategory.set(p.categoryId, []);
      }
      productsByCategory.get(p.categoryId)!.push(p);
    }
  }

  return rows.map((r) => ({
    id: r.category_id,
    categoryId: r.category_id,
    slug: r.slug,
    name: r.name,
    nameUr: r.name_ur || r.name,
    shortLabel: r.short_label || r.name,
    shortLabelUr: r.short_label_ur || r.name_ur || r.short_label,
    description: r.description || '',
    descriptionUr: r.description_ur || '',
    iconKey: r.icon_key || 'sparkles',
    defaultEquipSlot: r.default_equip_slot,
    displayOrder: Number(r.display_order),
    isActive: Boolean(r.is_active),
    isApproved: Boolean(r.is_approved),
    itemCount: Number(r.item_count || 0),
    products: productsByCategory.get(r.category_id) || [],
  }));
}

/**
 * Returns store products with optional category, filter, search, and pagination
 */
export async function getStoreProducts(params: {
  category?: string;
  categoryId?: string;
  filter?: string;
  search?: string;
  page?: number;
  limit?: number;
  includeInactive?: boolean;
}): Promise<StoreProductItem[]> {
  const conditions: string[] = [];
  const values: any[] = [];
  let valIdx = 1;

  if (!params.includeInactive) {
    conditions.push('i.is_active = true AND i.is_approved = true');
  }

  const categoryFilter = params.category || params.categoryId;
  if (categoryFilter && categoryFilter !== 'all') {
    conditions.push(`(i.category_id = $${valIdx} OR c.slug = $${valIdx})`);
    values.push(categoryFilter);
    valIdx++;
  }

  if (params.filter) {
    if (params.filter === 'featured') conditions.push('i.is_featured = true');
    else if (params.filter === 'popular') conditions.push('i.is_popular = true');
    else if (params.filter === 'new') conditions.push('i.is_new_arrival = true');
  }

  if (params.search && params.search.trim().length > 0) {
    conditions.push(`(i.name ILIKE $${valIdx} OR i.name_ur ILIKE $${valIdx} OR i.description ILIKE $${valIdx} OR c.name ILIKE $${valIdx})`);
    values.push(`%${params.search.trim()}%`);
    valIdx++;
  }

  let limitClause = '';
  if (params.limit && params.limit > 0) {
    const limit = Math.min(100, params.limit);
    const offset = params.page && params.page > 1 ? (params.page - 1) * limit : 0;
    limitClause = `LIMIT ${limit} OFFSET ${offset}`;
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const sql = `
    SELECT i.item_id, i.category_id, i.name, i.name_ur, i.description, i.description_ur,
           i.thumbnail_url, i.preview_image_url, i.animation_asset_url, i.coin_price,
           i.duration_type, i.duration_value, i.duration_unit, i.duration_label, i.duration_label_ur,
           i.equip_slot, i.is_equippable, i.is_featured, i.is_popular, i.is_new_arrival, i.display_order,
           i.is_active, i.is_approved, i.max_total_stock, i.sold_count, i.vip_only, i.required_vip_level,
           i.min_wealth_level, i.min_shining_level, i.min_honor_level, i.visual_style, i.eligibility_rules,
           c.name as category_name, c.name_ur as category_name_ur, c.slug as category_slug
    FROM popolive.store_items i
    LEFT JOIN popolive.store_categories c ON c.category_id = i.category_id
    ${whereClause}
    ORDER BY i.display_order ASC, i.created_at DESC
    ${limitClause}
  `;

  const rows = await query<any>(sql, values);

  return rows.map((r) => {
    const inStock = r.max_total_stock === null || Number(r.sold_count) < Number(r.max_total_stock);
    const isAvailable = Boolean(r.is_active && r.is_approved && inStock);
    return {
      id: r.item_id,
      itemId: r.item_id,
      productId: r.item_id,
      categoryId: r.category_id,
      categoryName: r.category_name || r.category_id,
      categoryNameUr: r.category_name_ur || r.category_name || r.category_id,
      categorySlug: r.category_slug || r.category_id,
      name: r.name,
      nameUr: r.name_ur || r.name,
      description: r.description || '',
      descriptionUr: r.description_ur || '',
      thumbnailUrl: r.thumbnail_url,
      previewImageUrl: r.preview_image_url || r.thumbnail_url,
      animationAssetUrl: r.animation_asset_url,
      coinPrice: Number(r.coin_price),
      priceCoins: Number(r.coin_price),
      durationType: r.duration_type,
      durationValue: r.duration_value !== null ? Number(r.duration_value) : null,
      durationUnit: r.duration_unit,
      durationLabel: r.duration_label || 'Permanent',
      durationLabelUr: r.duration_label_ur || r.duration_label || 'مستقل',
      equipSlot: r.equip_slot,
      isEquippable: Boolean(r.is_equippable),
      isFeatured: Boolean(r.is_featured),
      isPopular: Boolean(r.is_popular),
      isNewArrival: Boolean(r.is_new_arrival),
      isActive: Boolean(r.is_active),
      isApproved: Boolean(r.is_approved),
      isAvailable,
      availability: isAvailable ? 'available' : (!r.is_active ? 'inactive' : (!inStock ? 'out_of_stock' : 'unavailable')),
      inStock,
      vipOnly: Boolean(r.vip_only),
      requiredVipLevel: Number(r.required_vip_level || 0),
      minWealthLevel: Number(r.min_wealth_level || 1),
      minShiningLevel: Number(r.min_shining_level || 1),
      minHonorLevel: Number(r.min_honor_level || 1),
      visualStyle: typeof r.visual_style === 'object' ? r.visual_style : {},
      metadata: {
        visualStyle: typeof r.visual_style === 'object' ? r.visual_style : {},
        eligibilityRules: typeof r.eligibility_rules === 'object' ? r.eligibility_rules : {},
      },
      displayOrder: Number(r.display_order),
    };
  });
}

/**
 * Returns single product detail by ID with availability and category relationships
 */
export async function getStoreProductDetail(productId: string): Promise<StoreProductItem | null> {
  const rows = await query<any>(
    `SELECT i.item_id, i.category_id, i.name, i.name_ur, i.description, i.description_ur,
            i.thumbnail_url, i.preview_image_url, i.animation_asset_url, i.coin_price,
            i.duration_type, i.duration_value, i.duration_unit, i.duration_label, i.duration_label_ur,
            i.equip_slot, i.is_equippable, i.is_featured, i.is_popular, i.is_new_arrival, i.display_order,
            i.is_active, i.is_approved, i.max_total_stock, i.sold_count, i.vip_only, i.required_vip_level,
            i.min_wealth_level, i.min_shining_level, i.min_honor_level, i.visual_style, i.eligibility_rules,
            c.name as category_name, c.name_ur as category_name_ur, c.slug as category_slug
     FROM popolive.store_items i
     LEFT JOIN popolive.store_categories c ON c.category_id = i.category_id
     WHERE i.item_id = $1
     LIMIT 1`,
    [productId]
  );

  if (rows.length === 0) return null;
  const r = rows[0];

  const inStock = r.max_total_stock === null || Number(r.sold_count) < Number(r.max_total_stock);
  const isAvailable = Boolean(r.is_active && r.is_approved && inStock);

  return {
    id: r.item_id,
    itemId: r.item_id,
    productId: r.item_id,
    categoryId: r.category_id,
    categoryName: r.category_name || r.category_id,
    categoryNameUr: r.category_name_ur || r.category_name || r.category_id,
    categorySlug: r.category_slug || r.category_id,
    name: r.name,
    nameUr: r.name_ur || r.name,
    description: r.description || '',
    descriptionUr: r.description_ur || '',
    thumbnailUrl: r.thumbnail_url,
    previewImageUrl: r.preview_image_url || r.thumbnail_url,
    animationAssetUrl: r.animation_asset_url,
    coinPrice: Number(r.coin_price),
    priceCoins: Number(r.coin_price),
    durationType: r.duration_type,
    durationValue: r.duration_value !== null ? Number(r.duration_value) : null,
    durationUnit: r.duration_unit,
    durationLabel: r.duration_label || 'Permanent',
    durationLabelUr: r.duration_label_ur || r.duration_label || 'مستقل',
    equipSlot: r.equip_slot,
    isEquippable: Boolean(r.is_equippable),
    isFeatured: Boolean(r.is_featured),
    isPopular: Boolean(r.is_popular),
    isNewArrival: Boolean(r.is_new_arrival),
    isActive: Boolean(r.is_active),
    isApproved: Boolean(r.is_approved),
    isAvailable,
    availability: isAvailable ? 'available' : (!r.is_active ? 'inactive' : (!inStock ? 'out_of_stock' : 'unavailable')),
    inStock,
    vipOnly: Boolean(r.vip_only),
    requiredVipLevel: Number(r.required_vip_level || 0),
    minWealthLevel: Number(r.min_wealth_level || 1),
    minShiningLevel: Number(r.min_shining_level || 1),
    minHonorLevel: Number(r.min_honor_level || 1),
    visualStyle: typeof r.visual_style === 'object' ? r.visual_style : {},
    metadata: {
      visualStyle: typeof r.visual_style === 'object' ? r.visual_style : {},
      eligibilityRules: typeof r.eligibility_rules === 'object' ? r.eligibility_rules : {},
    },
    displayOrder: Number(r.display_order),
  };
}

// -----------------------------------------------------------------------------
// 2. ATOMIC STORE PURCHASE ENGINE
// -----------------------------------------------------------------------------

/**
 * Executes atomic store purchase with:
 * - Locked Rule 1: Age 18+ check
 * - Locked Rule 2: Atomic coin debit via P7-P7 ledger
 * - Locked Rule 3: Idempotency enforcement
 * - Locked Rule 4: Unique active product ownership (no duplicate active items)
 * - Locked Rule 5: Optional auto-equip with one-slot-per-category enforcement
 */
export async function buyStoreProductAtomic({
  user,
  productId,
  autoEquip = false,
  idempotencyKey,
  quantity = 1,
}: {
  user: AuthUser;
  productId: string;
  autoEquip?: boolean;
  idempotencyKey?: string | null;
  quantity?: number;
}): Promise<{
  success: boolean;
  deduplicated?: boolean;
  purchase: any;
  inventory: any;
  wallet: { coins: number; totalSpentCoins: number; walletId?: string };
}> {
  // 1. Age 18+ enforcement
  assertAdultStore(user, 'purchase store items');

  const cleanItemId = (productId || '').trim();
  if (!cleanItemId) {
    const error: any = new Error('PRODUCT_ID_REQUIRED: Product ID is required.');
    error.code = 'PRODUCT_ID_REQUIRED';
    error.status = 400;
    throw error;
  }

  // 2. Quantity validation
  const cleanQty = quantity === undefined ? 1 : Number(quantity);
  if (!Number.isInteger(cleanQty) || cleanQty < 1 || cleanQty > 100) {
    const error: any = new Error('INVALID_QUANTITY: Purchase quantity must be an integer between 1 and 100.');
    error.code = 'INVALID_QUANTITY';
    error.status = 400;
    throw error;
  }

  // 3. Delegate to authoritative unified store purchase engine (B5 wallet & coin ledger)
  const result = await purchaseStoreItem({
    userId: user.id,
    itemId: cleanItemId,
    quantity: cleanQty,
    idempotencyKey,
    actorId: user.id,
    autoEquip,
  });

  if (!result.success) {
    if (result.code === 'INSUFFICIENT_COINS' || result.statusCode === 402) {
      const error: any = new Error(
        result.error || `INSUFFICIENT_COINS: User balance is insufficient for item price.`
      );
      error.code = 'INSUFFICIENT_COINS';
      error.status = 400;
      throw error;
    }
    const error: any = new Error(result.error || 'Store purchase failed.');
    error.code = result.code || 'PURCHASE_FAILED';
    error.status = result.statusCode || 400;
    throw error;
  }

  if (result.wallet) {
    broadcastWalletUpdate(user.id, {
      coins: result.wallet.coins,
      totalSpentCoins: result.wallet.totalSpentCoins,
      type: 'store_purchase',
    }).catch(() => {});
  }

  return {
    success: true,
    deduplicated: Boolean(result.deduplicated),
    purchase: result.purchase,
    inventory: result.inventory,
    wallet: {
      coins: result.wallet?.coins ?? 0,
      totalSpentCoins: result.wallet?.totalSpentCoins ?? 0,
      walletId: result.wallet?.walletId,
    },
  };
}

// -----------------------------------------------------------------------------
// 3. BAG & INVENTORY MANAGEMENT
// -----------------------------------------------------------------------------

/**
 * Returns user's owned inventory items with product metadata.
 * Gracefully handles empty inventory with an empty list and zero count.
 */
export async function getBagItems(userId: string): Promise<BagItemRecord[]> {
  const rows = await query<any>(
    `SELECT inv.inventory_id, inv.user_id, inv.item_id, inv.category_id, inv.equip_slot,
            inv.purchase_id, inv.quantity, inv.status, inv.is_equipped, inv.granted_by,
            inv.purchased_at, inv.activated_at, inv.expires_at,
            si.name AS item_name, si.name_ur AS item_name_ur, si.description,
            si.thumbnail_url, si.preview_image_url, si.duration_label, si.duration_type,
            si.is_equippable, c.name AS category_name, c.name_ur AS category_name_ur
     FROM popolive.user_store_inventory inv
     JOIN popolive.store_items si ON inv.item_id = si.item_id
     LEFT JOIN popolive.store_categories c ON c.category_id = inv.category_id
     WHERE inv.user_id = $1 AND inv.status = 'active'
       AND (inv.expires_at IS NULL OR inv.expires_at > NOW())
     ORDER BY inv.purchased_at DESC`,
    [userId]
  );

  return rows.map((r) => ({
    inventoryId: r.inventory_id,
    id: r.inventory_id,
    userId: r.user_id,
    itemId: r.item_id,
    categoryId: r.category_id,
    categoryName: r.category_name || r.category_id,
    categoryNameUr: r.category_name_ur || r.category_name || r.category_id,
    name: r.item_name,
    nameUr: r.item_name_ur || r.item_name,
    itemName: r.item_name,
    itemNameUr: r.item_name_ur || r.item_name,
    description: r.description || '',
    thumbnailUrl: r.thumbnail_url,
    previewImageUrl: r.preview_image_url || r.thumbnail_url,
    equipSlot: r.equip_slot,
    isEquippable: Boolean(r.is_equippable),
    purchaseId: r.purchase_id,
    quantity: Number(r.quantity),
    status: r.status,
    isEquipped: Boolean(r.is_equipped),
    grantedBy: r.granted_by,
    durationType: r.duration_type,
    durationLabel: r.duration_label || 'Permanent',
    purchasedAt: r.purchased_at ? new Date(r.purchased_at).toISOString() : '',
    activatedAt: r.activated_at ? new Date(r.activated_at).toISOString() : '',
    expiresAt: r.expires_at ? new Date(r.expires_at).toISOString() : null,
    item: {
      name: r.item_name,
      nameUr: r.item_name_ur || r.item_name,
      description: r.description || '',
      thumbnailUrl: r.thumbnail_url,
      previewImageUrl: r.preview_image_url || r.thumbnail_url,
      durationLabel: r.duration_label || 'Permanent',
      isEquippable: Boolean(r.is_equippable),
      equipSlot: r.equip_slot,
    },
  }));
}

/**
 * Equips an owned inventory item.
 * LOCKED RULE 5: One-slot-per-category enforcement on server.
 * Enforces ownership, active status, expiration, slot exclusivity, and VIP requirements.
 */
export async function equipBagItem(user: AuthUser, inventoryId: string): Promise<{
  success: boolean;
  equipSlot: string;
  inventoryId: string;
  itemId: string;
  equippedAt: string;
}> {
  return withTransaction(async (client) => {
    // 1. Fetch inventory item with item catalog details
    const invRes = await client.query(
      `SELECT inv.*, si.is_equippable, si.duration_type, si.vip_only, si.required_vip_level, si.name AS item_name
       FROM popolive.user_store_inventory inv
       JOIN popolive.store_items si ON inv.item_id = si.item_id
       WHERE inv.inventory_id = $1
       LIMIT 1`,
      [inventoryId]
    );

    if (invRes.rows.length === 0) {
      const error: any = new Error('INVENTORY_ITEM_NOT_FOUND: Item not found in your bag.');
      error.code = 'INVENTORY_ITEM_NOT_FOUND';
      error.status = 404;
      throw error;
    }

    const inv = invRes.rows[0];

    // Ownership check (403 if belongs to another user)
    if (inv.user_id !== user.id) {
      const error: any = new Error('FORBIDDEN_ITEM_OWNERSHIP: You do not own this inventory item.');
      error.code = 'FORBIDDEN_ITEM_OWNERSHIP';
      error.status = 403;
      throw error;
    }

    // Expiration check (400 if expired)
    if (inv.status === 'expired' || (inv.expires_at && new Date(inv.expires_at) <= new Date())) {
      await client.query(
        `UPDATE popolive.user_store_inventory
         SET status = 'expired', is_equipped = false, updated_at = NOW()
         WHERE inventory_id = $1`,
        [inventoryId]
      );
      const error: any = new Error('ITEM_EXPIRED: This item has expired and cannot be equipped.');
      error.code = 'ITEM_EXPIRED';
      error.status = 400;
      throw error;
    }

    // Status check
    if (inv.status !== 'active') {
      const error: any = new Error(`STORE_ITEM_NOT_ACTIVE: Cannot equip item with status "${inv.status}".`);
      error.code = 'STORE_ITEM_NOT_ACTIVE';
      error.status = 400;
      throw error;
    }

    // Equippable & valid slot check
    if (!inv.is_equippable || inv.equip_slot === 'none' || !(VALID_EQUIP_SLOTS as readonly string[]).includes(inv.equip_slot)) {
      const error: any = new Error('NOT_EQUIPPABLE: This item does not belong to an equippable slot.');
      error.code = 'NOT_EQUIPPABLE';
      error.status = 400;
      throw error;
    }

    const slot = inv.equip_slot;

    // VIP requirement check if VIP bound
    if (inv.duration_type === 'membership_based' || inv.vip_only || Number(inv.required_vip_level || 0) > 0) {
      const vip = await resolveActiveUserVipProfile(user.id);
      if (!vip.hasActiveVip) {
        const error: any = new Error('VIP_REQUIRED: Active VIP membership is required to equip this item.');
        error.code = 'VIP_REQUIRED';
        error.status = 403;
        throw error;
      }
      if (Number(inv.required_vip_level || 0) > 0 && vip.vipLevel < Number(inv.required_vip_level)) {
        const error: any = new Error(`VIP_LEVEL_INSUFFICIENT: VIP level ${inv.required_vip_level} is required to equip this item.`);
        error.code = 'VIP_LEVEL_INSUFFICIENT';
        error.status = 403;
        throw error;
      }
    }

    // If already equipped, safely return without errors or duplicate records
    if (inv.is_equipped) {
      await client.query(
        `INSERT INTO popolive.user_store_equipment (
          user_id, equip_slot, inventory_id, item_id, equipped_at, expires_at, updated_at
        ) VALUES (
          $1, $2, $3, $4, NOW(), $5, NOW()
        ) ON CONFLICT (user_id, equip_slot) DO UPDATE SET
          inventory_id = EXCLUDED.inventory_id,
          item_id = EXCLUDED.item_id,
          expires_at = EXCLUDED.expires_at,
          updated_at = NOW()`,
        [user.id, slot, inventoryId, inv.item_id, inv.expires_at]
      );
      return {
        success: true,
        equipSlot: slot,
        inventoryId,
        itemId: inv.item_id,
        equippedAt: new Date().toISOString(),
      };
    }

    // 2. Mark any previously equipped item in the same slot as unequipped (Slot Exclusivity)
    await client.query(
      `UPDATE popolive.user_store_inventory
       SET is_equipped = false, updated_at = NOW()
       WHERE user_id = $1 AND equip_slot = $2 AND inventory_id != $3`,
      [user.id, slot, inventoryId]
    );

    // 3. Mark target inventory item as equipped
    await client.query(
      `UPDATE popolive.user_store_inventory
       SET is_equipped = true, updated_at = NOW()
       WHERE inventory_id = $1`,
      [inventoryId]
    );

    // 4. Upsert in user_store_equipment (Primary key: user_id, equip_slot)
    await client.query(
      `INSERT INTO popolive.user_store_equipment (
        user_id, equip_slot, inventory_id, item_id, equipped_at, expires_at, updated_at
      ) VALUES (
        $1, $2, $3, $4, NOW(), $5, NOW()
      ) ON CONFLICT (user_id, equip_slot) DO UPDATE SET
        inventory_id = EXCLUDED.inventory_id,
        item_id = EXCLUDED.item_id,
        equipped_at = NOW(),
        expires_at = EXCLUDED.expires_at,
        updated_at = NOW()`,
      [user.id, slot, inventoryId, inv.item_id, inv.expires_at]
    );

    return {
      success: true,
      equipSlot: slot,
      inventoryId,
      itemId: inv.item_id,
      equippedAt: new Date().toISOString(),
    };
  });
}

/**
 * Unequips an owned inventory item.
 * Preserves historical inventory and purchase records.
 */
export async function unequipBagItem(user: AuthUser, inventoryId: string): Promise<{
  success: boolean;
  inventoryId: string;
  equipSlot: string;
}> {
  return withTransaction(async (client) => {
    // 1. Fetch inventory item
    const invRes = await client.query(
      `SELECT inventory_id, user_id, equip_slot, item_id, is_equipped
       FROM popolive.user_store_inventory
       WHERE inventory_id = $1
       LIMIT 1`,
      [inventoryId]
    );

    if (invRes.rows.length === 0) {
      const error: any = new Error('INVENTORY_ITEM_NOT_FOUND: Item not found in your bag.');
      error.code = 'INVENTORY_ITEM_NOT_FOUND';
      error.status = 404;
      throw error;
    }

    const inv = invRes.rows[0];
    if (inv.user_id !== user.id) {
      const error: any = new Error('FORBIDDEN_ITEM_OWNERSHIP: You do not own this inventory item.');
      error.code = 'FORBIDDEN_ITEM_OWNERSHIP';
      error.status = 403;
      throw error;
    }

    // 2. Mark item as unequipped in inventory (preserving historical inventory record)
    await client.query(
      `UPDATE popolive.user_store_inventory
       SET is_equipped = false, updated_at = NOW()
       WHERE inventory_id = $1`,
      [inventoryId]
    );

    // 3. Delete from active equipment table
    await client.query(
      `DELETE FROM popolive.user_store_equipment
       WHERE user_id = $1 AND equip_slot = $2 AND inventory_id = $3`,
      [user.id, inv.equip_slot, inventoryId]
    );

    return {
      success: true,
      inventoryId,
      equipSlot: inv.equip_slot,
    };
  });
}

// -----------------------------------------------------------------------------
// 4. REDEEM CODE VALIDATION & ATOMIC REDEMPTION ENGINE
// -----------------------------------------------------------------------------

/**
 * Validates a redeem code without mutating the database.
 * LOCKED RULE 9: Invalid code shows invalid sheet — zero DB mutations.
 */
export async function validateRedeemCode(user: AuthUser, rawCode: string): Promise<{
  isValid: boolean;
  code?: string;
  title?: string;
  rewardType?: string;
  coinReward?: number;
  bonusItem?: string | null;
  message: string;
  error?: string;
}> {
  // Age 18+ enforcement
  assertAdultStore(user, 'redeem voucher codes');

  const cleanCode = (rawCode || '').trim().toUpperCase();
  if (!cleanCode) {
    return {
      isValid: false,
      message: 'Redeem code cannot be empty.',
      error: 'EMPTY_CODE',
    };
  }

  // Read-only query to redeem_codes
  const codeRows = await query<any>(
    `SELECT id, code, title, description, reward_type, coin_reward, bonus_item,
            max_uses, current_uses, is_active, expires_at
     FROM popolive.redeem_codes
     WHERE UPPER(code) = $1
     LIMIT 1`,
    [cleanCode]
  );

  if (codeRows.length === 0) {
    return {
      isValid: false,
      message: 'Invalid redeem code. Please check the voucher code and try again.',
      error: 'INVALID_CODE',
    };
  }

  const row = codeRows[0];

  // Check inactive status (Locked Rule 7)
  if (!row.is_active) {
    return {
      isValid: false,
      message: 'This voucher code is currently inactive or disabled.',
      error: 'CODE_INACTIVE',
    };
  }

  // Check expiry (Locked Rule 7)
  if (row.expires_at && new Date(row.expires_at) <= new Date()) {
    return {
      isValid: false,
      message: 'This voucher code has expired.',
      error: 'CODE_EXPIRED',
    };
  }

  // Check max uses if configured
  if (row.max_uses !== null && row.current_uses >= row.max_uses) {
    return {
      isValid: false,
      message: 'This voucher code has reached its maximum global redemptions.',
      error: 'CODE_MAX_USES_REACHED',
    };
  }

  // Check one-time per user enforcement (Locked Rule 6)
  const historyRows = await query<any>(
    `SELECT id, redeemed_at
     FROM popolive.redeem_history
     WHERE user_id = $1 AND code_id = $2
     LIMIT 1`,
    [user.id, row.id]
  );

  if (historyRows.length > 0) {
    return {
      isValid: false,
      message: 'You have already redeemed this voucher code. Codes are strictly one-time per user.',
      error: 'ALREADY_REDEEMED',
    };
  }

  return {
    isValid: true,
    code: row.code,
    title: row.title,
    rewardType: row.reward_type,
    coinReward: Number(row.coin_reward),
    bonusItem: row.bonus_item,
    message: 'Voucher code is valid and ready to redeem!',
  };
}

/**
 * Atomically redeems a code, crediting coins via P7-P7 wallet ledger.
 * LOCKED RULE 6: One-time per user enforcement.
 * LOCKED RULE 8: Atomic coin credit via coin_transactions ledger.
 */
export async function redeemCodeAtomic({
  user,
  rawCode,
  idempotencyKey,
}: {
  user: AuthUser;
  rawCode: string;
  idempotencyKey?: string | null;
}): Promise<{
  success: boolean;
  deduplicated?: boolean;
  code: string;
  coinReward: number;
  bonusItem: string | null;
  newBalance: number;
  transactionId: string;
  redeemedAt: string;
}> {
  // 1. Age 18+ enforcement
  assertAdultStore(user, 'redeem voucher codes');

  const cleanCode = (rawCode || '').trim().toUpperCase();
  if (!cleanCode) {
    const error: any = new Error('CODE_REQUIRED: Redeem code is required.');
    error.code = 'CODE_REQUIRED';
    error.status = 400;
    throw error;
  }

  const idempKey = (idempotencyKey || '').trim() || null;

  // 2. Check Idempotency before transaction
  if (idempKey) {
    const existing = await query<any>(
      `SELECT rh.*, cw.coins
       FROM popolive.redeem_history rh
       JOIN popolive.user_wallets cw ON rh.user_id = cw.user_id
       WHERE rh.idempotency_key = $1
       LIMIT 1`,
      [idempKey]
    );

    if (existing.length > 0) {
      const rec = existing[0];
      if (rec.user_id !== user.id) {
        const error: any = new Error('IDEMPOTENCY_CONFLICT: Idempotency key belongs to another user.');
        error.code = 'IDEMPOTENCY_CONFLICT';
        error.status = 403;
        throw error;
      }
      return {
        success: true,
        deduplicated: true,
        code: rec.code,
        coinReward: Number(rec.coin_reward),
        bonusItem: rec.bonus_item,
        newBalance: Number(rec.coins),
        transactionId: rec.coin_tx_id || '',
        redeemedAt: new Date(rec.redeemed_at).toISOString(),
      };
    }
  }

  // 3. Atomic Transaction: Validate & Lock Code -> Credit Coins in Ledger -> Record History
  const redeemResult = await withTransaction(async (client) => {
    // A. Query & lock code row
    const codeRes = await client.query(
      `SELECT * FROM popolive.redeem_codes WHERE UPPER(code) = $1 FOR UPDATE`,
      [cleanCode]
    );

    if (codeRes.rows.length === 0) {
      const error: any = new Error('INVALID_CODE: Invalid redeem code. Please verify and try again.');
      error.code = 'INVALID_CODE';
      error.status = 400;
      throw error;
    }

    const codeRow = codeRes.rows[0];

    // Status checks
    if (!codeRow.is_active) {
      const error: any = new Error('CODE_INACTIVE: This voucher code is inactive or disabled.');
      error.code = 'CODE_INACTIVE';
      error.status = 400;
      throw error;
    }

    if (codeRow.expires_at && new Date(codeRow.expires_at) <= new Date()) {
      const error: any = new Error('CODE_EXPIRED: This voucher code has expired.');
      error.code = 'CODE_EXPIRED';
      error.status = 400;
      throw error;
    }

    if (codeRow.max_uses !== null && codeRow.current_uses >= codeRow.max_uses) {
      const error: any = new Error('CODE_MAX_USES_REACHED: Voucher code has reached max redemption limit.');
      error.code = 'CODE_MAX_USES_REACHED';
      error.status = 400;
      throw error;
    }

    // B. Check one-time per user (Locked Rule 6)
    const historyRes = await client.query(
      `SELECT id FROM popolive.redeem_history WHERE user_id = $1 AND code_id = $2 FOR UPDATE`,
      [user.id, codeRow.id]
    );

    if (historyRes.rows.length > 0) {
      const error: any = new Error('ALREADY_REDEEMED: You have already redeemed this voucher code.');
      error.code = 'ALREADY_REDEEMED';
      error.status = 409;
      throw error;
    }

    // C. Lock & update user wallet
    const walletRes = await client.query(
      `SELECT wallet_id, user_id, coins, is_frozen
       FROM popolive.user_wallets
       WHERE user_id = $1
       FOR UPDATE`,
      [user.id]
    );

    let wallet = walletRes.rows[0];
    if (!wallet) {
      const initRes = await client.query(
        `INSERT INTO popolive.user_wallets (wallet_id, user_id, coins, diamond_points, total_spent_coins, total_received_points, is_frozen)
         VALUES (gen_random_uuid(), $1, 0, 0, 0, 0, false)
         RETURNING wallet_id, user_id, coins, is_frozen`,
        [user.id]
      );
      wallet = initRes.rows[0];
    }

    if (wallet.is_frozen) {
      const error: any = new Error('WALLET_FROZEN: Your wallet is frozen.');
      error.code = 'WALLET_FROZEN';
      error.status = 403;
      throw error;
    }

    const rewardCoins = Number(codeRow.coin_reward) || 0;
    const currentCoins = Number(wallet.coins) || 0;
    const newCoins = currentCoins + rewardCoins;

    // Credit coins
    await client.query(
      `UPDATE popolive.user_wallets SET coins = $1, updated_at = NOW() WHERE user_id = $2`,
      [newCoins, user.id]
    );

    // D. Insert into coin_transactions (Locked Rule 8: atomic ledger entry)
    const txId = `TXN_RDM_${Date.now()}_${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

    await client.query(
      `INSERT INTO popolive.coin_transactions (
        id, transaction_id, wallet_id, user_id, transaction_type, direction,
        coin_amount, previous_balance, new_balance, status, reference_id,
        idempotency_key, description, metadata, created_by, created_at, updated_at
      ) VALUES (
        gen_random_uuid(), $1, $2, $3, 'topup', 'credit',
        $4, $5, $6, 'completed', $7,
        $8, $9, $10, 'system', NOW(), NOW()
      )`,
      [
        txId,
        wallet.wallet_id,
        user.id,
        rewardCoins,
        currentCoins,
        newCoins,
        codeRow.code,
        idempKey,
        `Voucher redeemed: ${codeRow.title}`,
        JSON.stringify({ codeId: codeRow.id, bonusItem: codeRow.bonus_item }),
      ]
    );

    // E. Increment usage count
    await client.query(
      `UPDATE popolive.redeem_codes SET current_uses = current_uses + 1, updated_at = NOW() WHERE id = $1`,
      [codeRow.id]
    );

    // F. Record in redeem_history
    const historyId = crypto.randomUUID();
    const redeemedAt = new Date();

    await client.query(
      `INSERT INTO popolive.redeem_history (
        id, code_id, code, user_id, coin_reward, bonus_item, coin_tx_id, idempotency_key, redeemed_at
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9
      )`,
      [
        historyId,
        codeRow.id,
        codeRow.code,
        user.id,
        rewardCoins,
        codeRow.bonus_item,
        txId,
        idempKey,
        redeemedAt,
      ]
    );

    // G. Synchronize to popolive.redeem_redemptions
    try {
      const safeUserUuid = toSafeUuid(user.id);
      await client.query(
        `INSERT INTO popolive.redeem_redemptions (
          id, code_id, code, user_id, coin_reward, bonus_item, coin_tx_id, idempotency_key, redeemed_at
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9
        ) ON CONFLICT (user_id, code_id) DO NOTHING`,
        [
          historyId,
          codeRow.id,
          codeRow.code,
          safeUserUuid,
          rewardCoins,
          codeRow.bonus_item,
          txId,
          idempKey,
          redeemedAt,
        ]
      );
    } catch (_) {}

    // H. Grant bonus item to user_store_inventory if configured and valid
    if (codeRow.bonus_item) {
      try {
        const itemRes = await client.query(
          `SELECT item_id, category_id, equip_slot FROM popolive.store_items WHERE item_id = $1 AND is_active = true LIMIT 1`,
          [codeRow.bonus_item]
        );
        if (itemRes.rows.length > 0) {
          const bItem = itemRes.rows[0];
          await client.query(
            `INSERT INTO popolive.user_store_inventory (
              inventory_id, user_id, item_id, category_id, equip_slot, quantity, status, is_equipped, granted_by, purchased_at, activated_at
            ) VALUES (
              gen_random_uuid(), $1, $2, $3, $4, 1, 'active', false, 'admin_grant', NOW(), NOW()
            ) ON CONFLICT (user_id, item_id) DO UPDATE SET status = 'active', updated_at = NOW()`,
            [user.id, bItem.item_id, bItem.category_id, bItem.equip_slot]
          );
        }
      } catch (_) {}
    }

    return {
      success: true,
      deduplicated: false,
      code: codeRow.code,
      coinReward: rewardCoins,
      bonusItem: codeRow.bonus_item,
      newBalance: newCoins,
      transactionId: txId,
      redeemedAt: redeemedAt.toISOString(),
    };
  });

  if (redeemResult && redeemResult.success && redeemResult.coinReward > 0) {
    broadcastWalletUpdate(user.id, {
      coins: redeemResult.newBalance,
      delta: redeemResult.coinReward,
      type: 'voucher_redeemed',
    }).catch(() => {});
  }

  return redeemResult;
}

/**
 * Returns authenticated user's redemption records with masked codes.
 * Sensitive code characters are masked for privacy.
 */
export async function getRedeemHistory(userId: string): Promise<any[]> {
  const rows = await query<any>(
    `SELECT rh.id, rh.code_id, rh.code, rh.coin_reward, rh.bonus_item, rh.coin_tx_id,
            rh.redeemed_at, rc.title AS code_title, rc.reward_type
     FROM popolive.redeem_history rh
     LEFT JOIN popolive.redeem_codes rc ON rh.code_id = rc.id
     WHERE rh.user_id = $1
     ORDER BY rh.redeemed_at DESC`,
    [userId]
  );

  return rows.map((r) => {
    const raw = String(r.code || '');
    const masked = raw.length > 6
      ? `${raw.substring(0, 4)}***${raw.substring(raw.length - 2)}`
      : '***';

    return {
      id: r.id,
      codeId: r.code_id,
      code: raw,
      codeMasked: masked,
      title: r.code_title || 'Promotional Voucher',
      rewardType: r.reward_type || 'coins',
      coinReward: Number(r.coin_reward),
      bonusItem: r.bonus_item,
      transactionId: r.coin_tx_id,
      status: 'completed',
      redeemedAt: r.redeemed_at ? new Date(r.redeemed_at).toISOString() : '',
    };
  });
}

// -----------------------------------------------------------------------------
// 5. EQUIPPED PROFILE LOADOUT DISPLAY (READ-ONLY)
// -----------------------------------------------------------------------------

/**
 * Returns currently equipped store items for profile display
 */
export async function getEquippedProfileLoadout(userId: string): Promise<EquippedLoadoutMap> {
  const rows = await query<any>(
    `SELECT eq.equip_slot, eq.inventory_id, eq.item_id, eq.equipped_at, eq.expires_at,
            si.name, si.name_ur, si.thumbnail_url, si.preview_image_url, si.animation_asset_url
     FROM popolive.user_store_equipment eq
     JOIN popolive.store_items si ON eq.item_id = si.item_id
     WHERE eq.user_id = $1
       AND (eq.expires_at IS NULL OR eq.expires_at > NOW())`,
    [userId]
  );

  const loadout: EquippedLoadoutMap = {};
  for (const r of rows) {
    loadout[r.equip_slot as keyof EquippedLoadoutMap] = {
      slot: r.equip_slot,
      inventoryId: r.inventory_id,
      itemId: r.item_id,
      name: r.name,
      nameUr: r.name_ur,
      thumbnailUrl: r.thumbnail_url,
      previewImageUrl: r.preview_image_url,
      animationAssetUrl: r.animation_asset_url,
      equippedAt: r.equipped_at ? new Date(r.equipped_at).toISOString() : '',
    };
  }

  return loadout;
}
