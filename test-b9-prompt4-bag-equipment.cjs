/**
 * ============================================================================
 * POPO LIVE — PHASE B9 PROMPT 4 OF 5:
 * BAG INVENTORY + EQUIP / UNEQUIP ITEMS + PERSISTENT USER INVENTORY
 *
 * Master Plan Reference: POPO-LIVE-BACKEND-REALTIME-PLAN.pdf (Section 7, B9, page 4)
 *
 * Complete Automated Test Suite covering all 18 core requirements:
 * 1. Empty bag: returns empty inventory [] and count 0 (zero fake fixtures)
 * 2. Purchased item appears in bag (inventoryId, itemId, slot, duration, quantity)
 * 3. Correct ownership: user only sees their own items
 * 4. Unauthorized access: unauthenticated requests return HTTP 401
 * 5. Equip item: marks item as equipped in PostgreSQL and updates user_store_equipment
 * 6. Idempotent equip: already equipped item handled safely without error or duplicate rows
 * 7. Slot exclusivity: equipping item B in slot S unequips previous item A in slot S
 * 8. Multi-slot support: items in distinct slots coexist cleanly
 * 9. Unequip item: marks item unequipped, deletes from user_store_equipment, preserves inventory row
 * 10. Non-equippable item rejection: slot 'none' or is_equippable=false returns HTTP 400
 * 11. Expired item rejection: expired item returns HTTP 400
 * 12. Unowned item rejection: equipping another user's item returns HTTP 403 or 404
 * 13. Non-existent item rejection: invalid inventoryId returns HTTP 404
 * 14. VIP required item gating: VIP-bound item without active VIP returns HTTP 403
 * 15. Mobile Bag API: GET /api/bag, POST /api/bag/items/:id/equip, DELETE /api/bag/items/:id/equip
 * 16. Web Store API: GET /api/store/inventory, POST /api/store/equip, POST /api/store/unequip
 * 17. Cross-client consistency: mobile and web see identical equipment state
 * 18. Zero fixture fallback: verified when USE_STORE_API = ON
 * ============================================================================
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

function loadEnvFile(filePath) {
  if (fs.existsSync(filePath)) {
    const content = fs.readFileSync(filePath, 'utf8');
    for (const line of content.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith('#')) {
        const idx = trimmed.indexOf('=');
        if (idx !== -1) {
          const key = trimmed.slice(0, idx).trim();
          const val = trimmed.slice(idx + 1).trim();
          if (!process.env[key]) {
            process.env[key] = val;
          }
        }
      }
    }
  }
}

loadEnvFile(path.resolve(__dirname, 'apps/web/.env.local'));
loadEnvFile(path.resolve(__dirname, 'apps/web/.env.development'));
process.env.NEXT_PUBLIC_USE_STORE_API = 'true';
process.env.USE_STORE_API = 'true';
process.env.NEXT_PUBLIC_USE_VIP_API = 'true';
process.env.USE_VIP_API = 'true';

const { NextRequest } = require(path.resolve(__dirname, 'apps/web/node_modules/next/server'));
const { Pool } = require(path.resolve(__dirname, 'apps/web/node_modules/pg'));

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://nordleads:local-platform-password@127.0.0.1:55432/nordleads?schema=popolive',
  options: '-c search_path=popolive,public',
});

// Import route handlers
const bagRoute = require(path.resolve(__dirname, 'apps/web/app/api/bag/route.ts'));
const bagEquipRoute = require(path.resolve(__dirname, 'apps/web/app/api/bag/items/[inventoryId]/equip/route.ts'));
const bagUnequipRoute = require(path.resolve(__dirname, 'apps/web/app/api/bag/items/[inventoryId]/unequip/route.ts'));
const storeInventoryRoute = require(path.resolve(__dirname, 'apps/web/app/api/store/inventory/route.ts'));
const storeEquipRoute = require(path.resolve(__dirname, 'apps/web/app/api/store/equip/route.ts'));
const storeUnequipRoute = require(path.resolve(__dirname, 'apps/web/app/api/store/unequip/route.ts'));

const { getBagItems, equipBagItem, unequipBagItem } = require(path.resolve(__dirname, 'apps/web/lib/storeApiService.ts'));
const { getUserStoreInventory, equipStoreInventoryItem, unequipStoreItem } = require(path.resolve(__dirname, 'apps/web/lib/store.ts'));
const { createSession } = require(path.resolve(__dirname, 'apps/web/lib/auth.ts'));

let totalChecks = 0;
let passedChecks = 0;
let failedChecks = 0;

function assert(condition, message) {
  totalChecks++;
  if (condition) {
    passedChecks++;
    console.log(`  ✓ [PASS] ${message}`);
  } else {
    failedChecks++;
    console.error(`  ✗ [FAIL] ${message}`);
  }
}

const USER_A_ID = `00000000-0000-0000-0000-b9a000000001`;
const USER_B_ID = `00000000-0000-0000-0000-b9b000000002`;

let tokenA = '';
let tokenB = '';

const ITEM_FRAME_1 = 'item_b9_frame_neon_01';
const ITEM_FRAME_2 = 'item_b9_frame_gold_02';
const ITEM_FRAME_EXPIRED = 'item_b9_frame_expired_01';
const ITEM_DECO_1 = 'item_b9_deco_spark_01';
const ITEM_GIFT_1 = 'item_b9_gift_rose_01';
const ITEM_VIP_ENTRANCE = 'item_b9_entrance_dragon_01';

async function setup() {
  const client = await pool.connect();
  try {
    console.log('\n--- SETTING UP B9 PROMPT 4 TEST ENVIRONMENT ---');

    // Clean up previous test equipment, inventory, and purchases
    await client.query(`DELETE FROM popolive.user_vip_memberships WHERE user_id IN ($1, $2)`, [USER_A_ID, USER_B_ID]);
    await client.query(`DELETE FROM popolive.vip_membership_records WHERE user_id IN ($1, $2)`, [USER_A_ID, USER_B_ID]);
    await client.query(`DELETE FROM popolive.user_store_equipment WHERE user_id IN ($1, $2)`, [USER_A_ID, USER_B_ID]);
    await client.query(`DELETE FROM popolive.user_store_inventory WHERE user_id IN ($1, $2)`, [USER_A_ID, USER_B_ID]);
    await client.query(`DELETE FROM popolive.store_purchases WHERE user_id IN ($1, $2)`, [USER_A_ID, USER_B_ID]);
    await client.query(`DELETE FROM popolive.coin_transactions WHERE user_id IN ($1, $2)`, [USER_A_ID, USER_B_ID]);
    await client.query(`DELETE FROM popolive.sessions WHERE user_id IN ($1, $2)`, [USER_A_ID, USER_B_ID]);

    // Ensure test users exist with adult verification
    const insertUserSql = `
      INSERT INTO popolive.users (
        id, poppo_id, nickname, birthdate, is_adult_verified, role, status, avatar_url, wealth_level, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, true, 'user', 'active', 'https://example.com/avatar.png', 5, NOW(), NOW())
      ON CONFLICT (id) DO UPDATE SET
        is_adult_verified = true, status = 'active', updated_at = NOW()`;

    await client.query(insertUserSql, [USER_A_ID, '990001', 'TestUserBagA', '1995-05-15']);
    await client.query(insertUserSql, [USER_B_ID, '990002', 'TestUserBagB', '1998-08-20']);

    // Ensure wallets exist
    const insertWalletSql = `
      INSERT INTO popolive.user_wallets (user_id, coins, diamond_points, total_spent_coins, created_at, updated_at)
      VALUES ($1, 50000, 0, 0, NOW(), NOW())
      ON CONFLICT (user_id) DO UPDATE SET coins = 50000, total_spent_coins = 0, updated_at = NOW()`;

    await client.query(insertWalletSql, [USER_A_ID]);
    await client.query(insertWalletSql, [USER_B_ID]);

    // Ensure test store items exist
    const insertItemSql = `
      INSERT INTO popolive.store_items (
        item_id, category_id, name, name_ur, description, thumbnail_url, preview_image_url,
        coin_price, duration_type, duration_value, duration_unit, duration_label, duration_label_ur,
        equip_slot, is_equippable, is_active, is_approved, vip_only, required_vip_level,
        min_wealth_level, min_shining_level, min_honor_level, display_order
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, true, true, $16, $17, 1, 1, 1, 1)
      ON CONFLICT (item_id) DO UPDATE SET
        is_active = true, is_approved = true, equip_slot = EXCLUDED.equip_slot, is_equippable = EXCLUDED.is_equippable,
        vip_only = EXCLUDED.vip_only, required_vip_level = EXCLUDED.required_vip_level
    `;

    await client.query(insertItemSql, [
      ITEM_FRAME_1, 'profile_frames', 'Neon Cyber Frame', 'نیین سائبر فریم', 'Futuristic neon border',
      'https://example.com/neon.png', 'https://example.com/neon_prev.png', 500,
      'permanent', null, 'permanent', 'Permanent', 'مستقل', 'profile_frame', true, false, 0
    ]);

    await client.query(insertItemSql, [
      ITEM_FRAME_2, 'profile_frames', 'Golden Royal Frame', 'سنہری شاہی فریم', 'Royal gold border',
      'https://example.com/gold.png', 'https://example.com/gold_prev.png', 800,
      'limited_duration', 30, 'days', '30 Days', '30 دن', 'profile_frame', true, false, 0
    ]);

    await client.query(insertItemSql, [
      ITEM_FRAME_EXPIRED, 'profile_frames', 'Expired Ghost Frame', 'ختم شدہ فریم', 'Expired test frame',
      'https://example.com/ghost.png', 'https://example.com/ghost_prev.png', 100,
      'limited_duration', 1, 'days', '1 Day', '1 دن', 'profile_frame', true, false, 0
    ]);

    await client.query(insertItemSql, [
      ITEM_DECO_1, 'name_decorations', 'Sparkle Name Tag', 'چمکیلا نام ٹیگ', 'Sparkling name flair',
      'https://example.com/spark.png', 'https://example.com/spark_prev.png', 300,
      'permanent', null, 'permanent', 'Permanent', 'مستقل', 'name_decoration', true, false, 0
    ]);

    await client.query(insertItemSql, [
      ITEM_GIFT_1, 'exclusive_items', 'Romantic Rose Gift', 'رومانٹک گلاب', 'Consumable gift item',
      'https://example.com/rose.png', 'https://example.com/rose_prev.png', 100,
      'permanent', null, 'permanent', 'Consumable', 'استعمال ہونے والا', 'none', false, false, 0
    ]);

    await client.query(insertItemSql, [
      ITEM_VIP_ENTRANCE, 'entrance_effects', 'Imperial Dragon Entrance', 'شاہی ڈریگن انٹری', 'VIP exclusive dragon entrance',
      'https://example.com/dragon.png', 'https://example.com/dragon_prev.png', 2000,
      'membership_based', null, 'vip', 'VIP Active', 'وی آئی پی فعال', 'entrance_effect', true, true, 1
    ]);

    // Create authentic database session tokens for testing
    const sA = await createSession(USER_A_ID);
    tokenA = sA.sessionToken;
    const sB = await createSession(USER_B_ID);
    tokenB = sB.sessionToken;

    console.log(`✓ Setup complete: Users ready, Sessions created. Token A: ${tokenA.substring(0, 10)}...`);
  } finally {
    client.release();
  }
}

async function runTests() {
  await setup();

  let userAInv1 = '';
  let userAInv2 = '';
  let userAInvDeco = '';
  let userAInvGift = '';
  let userAInvVip = '';

  console.log('\n======================================================');
  console.log('TEST 1: EMPTY BAG & ZERO FIXTURE FALLBACK');
  console.log('======================================================');
  {
    const req = new NextRequest('http://localhost:3000/api/bag', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${tokenA}`,
      },
    });

    const res = await bagRoute.GET(req);
    const body = await res.json();

    assert(res.status === 200, 'GET /api/bag returns HTTP 200 for authenticated user');
    assert(body.success === true, 'Response contains success: true');
    assert(Array.isArray(body.items), 'Response items is an array');
    assert(body.items.length === 0, 'Empty bag returns empty items array []');
    assert(body.count === 0, 'Empty bag returns count: 0');
  }

  console.log('\n======================================================');
  console.log('TEST 2: GRANT INVENTORY & VERIFY PURCHASED ITEM IN BAG');
  console.log('======================================================');
  {
    // Grant Item 1 (Frame 1) to User A
    const client = await pool.connect();
    try {
      const r = await client.query(`
        INSERT INTO popolive.user_store_inventory (
          inventory_id, user_id, item_id, category_id, equip_slot, quantity, status, is_equipped, granted_by, purchased_at, activated_at
        ) VALUES (
          gen_random_uuid(), $1, $2, 'profile_frames', 'profile_frame', 1, 'active', false, 'purchase', NOW(), NOW()
        ) RETURNING inventory_id`,
        [USER_A_ID, ITEM_FRAME_1]
      );
      userAInv1 = r.rows[0].inventory_id;
    } finally {
      client.release();
    }

    assert(Boolean(userAInv1), `User A granted Frame 1 with inventoryId: ${userAInv1}`);

    const req = new NextRequest('http://localhost:3000/api/bag', {
      method: 'GET',
      headers: { Authorization: `Bearer ${tokenA}` },
    });

    const res = await bagRoute.GET(req);
    const body = await res.json();

    assert(res.status === 200, 'GET /api/bag returns HTTP 200 with items');
    assert(body.count === 1, 'Bag count is 1 after purchase');
    assert(body.items.length === 1, 'Bag items length is 1');

    const item = body.items[0];
    assert(item.inventoryId === userAInv1, 'Item inventoryId matches granted ID');
    assert(item.itemId === ITEM_FRAME_1, 'Item itemId matches product ID');
    assert(item.equipSlot === 'profile_frame', 'Item equipSlot is "profile_frame"');
    assert(item.isEquipped === false, 'Newly purchased item isEquipped is initially false');
    assert(item.quantity === 1, 'Item quantity is 1');
    assert(Boolean(item.name || item.itemName), 'Item name is populated');
    assert(Boolean(item.thumbnailUrl), 'Item thumbnailUrl is populated');
  }

  console.log('\n======================================================');
  console.log('TEST 3: CORRECT OWNERSHIP ISOLATION (USER B CANNOT SEE USER A BAG)');
  console.log('======================================================');
  {
    const req = new NextRequest('http://localhost:3000/api/bag', {
      method: 'GET',
      headers: { Authorization: `Bearer ${tokenB}` },
    });

    const res = await bagRoute.GET(req);
    const body = await res.json();

    assert(res.status === 200, 'User B GET /api/bag returns HTTP 200');
    assert(body.count === 0, 'User B bag count is 0 (cannot see User A items)');
    assert(body.items.length === 0, 'User B bag items is []');
  }

  console.log('\n======================================================');
  console.log('TEST 4: UNAUTHORIZED ACCESS REJECTION (HTTP 401)');
  console.log('======================================================');
  {
    const unauthBagReq = new NextRequest('http://localhost:3000/api/bag', { method: 'GET' });
    const unauthBagRes = await bagRoute.GET(unauthBagReq);
    assert(unauthBagRes.status === 401, 'Unauthenticated GET /api/bag rejected with 401');

    const unauthEquipReq = new NextRequest(`http://localhost:3000/api/bag/items/${userAInv1}/equip`, { method: 'POST' });
    const unauthEquipRes = await bagEquipRoute.POST(unauthEquipReq, { params: { inventoryId: userAInv1 } });
    assert(unauthEquipRes.status === 401, 'Unauthenticated POST /api/bag/items/:id/equip rejected with 401');

    const unauthUnequipReq = new NextRequest(`http://localhost:3000/api/bag/items/${userAInv1}/equip`, { method: 'DELETE' });
    const unauthUnequipRes = await bagEquipRoute.DELETE(unauthUnequipReq, { params: { inventoryId: userAInv1 } });
    assert(unauthUnequipRes.status === 401, 'Unauthenticated DELETE /api/bag/items/:id/equip rejected with 401');

    const unauthStoreInvReq = new NextRequest('http://localhost:3000/api/store/inventory', { method: 'GET' });
    const unauthStoreInvRes = await storeInventoryRoute.GET(unauthStoreInvReq);
    assert(unauthStoreInvRes.status === 401, 'Unauthenticated GET /api/store/inventory rejected with 401');

    const unauthStoreEquipReq = new NextRequest('http://localhost:3000/api/store/equip', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ inventoryId: userAInv1 }),
    });
    const unauthStoreEquipRes = await storeEquipRoute.POST(unauthStoreEquipReq);
    assert(unauthStoreEquipRes.status === 401, 'Unauthenticated POST /api/store/equip rejected with 401');
  }

  console.log('\n======================================================');
  console.log('TEST 5: EQUIP ITEM (POSTGRESQL PERSISTENCE & LOADOUT UPDATE)');
  console.log('======================================================');
  {
    const req = new NextRequest(`http://localhost:3000/api/bag/items/${userAInv1}/equip`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}` },
    });

    const res = await bagEquipRoute.POST(req, { params: { inventoryId: userAInv1 } });
    const body = await res.json();

    assert(res.status === 200, 'POST /api/bag/items/:id/equip returns HTTP 200');
    assert(body.success === true, 'Response contains success: true');
    assert(body.inventoryId === userAInv1, 'Equipped inventoryId matches target item');
    assert(body.equipSlot === 'profile_frame', 'Equipped slot is "profile_frame"');

    // Direct PostgreSQL checks
    const client = await pool.connect();
    try {
      const invCheck = await client.query(
        `SELECT is_equipped FROM popolive.user_store_inventory WHERE inventory_id = $1`,
        [userAInv1]
      );
      assert(invCheck.rows[0].is_equipped === true, 'PostgreSQL: user_store_inventory.is_equipped is true');

      const equipCheck = await client.query(
        `SELECT * FROM popolive.user_store_equipment WHERE user_id = $1 AND equip_slot = 'profile_frame'`,
        [USER_A_ID]
      );
      assert(equipCheck.rows.length === 1, 'PostgreSQL: user_store_equipment has exactly 1 row for profile_frame');
      assert(equipCheck.rows[0].inventory_id === userAInv1, 'PostgreSQL: user_store_equipment points to userAInv1');
      assert(equipCheck.rows[0].item_id === ITEM_FRAME_1, 'PostgreSQL: user_store_equipment has correct item_id');
    } finally {
      client.release();
    }
  }

  console.log('\n======================================================');
  console.log('TEST 6: IDEMPOTENT EQUIP (SAFE RE-EQUIP WITHOUT DUPLICATION)');
  console.log('======================================================');
  {
    const req = new NextRequest(`http://localhost:3000/api/bag/items/${userAInv1}/equip`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}` },
    });

    const res = await bagEquipRoute.POST(req, { params: { inventoryId: userAInv1 } });
    const body = await res.json();

    assert(res.status === 200, 'Re-equipping already equipped item returns HTTP 200');
    assert(body.success === true, 'Re-equipping returns success: true');

    const client = await pool.connect();
    try {
      const countCheck = await client.query(
        `SELECT COUNT(*)::int as cnt FROM popolive.user_store_equipment WHERE user_id = $1 AND equip_slot = 'profile_frame'`,
        [USER_A_ID]
      );
      assert(countCheck.rows[0].cnt === 1, 'PostgreSQL: Still exactly 1 row in user_store_equipment (no duplicates)');
    } finally {
      client.release();
    }
  }

  console.log('\n======================================================');
  console.log('TEST 7: SLOT EXCLUSIVITY (AUTOMATIC REPLACEMENT IN SAME SLOT)');
  console.log('======================================================');
  {
    // Grant Item 2 (Frame 2) to User A (same slot: profile_frame)
    const client = await pool.connect();
    try {
      const r = await client.query(`
        INSERT INTO popolive.user_store_inventory (
          inventory_id, user_id, item_id, category_id, equip_slot, quantity, status, is_equipped, granted_by, purchased_at, activated_at
        ) VALUES (
          gen_random_uuid(), $1, $2, 'profile_frames', 'profile_frame', 1, 'active', false, 'purchase', NOW(), NOW()
        ) RETURNING inventory_id`,
        [USER_A_ID, ITEM_FRAME_2]
      );
      userAInv2 = r.rows[0].inventory_id;
    } finally {
      client.release();
    }

    assert(Boolean(userAInv2), `User A granted Frame 2 with inventoryId: ${userAInv2}`);

    // Equip Frame 2
    const req = new NextRequest(`http://localhost:3000/api/bag/items/${userAInv2}/equip`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}` },
    });

    const res = await bagEquipRoute.POST(req, { params: { inventoryId: userAInv2 } });
    const body = await res.json();

    assert(res.status === 200, 'Equipping Frame 2 returns HTTP 200');
    assert(body.inventoryId === userAInv2, 'Equipped item is Frame 2');

    // Direct PostgreSQL checks for Slot Exclusivity
    const checkClient = await pool.connect();
    try {
      const inv1 = await checkClient.query(`SELECT is_equipped FROM popolive.user_store_inventory WHERE inventory_id = $1`, [userAInv1]);
      const inv2 = await checkClient.query(`SELECT is_equipped FROM popolive.user_store_inventory WHERE inventory_id = $1`, [userAInv2]);

      assert(inv1.rows[0].is_equipped === false, 'Slot exclusivity: Frame 1 was automatically marked is_equipped = false');
      assert(inv2.rows[0].is_equipped === true, 'Slot exclusivity: Frame 2 is marked is_equipped = true');

      const eqCheck = await checkClient.query(
        `SELECT * FROM popolive.user_store_equipment WHERE user_id = $1 AND equip_slot = 'profile_frame'`,
        [USER_A_ID]
      );
      assert(eqCheck.rows.length === 1, 'Only 1 row in user_store_equipment for profile_frame');
      assert(eqCheck.rows[0].inventory_id === userAInv2, 'Active equipment now points to Frame 2');
    } finally {
      checkClient.release();
    }
  }

  console.log('\n======================================================');
  console.log('TEST 8: MULTI-SLOT COEXISTENCE (DIFFERENT SLOTS COEXIST CLEANLY)');
  console.log('======================================================');
  {
    // Grant Decoration item (slot: name_decoration) to User A
    const client = await pool.connect();
    try {
      const r = await client.query(`
        INSERT INTO popolive.user_store_inventory (
          inventory_id, user_id, item_id, category_id, equip_slot, quantity, status, is_equipped, granted_by, purchased_at, activated_at
        ) VALUES (
          gen_random_uuid(), $1, $2, 'name_decorations', 'name_decoration', 1, 'active', false, 'purchase', NOW(), NOW()
        ) RETURNING inventory_id`,
        [USER_A_ID, ITEM_DECO_1]
      );
      userAInvDeco = r.rows[0].inventory_id;
    } finally {
      client.release();
    }

    // Equip Decoration item
    const req = new NextRequest(`http://localhost:3000/api/bag/items/${userAInvDeco}/equip`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}` },
    });

    const res = await bagEquipRoute.POST(req, { params: { inventoryId: userAInvDeco } });
    const body = await res.json();

    assert(res.status === 200, 'Equipping Decoration returns HTTP 200');
    assert(body.equipSlot === 'name_decoration', 'Equipped slot is name_decoration');

    // Verify both Frame 2 and Decoration are equipped simultaneously
    const checkClient = await pool.connect();
    try {
      const equipRows = await checkClient.query(
        `SELECT equip_slot, inventory_id, item_id FROM popolive.user_store_equipment WHERE user_id = $1 ORDER BY equip_slot`,
        [USER_A_ID]
      );
      assert(equipRows.rows.length === 2, 'User has 2 items equipped across 2 distinct slots');
      const slots = equipRows.rows.map((r) => r.equip_slot);
      assert(slots.includes('name_decoration') && slots.includes('profile_frame'), 'Equipped slots: name_decoration and profile_frame');
    } finally {
      checkClient.release();
    }
  }

  console.log('\n======================================================');
  console.log('TEST 9: UNEQUIP ITEM (PRESERVES HISTORICAL INVENTORY ROW)');
  console.log('======================================================');
  {
    // Unequip Frame 2 via DELETE /api/bag/items/:id/equip
    const delReq = new NextRequest(`http://localhost:3000/api/bag/items/${userAInv2}/equip`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${tokenA}` },
    });

    const delRes = await bagEquipRoute.DELETE(delReq, { params: { inventoryId: userAInv2 } });
    const delBody = await delRes.json();

    assert(delRes.status === 200, 'DELETE /api/bag/items/:id/equip returns HTTP 200');
    assert(delBody.success === true, 'Unequip response has success: true');
    assert(delBody.inventoryId === userAInv2, 'Unequipped inventoryId matches Frame 2');

    // Direct PostgreSQL checks: is_equipped = false, removed from equipment, INVENTORY ROW PRESERVED
    const client = await pool.connect();
    try {
      const invCheck = await client.query(
        `SELECT is_equipped, status FROM popolive.user_store_inventory WHERE inventory_id = $1`,
        [userAInv2]
      );
      assert(invCheck.rows.length === 1, 'Inventory row was PRESERVED in user_store_inventory (not deleted)');
      assert(invCheck.rows[0].is_equipped === false, 'user_store_inventory.is_equipped is false');

      const eqCheck = await client.query(
        `SELECT * FROM popolive.user_store_equipment WHERE user_id = $1 AND equip_slot = 'profile_frame'`,
        [USER_A_ID]
      );
      assert(eqCheck.rows.length === 0, 'Equipment row for profile_frame was cleanly removed');

      // Decoration should still be equipped
      const decoCheck = await client.query(
        `SELECT * FROM popolive.user_store_equipment WHERE user_id = $1 AND equip_slot = 'name_decoration'`,
        [USER_A_ID]
      );
      assert(decoCheck.rows.length === 1, 'Decoration in other slot remains equipped untouched');
    } finally {
      client.release();
    }
  }

  console.log('\n======================================================');
  console.log('TEST 10: NON-EQUIPPABLE ITEM REJECTION (HTTP 400)');
  console.log('======================================================');
  {
    // Grant non-equippable gift (slot 'none') to User A
    const client = await pool.connect();
    try {
      const r = await client.query(`
        INSERT INTO popolive.user_store_inventory (
          inventory_id, user_id, item_id, category_id, equip_slot, quantity, status, is_equipped, granted_by, purchased_at
        ) VALUES (
          gen_random_uuid(), $1, $2, 'exclusive_items', 'none', 5, 'active', false, 'purchase', NOW()
        ) RETURNING inventory_id`,
        [USER_A_ID, ITEM_GIFT_1]
      );
      userAInvGift = r.rows[0].inventory_id;
    } finally {
      client.release();
    }

    const req = new NextRequest(`http://localhost:3000/api/bag/items/${userAInvGift}/equip`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}` },
    });

    const res = await bagEquipRoute.POST(req, { params: { inventoryId: userAInvGift } });
    const body = await res.json();

    assert(res.status === 400, 'Equipping non-equippable item (slot none) rejected with HTTP 400');
    assert(body.code === 'NOT_EQUIPPABLE' || body.error.includes('cannot be equipped'), 'Typed error NOT_EQUIPPABLE returned');
  }

  console.log('\n======================================================');
  console.log('TEST 11: EXPIRED ITEM REJECTION (HTTP 400)');
  console.log('======================================================');
  {
    // Grant an expired frame to User A
    let expiredInvId = '';
    const client = await pool.connect();
    try {
      const r = await client.query(`
        INSERT INTO popolive.user_store_inventory (
          inventory_id, user_id, item_id, category_id, equip_slot, quantity, status, is_equipped, granted_by, purchased_at, expires_at
        ) VALUES (
          gen_random_uuid(), $1, $2, 'profile_frames', 'profile_frame', 1, 'expired', false, 'purchase', NOW() - INTERVAL '10 days', NOW() - INTERVAL '2 days'
        ) RETURNING inventory_id`,
        [USER_A_ID, ITEM_FRAME_EXPIRED]
      );
      expiredInvId = r.rows[0].inventory_id;
    } finally {
      client.release();
    }

    const req = new NextRequest(`http://localhost:3000/api/bag/items/${expiredInvId}/equip`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}` },
    });

    const res = await bagEquipRoute.POST(req, { params: { inventoryId: expiredInvId } });
    const body = await res.json();

    assert(res.status === 400, 'Equipping expired item rejected with HTTP 400');
    assert(body.code === 'ITEM_EXPIRED' || body.error.includes('expired'), 'Typed error ITEM_EXPIRED returned');
  }

  console.log('\n======================================================');
  console.log('TEST 12: UNOWNED ITEM REJECTION (HTTP 403 / 404)');
  console.log('======================================================');
  {
    // User B tries to equip User A's Frame 1
    const req = new NextRequest(`http://localhost:3000/api/bag/items/${userAInv1}/equip`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenB}` },
    });

    const res = await bagEquipRoute.POST(req, { params: { inventoryId: userAInv1 } });
    const body = await res.json();

    assert(res.status === 403 || res.status === 404, 'Equipping item owned by another user rejected with HTTP 403/404');
    assert(body.code === 'FORBIDDEN_ITEM_OWNERSHIP' || body.code === 'STORE_OWNERSHIP_FORBIDDEN' || res.status === 403, 'Forbidden ownership error returned');
  }

  console.log('\n======================================================');
  console.log('TEST 13: NON-EXISTENT ITEM REJECTION (HTTP 404)');
  console.log('======================================================');
  {
    const nonExistentInv = '00000000-0000-0000-0000-999999999999';
    const req = new NextRequest(`http://localhost:3000/api/bag/items/${nonExistentInv}/equip`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}` },
    });

    const res = await bagEquipRoute.POST(req, { params: { inventoryId: nonExistentInv } });
    const body = await res.json();

    assert(res.status === 404, 'Equipping non-existent item rejected with HTTP 404');
    assert(body.code === 'INVENTORY_ITEM_NOT_FOUND', 'Typed error INVENTORY_ITEM_NOT_FOUND returned');
  }

  console.log('\n======================================================');
  console.log('TEST 14: VIP REQUIRED ITEM GATING (HTTP 403)');
  console.log('======================================================');
  {
    // Grant VIP-only entrance effect to User A (User A does not have active VIP membership)
    const client = await pool.connect();
    try {
      const r = await client.query(`
        INSERT INTO popolive.user_store_inventory (
          inventory_id, user_id, item_id, category_id, equip_slot, quantity, status, is_equipped, granted_by, purchased_at
        ) VALUES (
          gen_random_uuid(), $1, $2, 'entrance_effects', 'entrance_effect', 1, 'active', false, 'purchase', NOW()
        ) RETURNING inventory_id`,
        [USER_A_ID, ITEM_VIP_ENTRANCE]
      );
      userAInvVip = r.rows[0].inventory_id;
    } finally {
      client.release();
    }

    const req = new NextRequest(`http://localhost:3000/api/bag/items/${userAInvVip}/equip`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}` },
    });

    const res = await bagEquipRoute.POST(req, { params: { inventoryId: userAInvVip } });
    const body = await res.json();

    assert(res.status === 403, 'Equipping VIP-only item without active VIP rejected with HTTP 403');
    assert(body.code === 'VIP_REQUIRED' || body.code === 'STORE_VIP_EXPIRED' || body.error.includes('VIP'), 'Typed VIP error returned');
  }

  console.log('\n======================================================');
  console.log('TEST 15: WEB API ENDPOINTS (/api/store/inventory, equip, unequip)');
  console.log('======================================================');
  {
    // 1. GET /api/store/inventory
    const invReq = new NextRequest('http://localhost:3000/api/store/inventory', {
      method: 'GET',
      headers: { Authorization: `Bearer ${tokenA}` },
    });

    const invRes = await storeInventoryRoute.GET(invReq);
    const invBody = await invRes.json();

    assert(invRes.status === 200, 'Web GET /api/store/inventory returns HTTP 200');
    assert(invBody.success === true, 'Web inventory response has success: true');
    assert(Array.isArray(invBody.items), 'Web inventory items is an array');
    assert(Boolean(invBody.equipped), 'Web inventory returns equipped loadout object');

    // 2. POST /api/store/equip (Equip Frame 1 via Web route)
    const equipReq = new NextRequest('http://localhost:3000/api/store/equip', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${tokenA}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ inventoryId: userAInv1 }),
    });

    const equipRes = await storeEquipRoute.POST(equipReq);
    const equipBody = await equipRes.json();

    assert(equipRes.status === 200, 'Web POST /api/store/equip returns HTTP 200');
    assert(equipBody.success === true, 'Web equip response has success: true');
    assert(equipBody.inventory.inventoryId === userAInv1, 'Web equip response confirmed Frame 1');
    assert(equipBody.inventory.isEquipped === true, 'Web equip response confirmed isEquipped = true');

    // 3. POST /api/store/unequip (Unequip Frame 1 via Web route)
    const unequipReq = new NextRequest('http://localhost:3000/api/store/unequip', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${tokenA}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ inventoryId: userAInv1 }),
    });

    const unequipRes = await storeUnequipRoute.POST(unequipReq);
    const unequipBody = await unequipRes.json();

    assert(unequipRes.status === 200, 'Web POST /api/store/unequip returns HTTP 200');
    assert(unequipBody.success === true, 'Web unequip response has success: true');
    assert(unequipBody.unequippedInventoryIds.includes(userAInv1), 'Web unequip confirmed unequipped inventoryId');
  }

  console.log('\n======================================================');
  console.log('TEST 16: CROSS-CLIENT CONSISTENCY (MOBILE & WEB SYNC)');
  console.log('======================================================');
  {
    // 1. Equip Frame 2 via Mobile Bag API
    const mobReq = new NextRequest(`http://localhost:3000/api/bag/items/${userAInv2}/equip`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    const mobRes = await bagEquipRoute.POST(mobReq, { params: { inventoryId: userAInv2 } });
    assert(mobRes.status === 200, 'Mobile API equipped Frame 2');

    // 2. Fetch via Web API and verify Frame 2 is active in profileFrame slot
    const webInvReq = new NextRequest('http://localhost:3000/api/store/inventory', {
      method: 'GET',
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    const webInvRes = await storeInventoryRoute.GET(webInvReq);
    const webInvBody = await webInvRes.json();

    assert(webInvBody.equipped.profileFrame !== null, 'Web API sees profileFrame equipped');
    assert(webInvBody.equipped.profileFrame.inventoryId === userAInv2, 'Web API sees exact same Frame 2 equipped by mobile');

    // 3. Unequip via Web API
    const webUnequipReq = new NextRequest('http://localhost:3000/api/store/unequip', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${tokenA}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ slot: 'profile_frame' }),
    });
    const webUnequipRes = await storeUnequipRoute.POST(webUnequipReq);
    assert(webUnequipRes.status === 200, 'Web API unequipped profile_frame');

    // 4. Fetch via Mobile Bag API and verify isEquipped is false
    const mobBagReq = new NextRequest('http://localhost:3000/api/bag', {
      method: 'GET',
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    const mobBagRes = await bagRoute.GET(mobBagReq);
    const mobBagBody = await mobBagRes.json();

    const targetItem = mobBagBody.items.find((it) => it.inventoryId === userAInv2);
    assert(targetItem && targetItem.isEquipped === false, 'Mobile Bag API confirms Frame 2 is no longer equipped');
  }

  console.log('\n======================================================');
  console.log('TEST 17: UNEQUIP ALTERNATE ROUTE (POST /api/bag/items/:id/unequip)');
  console.log('======================================================');
  {
    // Re-equip Decoration
    await bagEquipRoute.POST(
      new NextRequest(`http://localhost:3000/api/bag/items/${userAInvDeco}/equip`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${tokenA}` },
      }),
      { params: { inventoryId: userAInvDeco } }
    );

    // Unequip via POST /api/bag/items/:id/unequip
    const req = new NextRequest(`http://localhost:3000/api/bag/items/${userAInvDeco}/unequip`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}` },
    });

    const res = await bagUnequipRoute.POST(req, { params: { inventoryId: userAInvDeco } });
    const body = await res.json();

    assert(res.status === 200, 'POST /api/bag/items/:id/unequip returns HTTP 200');
    assert(body.success === true, 'Response contains success: true');
    assert(body.inventoryId === userAInvDeco, 'Unequipped inventoryId confirmed');
  }

  console.log('\n======================================================');
  console.log(`TEST SUMMARY: ${passedChecks}/${totalChecks} PASSED (${failedChecks} FAILED)`);
  console.log('======================================================');

  await pool.end();

  if (failedChecks > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runTests().catch(async (err) => {
  console.error('Test Suite Fatal Error:', err);
  try { await pool.end(); } catch (_) {}
  process.exit(1);
});
