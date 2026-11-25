const { Pool } = require('./apps/web/node_modules/pg');
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://nordleads:local-platform-password@127.0.0.1:55432/nordleads?schema=popolive',
});

async function main() {
  const plans = await pool.query('SELECT plan_id, plan_name, price_amount, duration_days, is_active FROM popolive.vip_plans ORDER BY display_order');
  console.log('--- VIP PLANS IN DB ---');
  console.table(plans.rows);

  const memberships = await pool.query('SELECT membership_id, user_id, plan_id, plan_name, status, activation_date, expiry_date FROM popolive.vip_membership_records LIMIT 10');
  console.log('--- VIP MEMBERSHIPS IN DB ---');
  console.table(memberships.rows);

  await pool.end();
}

main().catch(e => { console.error(e); pool.end(); });
