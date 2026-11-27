const { Pool } = require('../apps/web/node_modules/pg');
const pool = new Pool({
  connectionString: 'postgresql://nordleads:local-platform-password@127.0.0.1:55432/nordleads?schema=popolive'
});
pool.query("UPDATE popolive.finance_rules SET rule_value = '0.0000' WHERE rule_key = 'lucky_gifts_globally_paused';")
  .then(() => {
    console.log('Successfully reset lucky_gifts_globally_paused to 0.0000');
    return pool.end();
  })
  .catch(err => {
    console.error(err);
    pool.end();
  });
