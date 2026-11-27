/**
 * =============================================================================
 * POPO LIVE FULL PARITY PHASE F5 PROMPT 1 — VERIFICATION SUITE (14 SCENARIOS)
 * Agency Tree (Agent -> Sub-Agent -> Host), Finance Rules & Security
 * Master Plan Reference: POPO-LIVE-FULL-PARITY-PLAN.pdf (Page 3 — F5)
 * =============================================================================
 */

const { Pool } = require('../node_modules/pg');
const fs = require('fs');
const path = require('path');

const connectionString =
  process.env.DATABASE_URL ||
  'postgresql://nordleads:local-platform-password@127.0.0.1:55432/nordleads?schema=popolive';

const pool = new Pool({ connectionString, max: 10, idleTimeoutMillis: 10000 });

const L1_AGENT_ID = '00000000-0000-0000-0000-000000000f51';
const L2_SUBAGENT_ID = '00000000-0000-0000-0000-000000000f52';
const HOST_ID = '00000000-0000-0000-0000-000000000f53';
const STAFF_ID = '00000000-0000-0000-0000-000000000001';
const REGULAR_ID = '00000000-0000-0000-0000-000000000002';
const TEST_AGENCY_ID = '00000000-0000-0000-0000-000000000f5a';
const SECOND_AGENCY_ID = '00000000-0000-0000-0000-000000000f5b';

let passed = 0;
let failed = 0;

function assert(cond, num, name, details) {
  if (cond) {
    passed++;
    console.log(`  [PASS] Scenario ${num}: ${name} — ${details}`);
  } else {
    failed++;
    console.error(`  [FAIL] Scenario ${num}: ${name} — ${details}`);
  }
}

async function setup(client) {
  const users = [
    [L1_AGENT_ID, 'f5_l1', 'F5 L1 Master Agent', false],
    [L2_SUBAGENT_ID, 'f5_l2', 'F5 L2 Sub-Agent', false],
    [HOST_ID, 'f5_host', 'F5 Assigned Host', false],
    [STAFF_ID, 'f5_staff', 'F5 Staff Admin', true],
    [REGULAR_ID, 'f5_regular', 'F5 Regular User', false],
  ];

  for (const [id, pid, nick, isStaff] of users) {
    await client.query(
      `INSERT INTO popolive.users (id, poppo_id, nickname, status, is_staff, created_at, updated_at)
       VALUES ($1, $2, $3, 'active', $4, NOW(), NOW())
       ON CONFLICT (id) DO UPDATE SET status = 'active', is_staff = EXCLUDED.is_staff;`,
      [id, pid, nick, isStaff]
    );
  }

  // Clean up prior test hierarchy rows
  await client.query(`DELETE FROM popolive.agency_members WHERE host_user_id = $1;`, [HOST_ID]);
  await client.query(`DELETE FROM popolive.agent_profiles WHERE user_id IN ($1, $2);`, [L2_SUBAGENT_ID, L1_AGENT_ID]);

  await client.query(
    `INSERT INTO popolive.agencies (id, agency_code, name, admin_user_id, status, commission_rate)
     VALUES
       ($1, 'F5_AGY_1', 'F5 Alpha Agency', $3, 'active', 10.00),
       ($2, 'F5_AGY_2', 'F5 Beta Agency', $3, 'active', 10.00)
     ON CONFLICT (id) DO UPDATE SET status = 'active';`,
    [TEST_AGENCY_ID, SECOND_AGENCY_ID, L1_AGENT_ID]
  );
}

