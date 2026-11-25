const path = require('path');
const { Pool } = require(path.join(__dirname, '../apps/web/node_modules/pg'));
const pool = new Pool({
  connectionString: 'postgresql://nordleads:local-platform-password@127.0.0.1:55432/nordleads?schema=popolive'
});

async function main() {
  const res = await pool.query(`
    UPDATE popolive.vip_plans
    SET allow_coin_purchase = true
    WHERE plan_id IN ('vip_basic', 'vip_silver', 'vip_gold', 'vip_diamond', 'vip_premium')
    RETURNING plan_id, plan_name, coin_price, allow_coin_purchase, is_active;
  `);
  console.log('Updated VIP plans:');
  console.table(res.rows);
  await pool.end();
}

main().catch(err => {
  console.error('Error updating VIP plans:', err);
  process.exit(1);
});
