const path = require('path');
const { Pool } = require(path.join(__dirname, '../apps/web/node_modules/pg'));
const pool = new Pool({
  connectionString: 'postgresql://nordleads:local-platform-password@127.0.0.1:55432/nordleads?schema=popolive'
});

async function main() {
  const types = await pool.query(`
    SELECT table_name, table_type 
    FROM information_schema.tables 
    WHERE table_schema = 'popolive' AND table_name IN ('store_items', 'store_products');
  `);
  console.table(types.rows);

  const itemsCount = await pool.query('SELECT COUNT(*) FROM popolive.store_items');
  const prodsCount = await pool.query('SELECT COUNT(*) FROM popolive.store_products');
  console.log(`store_items count: ${itemsCount.rows[0].count}`);
  console.log(`store_products count: ${prodsCount.rows[0].count}`);

  const sampleItems = await pool.query('SELECT item_id, category_id, name, coin_price, duration_type, duration_value, is_active FROM popolive.store_items LIMIT 5');
  console.table(sampleItems.rows);

  await pool.end();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
