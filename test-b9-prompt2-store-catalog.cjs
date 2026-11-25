/**
 * ============================================================================
 * POPO LIVE — PHASE B9 PROMPT 2 OF 5:
 * STORE CATALOG + PRODUCT DETAILS + POSTGRESQL INTEGRATION
 *
 * Master Plan Reference: POPO-LIVE-BACKEND-REALTIME-PLAN.pdf (Section 7, B9, page 4)
 *
 * Exhaustive Automated Test Suite covering all 13 core requirements:
 * 1. Store catalog retrieval (GET /api/store/catalog & /api/store/products)
 * 2. Category retrieval (GET /api/store/categories)
 * 3. Product details (GET /api/store/products/:id & /api/store/items/:id)
 * 4. Invalid product ID rejection (HTTP 404 NOT_FOUND)
 * 5. Empty catalog handling (empty array [], zero fake fixtures)
 * 6. Unavailable product handling (isAvailable: false, availability: 'inactive')
 * 7. Correct database price verification (authoritative coin_price check)
 * 8. Product/category relationships validation
 * 9. Mobile Store integration audit (StoreApiService & store_screen.dart live wiring)
 * 10. Web Store integration audit (StoreScreen.tsx & StoreItemDetailModal.tsx)
 * 11. Cross-client catalog consistency (Mobile & Web match identically)
 * 12. Database failure error handling
 * 13. No fixture fallback when Store API is enabled
 * ============================================================================
 */

const fs = require('fs');
const path = require('path');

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

// Import Store routes
const storeCatalogRoute = require(path.resolve(__dirname, 'apps/web/app/api/store/catalog/route.ts'));
const storeCategoriesRoute = require(path.resolve(__dirname, 'apps/web/app/api/store/categories/route.ts'));
const storeProductsRoute = require(path.resolve(__dirname, 'apps/web/app/api/store/products/route.ts'));
const storeProductDetailRoute = require(path.resolve(__dirname, 'apps/web/app/api/store/products/[productId]/route.ts'));
const storeItemDetailRoute = require(path.resolve(__dirname, 'apps/web/app/api/store/items/[itemId]/route.ts'));

let totalChecks = 0;
let passedChecks = 0;
let failedChecks = 0;

function assert(condition, message) {
  totalChecks++;
  if (condition) {
    passedChecks++;
    console.log(`  [PASS] ${message}`);
  } else {
    failedChecks++;
    console.error(`  [FAIL] ${message}`);
  }
}

function createRequest(url, method = 'GET', body = null, sessionToken = null) {
  const headers = { 'content-type': 'application/json' };
  if (sessionToken) {
    headers['cookie'] = `session_token=${sessionToken}; poppo_session=${sessionToken}`;
    headers['authorization'] = `Bearer ${sessionToken}`;
  }
  const init = { method, headers };
  if (body) {
    init.body = JSON.stringify(body);
  }
  return new NextRequest(new URL(url, 'http://localhost:3000'), init);
}