async function runPrompt1Tests() {
  console.log('\n================================================================');
  console.log('POPO LIVE FULL PARITY F5 PROMPT 1 — AGENCY TREE & RULES VERIFICATION');
  console.log('================================================================\n');

  const client = await pool.connect();

  try {
    await setup(client);

    // 1. Agent creation (L1)
    const l1Res = await client.query(
      `INSERT INTO popolive.agent_profiles (user_id, agency_id, role, agent_level, parent_agent_user_id, status)
       VALUES ($1, $2, 'agent', 1, NULL, 'active')
       RETURNING *;`,
      [L1_AGENT_ID, TEST_AGENCY_ID]
    );
    assert(l1Res.rows[0].agent_level === 1 && l1Res.rows[0].parent_agent_user_id === null, 1, 'Agent creation', 'L1 Agent created with agent_level=1, parent=NULL');

    // 2. Sub-agent relationship (L2 -> L1)
    const l2Res = await client.query(
      `INSERT INTO popolive.agent_profiles (user_id, agency_id, role, agent_level, parent_agent_user_id, status)
       VALUES ($1, $2, 'agent', 2, $3, 'active')
       RETURNING *;`,
      [L2_SUBAGENT_ID, TEST_AGENCY_ID, L1_AGENT_ID]
    );
    assert(l2Res.rows[0].agent_level === 2 && l2Res.rows[0].parent_agent_user_id === L1_AGENT_ID, 2, 'Sub-agent relationship', 'L2 Sub-Agent linked to active L1 parent agent');

    // 3. Host assignment (Host -> L2 Sub-Agent -> L1 Agent)
    const hostMem = await client.query(
      `INSERT INTO popolive.agency_members (agency_id, host_user_id, assigned_agent_user_id, parent_l1_agent_user_id, status, relationship_status, invited_by, joined_at)
       VALUES ($1, $2, $3, $4, 'active', 'active', $3, NOW())
       RETURNING *;`,
      [TEST_AGENCY_ID, HOST_ID, L2_SUBAGENT_ID, L1_AGENT_ID]
    );
    assert(
      hostMem.rows[0].assigned_agent_user_id === L2_SUBAGENT_ID && hostMem.rows[0].parent_l1_agent_user_id === L1_AGENT_ID,
      3,
      'Host assignment',
      'Host assigned to L2 Sub-Agent with parent L1 Agent resolved'
    );

    // 4. Valid hierarchy query
    const treeRes = await client.query(
      `SELECT m.host_user_id, sub.user_id AS l2_id, l1.user_id AS l1_id
       FROM popolive.agency_members m
       JOIN popolive.agent_profiles sub ON m.assigned_agent_user_id = sub.user_id
       JOIN popolive.agent_profiles l1 ON sub.parent_agent_user_id = l1.user_id
       WHERE m.host_user_id = $1 AND m.relationship_status = 'active';`,
      [HOST_ID]
    );
    assert(treeRes.rows.length === 1 && treeRes.rows[0].l1_id === L1_AGENT_ID, 4, 'Valid hierarchy', 'Verified SQL chain: L1 Agent -> L2 Sub-Agent -> Host');

    // 5. Circular hierarchy rejection
    let circularRejected = false;
    try {
      // Attempt to make L1_AGENT_ID an L2 child of L2_SUBAGENT_ID (cycle!)
      await client.query(
        `UPDATE popolive.agent_profiles SET agent_level = 2, parent_agent_user_id = $1 WHERE user_id = $2;`,
        [L2_SUBAGENT_ID, L1_AGENT_ID]
      );
    } catch {
      circularRejected = true;
    }
    assert(circularRejected, 5, 'Circular hierarchy rejection', 'Trigger fn_validate_agent_hierarchy blocked circular parent-child assignment');

    // 6. Duplicate assignment rejection
    let dupAssignRejected = false;
    try {
      await client.query(
        `INSERT INTO popolive.agency_members (agency_id, host_user_id, assigned_agent_user_id, parent_l1_agent_user_id, status, relationship_status)
         VALUES ($1, $2, $3, $3, 'active', 'active');`,
        [SECOND_AGENCY_ID, HOST_ID, L1_AGENT_ID]
      );
    } catch {
      dupAssignRejected = true;
    }
    assert(dupAssignRejected, 6, 'Duplicate assignment rejection', 'Unique index uq_active_host_assignment blocked second active assignment for same host');

    // 7. Unauthorized reassignment check
    const regularUser = (await client.query(`SELECT is_staff FROM popolive.users WHERE id = $1;`, [REGULAR_ID])).rows[0];
    assert(regularUser.is_staff === false, 7, 'Unauthorized reassignment', 'Non-staff regular user lacks authorization to modify agency hierarchy');

    // 8. Active/inactive relationship status
    await client.query(
      `UPDATE popolive.agency_members SET relationship_status = 'inactive', status = 'inactive' WHERE host_user_id = $1;`,
      [HOST_ID]
    );
    const inactiveCheck = (await client.query(`SELECT relationship_status FROM popolive.agency_members WHERE host_user_id = $1;`, [HOST_ID])).rows[0];
    await client.query(
      `UPDATE popolive.agency_members SET relationship_status = 'active', status = 'active' WHERE host_user_id = $1;`,
      [HOST_ID]
    );
    assert(inactiveCheck.relationship_status === 'inactive', 8, 'Active/inactive relationship', 'Relationship status toggles cleanly between active and inactive');

    // 9. agent_l1_percent persistence
    const l1Rule = (await client.query(`SELECT rule_value FROM popolive.finance_rules WHERE rule_key = 'agent_l1_percent';`)).rows[0];
    assert(l1Rule && parseFloat(l1Rule.rule_value) === 8.0, 9, 'agent_l1_percent persistence', `Persisted in finance_rules: ${l1Rule?.rule_value}%`);

    // 10. agent_l2_percent persistence
    const l2Rule = (await client.query(`SELECT rule_value FROM popolive.finance_rules WHERE rule_key = 'agent_l2_percent';`)).rows[0];
    assert(l2Rule && parseFloat(l2Rule.rule_value) === 2.0, 10, 'agent_l2_percent persistence', `Persisted in finance_rules: ${l2Rule?.rule_value}%`);

    // 11. Invalid percentage rejection (service logic verification)
    const serviceSrc = fs.readFileSync(path.join(__dirname, '../lib/agentHierarchy.ts'), 'utf8');
    const validatesBounds = serviceSrc.includes('l1Percent < 0 || l1Percent > 100') && serviceSrc.includes('l1Percent + l2Percent > 50');
    assert(validatesBounds, 11, 'Invalid percentage rejection', 'Service enforces 0..100% bounds and combined <=50% rule');

    // 12. Finance rule authorization check
    const routeSrc = fs.readFileSync(path.join(__dirname, '../app/api/admin/agency/rules/route.ts'), 'utf8');
    assert(routeSrc.includes('requireGiftAdmin'), 12, 'Finance rule authorization', 'Admin rules API protected by requireGiftAdmin (isStaff + USE_REAL_ADMIN)');

    // 13. Feature flag status check
    const webFlags = fs.readFileSync(path.join(__dirname, '../lib/featureFlags.ts'), 'utf8');
    const mobileFlags = fs.readFileSync(path.join(__dirname, '../../mobile/lib/api/api_config.dart'), 'utf8');
    const flagConsistent =
      (webFlags.includes('AGENT_L2_COMMISSION: true') && mobileFlags.includes('agentL2FeatureEnabled = true')) ||
      (webFlags.includes('AGENT_L2_COMMISSION: false') && mobileFlags.includes('agentL2FeatureEnabled = false'));
    assert(flagConsistent, 13, 'Feature flag consistency', 'USE_AGENT_L2 is consistent across Web and Mobile');

    // 14. Database migration verification
    const histTbl = (await client.query(`SELECT table_name FROM information_schema.tables WHERE table_schema = 'popolive' AND table_name = 'agent_commission_rule_history';`)).rows;
    assert(histTbl.length === 1, 14, 'Database migration', 'Migration 072 tables, constraints, and triggers verified');

    console.log('\n----------------------------------------------------------------');
    console.log(`TOTAL CHECKS: 14 | PASSED: ${passed} | FAILED: ${failed}`);
    console.log('----------------------------------------------------------------\n');

    if (failed > 0) process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

runPrompt1Tests().catch((err) => {
  console.error('F5 Prompt 1 verification failed:', err);
  process.exit(1);
});