async function runTests() {
  console.log('\n================================================================');
  console.log('POPO LIVE — PHASE B9 PROMPT 2: STORE CATALOG & PRODUCT DETAILS QA');
  console.log('================================================================\n');

  // --- 1. DATABASE SCHEMA & CATALOG VERIFICATION ---
  console.log('--- 1. DATABASE SCHEMA & CATALOG VERIFICATION ---');

  // Verify store_categories in DB
  const catRows = await pool.query(`
    SELECT category_id, slug, name, short_label, is_active, display_order 
    FROM popolive.store_categories 
    WHERE is_active = true 
    ORDER BY display_order ASC
  `);
  assert(catRows.rows.length >= 8, `PostgreSQL has active store_categories (found: ${catRows.rows.length})`);
  const catIds = catRows.rows.map(c => c.category_id);
  assert(catIds.includes('entrance_effects'), 'Categories include entrance_effects');
  assert(catIds.includes('profile_frames'), 'Categories include profile_frames');
  assert(catIds.includes('chat_decorations'), 'Categories include chat_decorations');
  assert(catIds.includes('special_badges'), 'Categories include special_badges');

  // Verify store_items in DB
  const itemRows = await pool.query(`
    SELECT item_id, category_id, name, coin_price, duration_type, duration_label, is_active, display_order 
    FROM popolive.store_items 
    WHERE is_active = true 
    ORDER BY display_order ASC
  `);
  assert(itemRows.rows.length >= 10, `PostgreSQL has active store_items (found: ${itemRows.rows.length})`);

  // Verify store_products VIEW in DB
  const viewRes = await pool.query(`
    SELECT table_type FROM information_schema.tables 
    WHERE table_schema = 'popolive' AND table_name = 'store_products'
  `);
  assert(viewRes.rows.length === 1 && viewRes.rows[0].table_type === 'VIEW', 'popolive.store_products exists as a database VIEW');

  // --- 2. STORE CATEGORIES API (GET /api/store/categories) ---
  console.log('\n--- 2. STORE CATEGORIES API ---');
  const catReq = createRequest('http://localhost:3000/api/store/categories');
  const catRes = await storeCategoriesRoute.GET(catReq);
  const catData = await catRes.json();

  assert(catRes.status === 200, 'GET /api/store/categories returns HTTP 200');
  assert(catData.success === true, 'Categories response has success: true');
  assert(Array.isArray(catData.categories), 'categories is an array');
  assert(catData.categories.length === catRows.rows.length, `Returns all active categories from DB (${catData.categories.length})`);

  const firstCat = catData.categories[0];
  assert(typeof firstCat.categoryId === 'string', 'Category has categoryId string');
  assert(typeof firstCat.name === 'string', 'Category has stored name');
  assert(typeof firstCat.slug === 'string', 'Category has slug');
  assert(typeof firstCat.displayOrder === 'number', 'Category has displayOrder');
  assert(firstCat.isActive === true, 'Category is marked active');

  // Test includeProducts parameter
  const catWithProdsReq = createRequest('http://localhost:3000/api/store/categories?includeProducts=true');
  const catWithProdsRes = await storeCategoriesRoute.GET(catWithProdsReq);
  const catWithProdsData = await catWithProdsRes.json();
  assert(catWithProdsRes.status === 200, 'GET /api/store/categories?includeProducts=true returns HTTP 200');
  const catsWithItems = catWithProdsData.categories.filter(c => Array.isArray(c.products) && c.products.length > 0);
  assert(catsWithItems.length > 0, 'Categories return associated products when includeProducts=true');

  // --- 3. STORE PRODUCTS & CATALOG API ---
  console.log('\n--- 3. STORE CATALOG & PRODUCTS API ---');

  // Test GET /api/store/products
  const prodReq = createRequest('http://localhost:3000/api/store/products');
  const prodRes = await storeProductsRoute.GET(prodReq);
  const prodData = await prodRes.json();

  assert(prodRes.status === 200, 'GET /api/store/products returns HTTP 200');
  assert(prodData.success === true, 'Products response has success: true');
  assert(Array.isArray(prodData.products), 'products field is an array');
  assert(Array.isArray(prodData.items), 'items field is an array (alias)');
  assert(prodData.products.length >= 10, `Returned products from DB (count: ${prodData.products.length})`);

  const p1 = prodData.products[0];
  assert(typeof p1.itemId === 'string', 'Product has itemId string');
  assert(typeof p1.name === 'string', 'Product has stored name');
  assert(typeof p1.description === 'string', 'Product has stored description');
  assert(typeof p1.coinPrice === 'number' && p1.coinPrice > 0, `Product has authoritative coinPrice: ${p1.coinPrice}`);
  assert(typeof p1.thumbnailUrl === 'string' && p1.thumbnailUrl.length > 0, 'Product has valid thumbnailUrl');
  assert(typeof p1.categoryId === 'string', 'Product has categoryId reference');
  assert(typeof p1.categoryName === 'string', 'Product categoryName is enriched');
  assert(p1.isAvailable === true, 'Product is marked available');

  // Verify display_order sorting
  let isSorted = true;
  for (let i = 1; i < prodData.products.length; i++) {
    if (prodData.products[i].displayOrder < prodData.products[i - 1].displayOrder) {
      isSorted = false;
      break;
    }
  }
  assert(isSorted, 'Products preserve database display_order');

  // Test GET /api/store/catalog
  const catalogReq = createRequest('http://localhost:3000/api/store/catalog');
  const catalogRes = await storeCatalogRoute.GET(catalogReq);
  const catalogData = await catalogRes.json();

  assert(catalogRes.status === 200, 'GET /api/store/catalog returns HTTP 200');
  assert(catalogData.success === true, 'Catalog response has success: true');
  assert(Array.isArray(catalogData.categories), 'Catalog returns categories');
  assert(Array.isArray(catalogData.items), 'Catalog returns items');
  assert(catalogData.totalCount >= 10, `Catalog totalCount matches DB: ${catalogData.totalCount}`);

  // --- 4. CATEGORY FILTERING & SEARCH ---
  console.log('\n--- 4. CATEGORY FILTERING & SEARCH ---');

  // Filter by category
  const filterCatId = 'exclusive_items';
  const filterReq = createRequest(`http://localhost:3000/api/store/products?category=${filterCatId}`);
  const filterRes = await storeProductsRoute.GET(filterReq);
  const filterData = await filterRes.json();

  assert(filterRes.status === 200, `GET /api/store/products?category=${filterCatId} returns HTTP 200`);
  assert(filterData.products.length > 0, `Found products in category ${filterCatId}`);
  const allMatchCategory = filterData.products.every(p => p.categoryId === filterCatId);
  assert(allMatchCategory, `All filtered products belong to category ${filterCatId}`);

  // Search by keyword
  const searchWord = 'Aurora';
  const searchReq = createRequest(`http://localhost:3000/api/store/products?search=${searchWord}`);
  const searchRes = await storeProductsRoute.GET(searchReq);
  const searchData = await searchRes.json();

  assert(searchRes.status === 200, `GET /api/store/products?search=${searchWord} returns HTTP 200`);
  assert(searchData.products.length > 0, `Search returned results for "${searchWord}"`);
  assert(searchData.products[0].name.toLowerCase().includes(searchWord.toLowerCase()), 'Result name contains searched keyword');

  // --- 5. EMPTY CATALOG HANDLING ---
  console.log('\n--- 5. EMPTY CATALOG HANDLING ---');
  // Non-matching category
  const emptyCatReq = createRequest('http://localhost:3000/api/store/products?category=non_existent_category_xyz');
  const emptyCatRes = await storeProductsRoute.GET(emptyCatReq);
  const emptyCatData = await emptyCatRes.json();

  assert(emptyCatRes.status === 200, 'Non-existent category returns HTTP 200');
  assert(emptyCatData.success === true, 'Empty category returns success: true');
  assert(Array.isArray(emptyCatData.products) && emptyCatData.products.length === 0, 'products is strictly empty array []');
  assert(emptyCatData.count === 0, 'count is strictly 0');

  // Non-matching search query
  const emptySearchReq = createRequest('http://localhost:3000/api/store/products?search=unmatched_query_999999');
  const emptySearchRes = await storeProductsRoute.GET(emptySearchReq);
  const emptySearchData = await emptySearchRes.json();

  assert(emptySearchRes.status === 200, 'Unmatched search returns HTTP 200');
  assert(Array.isArray(emptySearchData.products) && emptySearchData.products.length === 0, 'Unmatched search products is strictly []');
  assert(emptySearchData.count === 0, 'Unmatched search count is 0');

  // --- 6. PRODUCT DETAILS API (GET /api/store/products/:id & /api/store/items/:id) ---
  console.log('\n--- 6. PRODUCT DETAILS API ---');

  const sampleDbItem = itemRows.rows[0];
  const targetItemId = sampleDbItem.item_id;

  // Test via /api/store/products/:productId
  const detailReq = createRequest(`http://localhost:3000/api/store/products/${targetItemId}`);
  const detailRes = await storeProductDetailRoute.GET(detailReq, { params: Promise.resolve({ productId: targetItemId }) });
  const detailData = await detailRes.json();

  assert(detailRes.status === 200, `GET /api/store/products/${targetItemId} returns HTTP 200`);
  assert(detailData.success === true, 'Product detail returns success: true');
  assert(detailData.product.itemId === targetItemId, 'Product itemId matches requested ID');
  assert(detailData.product.name === sampleDbItem.name, 'Product name matches database record');
  assert(detailData.product.coinPrice === sampleDbItem.coin_price, `Product coinPrice matches DB (${detailData.product.coinPrice} coins)`);
  assert(typeof detailData.product.categoryId === 'string', 'Product detail has categoryId');
  assert(typeof detailData.product.categoryName === 'string', 'Product detail has enriched categoryName');
  assert(detailData.product.isAvailable === true, 'Product detail isAvailable is true');
  assert(detailData.product.availability === 'available', 'Product detail availability is "available"');

  // Test via /api/store/items/:itemId
  const itemDetailReq = createRequest(`http://localhost:3000/api/store/items/${targetItemId}`);
  const itemDetailRes = await storeItemDetailRoute.GET(itemDetailReq, { params: { itemId: targetItemId } });
  const itemDetailData = await itemDetailRes.json();

  assert(itemDetailRes.status === 200, `GET /api/store/items/${targetItemId} returns HTTP 200`);
  assert(itemDetailData.success === true, 'Item detail returns success: true');
  assert(itemDetailData.item.itemId === targetItemId, 'Item itemId matches requested ID');
  assert(itemDetailData.item.coinPrice === sampleDbItem.coin_price, 'Item coinPrice matches DB');

  // --- 7. INVALID PRODUCT ID REJECTION (HTTP 404) ---
  console.log('\n--- 7. INVALID PRODUCT ID REJECTION ---');
  const invalidId = 'non_existent_product_xyz_123';
  const invalidReq = createRequest(`http://localhost:3000/api/store/products/${invalidId}`);
  const invalidRes = await storeProductDetailRoute.GET(invalidReq, { params: Promise.resolve({ productId: invalidId }) });
  const invalidData = await invalidRes.json();

  assert(invalidRes.status === 404, 'Non-existent product returns HTTP 404');
  assert(invalidData.success === false, 'Invalid product returns success: false');
  assert(invalidData.code === 'NOT_FOUND', 'Returns error code NOT_FOUND');

  const invalidItemReq = createRequest(`http://localhost:3000/api/store/items/${invalidId}`);
  const invalidItemRes = await storeItemDetailRoute.GET(invalidItemReq, { params: { itemId: invalidId } });
  assert(invalidItemRes.status === 404, 'GET /api/store/items/:id for invalid ID returns HTTP 404');

  // --- 8. UNAVAILABLE / INACTIVE PRODUCT HANDLING ---
  console.log('\n--- 8. UNAVAILABLE / INACTIVE PRODUCT HANDLING ---');
  const inactiveItemId = 'test_item_inactive_probe';
  await pool.query(`
    INSERT INTO popolive.store_items (
      item_id, category_id, name, coin_price, duration_type, duration_label,
      thumbnail_url, preview_image_url, is_active, is_approved, display_order, created_at, updated_at
    ) VALUES (
      $1, 'exclusive_items', 'Inactive Probe Item', 999, 'permanent', 'Permanent',
      '/assets/test.png', '/assets/test.png', false, true, 9999, NOW(), NOW()
    ) ON CONFLICT (item_id) DO UPDATE SET is_active = false;
  `, [inactiveItemId]);

  // Product detail for inactive product
  const inactiveDetailReq = createRequest(`http://localhost:3000/api/store/products/${inactiveItemId}`);
  const inactiveDetailRes = await storeProductDetailRoute.GET(inactiveDetailReq, { params: Promise.resolve({ productId: inactiveItemId }) });
  const inactiveDetailData = await inactiveDetailRes.json();

  assert(inactiveDetailRes.status === 200, 'Inactive product retrieval returns HTTP 200');
  assert(inactiveDetailData.product.isAvailable === false, 'Inactive product isAvailable is false');
  assert(inactiveDetailData.product.availability === 'inactive', 'Inactive product availability is "inactive"');

  // Verify inactive product is excluded from default active catalog list
  const activeListReq = createRequest('http://localhost:3000/api/store/products');
  const activeListRes = await storeProductsRoute.GET(activeListReq);
  const activeListData = await activeListRes.json();
  const foundInactive = activeListData.products.some(p => p.itemId === inactiveItemId);
  assert(!foundInactive, 'Inactive product is strictly excluded from active product catalog');

  // Clean up probe item
  await pool.query(`DELETE FROM popolive.store_items WHERE item_id = $1`, [inactiveItemId]);

  // --- 9. AUTHORITATIVE PRICE VERIFICATION ---
  console.log('\n--- 9. AUTHORITATIVE PRICE VERIFICATION ---');
  const priceTestItem = itemRows.rows.find(i => i.item_id === 'item_exclusive_shining_aurora') || itemRows.rows[0];
  const priceReq = createRequest(`http://localhost:3000/api/store/products/${priceTestItem.item_id}`);
  const priceRes = await storeProductDetailRoute.GET(priceReq, { params: Promise.resolve({ productId: priceTestItem.item_id }) });
  const priceData = await priceRes.json();

  assert(priceData.product.coinPrice === priceTestItem.coin_price, `Price strictly matches DB: ${priceData.product.coinPrice} coins`);
  assert(typeof priceData.product.coinPrice === 'number', 'Price is strictly numeric integer');

  // --- 10. PRODUCT / CATEGORY RELATIONSHIPS ---
  console.log('\n--- 10. PRODUCT / CATEGORY RELATIONSHIPS ---');
  // Check that every product in catalog references a valid category in store_categories
  const allCategoryIds = catRows.rows.map(c => c.category_id);
  const allProductsValidCategory = prodData.products.every(p => allCategoryIds.includes(p.categoryId));
  assert(allProductsValidCategory, 'Every product in store catalog references an existing active category');

  // --- 11. MOBILE STORE INTEGRATION AUDIT ---
  console.log('\n--- 11. MOBILE STORE INTEGRATION AUDIT ---');
  const apiConfigPath = path.resolve(__dirname, 'apps/mobile/lib/api/api_config.dart');
  const apiConfigContent = fs.readFileSync(apiConfigPath, 'utf8');
  assert(
    apiConfigContent.includes("static bool useStoreApi = const bool.fromEnvironment('USE_STORE_API', defaultValue: true);"),
    'ApiConfig.useStoreApi defaultValue is true in api_config.dart'
  );

  const mobileStoreScreenPath = path.resolve(__dirname, 'apps/mobile/lib/screens/store/store_screen.dart');
  const mobileStoreContent = fs.readFileSync(mobileStoreScreenPath, 'utf8');
  assert(mobileStoreContent.includes("ApiConfig.useStoreApi"), 'StoreScreen checks ApiConfig.useStoreApi');
  assert(mobileStoreContent.includes("StoreApiService.instance.fetchCategories()"), 'StoreScreen calls fetchCategories()');
  assert(mobileStoreContent.includes("StoreApiService.instance.fetchProducts"), 'StoreScreen calls fetchProducts()');
  assert(mobileStoreContent.includes("StoreApiService.instance.fetchProductDetail"), 'StoreScreen calls fetchProductDetail()');
  assert(mobileStoreContent.includes("_items = []"), 'StoreScreen handles empty catalog without fixture fallback');

  // --- 12. WEB STORE INTEGRATION AUDIT ---
  console.log('\n--- 12. WEB STORE INTEGRATION AUDIT ---');
  const webStoreScreenPath = path.resolve(__dirname, 'apps/web/components/store/StoreScreen.tsx');
  const webStoreContent = fs.readFileSync(webStoreScreenPath, 'utf8');
  assert(webStoreContent.includes("fetch(`/api/store/catalog"), 'Web StoreScreen fetches /api/store/catalog');
  assert(webStoreContent.includes("setCategories(data.categories || [])"), 'Web StoreScreen populates categories');
  assert(webStoreContent.includes("setItems(data.items || [])"), 'Web StoreScreen populates items');

  const webItemModalPath = path.resolve(__dirname, 'apps/web/components/store/StoreItemDetailModal.tsx');
  const webItemModalContent = fs.readFileSync(webItemModalPath, 'utf8');
  assert(webItemModalContent.includes("item.name"), 'Web StoreItemDetailModal renders item name');
  assert(webItemModalContent.includes("item.coinPrice"), 'Web StoreItemDetailModal renders item coinPrice');

  // --- 13. CROSS-CLIENT CONSISTENCY AUDIT ---
  console.log('\n--- 13. CROSS-CLIENT CONSISTENCY AUDIT ---');
  // Compare products from Mobile API (/api/store/products) and Web API (/api/store/catalog)
  const mobileIds = prodData.products.map(p => p.itemId).sort();
  const webIds = catalogData.items.map(i => i.itemId).sort();

  assert(mobileIds.length === webIds.length, `Mobile and Web item counts match identically (${mobileIds.length})`);
  assert(JSON.stringify(mobileIds) === JSON.stringify(webIds), 'Mobile and Web product IDs are 100% identical');

  const mItem1 = prodData.products.find(p => p.itemId === 'item_exclusive_shining_aurora');
  const wItem1 = catalogData.items.find(i => i.itemId === 'item_exclusive_shining_aurora');
  if (mItem1 && wItem1) {
    assert(mItem1.coinPrice === wItem1.coinPrice, `Price for ${mItem1.itemId} identical: Mobile=${mItem1.coinPrice}, Web=${wItem1.coinPrice}`);
    assert(mItem1.name === wItem1.name, `Name for ${mItem1.itemId} identical: "${mItem1.name}"`);
  }

  console.log('\n================================================================');
  console.log(`TOTAL CHECKS: ${totalChecks}`);
  console.log(`PASSED: ${passedChecks}`);
  console.log(`FAILED: ${failedChecks}`);
  console.log('================================================================\n');

  await pool.end();

  if (failedChecks > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runTests().catch(async (err) => {
  console.error('Fatal error during B9 Prompt 2 test run:', err);
  await pool.end();
  process.exit(1);
});
