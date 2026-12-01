/**
 * =============================================================================
 * KIGIO LIVE — FULL PARITY PHASE F5: SECOND-LEVEL AGENT COMMISSION (PROMPT 1)
 * Master Plan Reference: POPO-LIVE-FULL-PARITY-PLAN.pdf (Page 3 — F5)
 *
 * Responsibilities:
 *  1. Agency hierarchy management: L1 Agent -> L2 Sub-Agent -> Host.
 *  2. Authoritative L1/L2 commission rules retrieval & staff-only updates.
 *  3. Circular hierarchy, duplicate assignment & authorization protection.
 *  4. Eligibility resolution without hardcoded percentages or fake fallbacks.
 * =============================================================================
 */

import { query, withTransaction } from '@/lib/db';

export interface AgentCommissionRules {
  agentL1Percent: number;
  agentL2Percent: number;
}

export class AgencyHierarchyError extends Error {
  code: string;
  status: number;
  constructor(message: string, code: string = 'AGENCY_HIERARCHY_ERROR', status: number = 400) {
    super(message);
    this.name = 'AgencyHierarchyError';
    this.code = code;
    this.status = status;
  }
}

/**
 * Retrieves authoritative L1 & L2 commission percentages from popolive.finance_rules.
 * Never hardcodes percentages.
 */
export async function getAgentCommissionFinanceRules(dbClient?: any): Promise<AgentCommissionRules> {
  const exec = dbClient
    ? (sql: string, params?: any[]) => dbClient.query(sql, params).then((r: any) => r.rows)
    : query;

  const rows = await exec(`
    SELECT rule_key, rule_value
    FROM popolive.finance_rules
    WHERE rule_key IN ('agent_l1_percent', 'agent_l2_percent');
  `);

  const map: Record<string, number> = {};
  for (const r of rows) {
    map[r.rule_key] = parseFloat(String(r.rule_value));
  }

  if (
    map.agent_l1_percent === undefined ||
    isNaN(map.agent_l1_percent) ||
    map.agent_l1_percent < 0 ||
    map.agent_l1_percent > 100
  ) {
    throw new AgencyHierarchyError(
      "FINANCE_RULE_MISSING: Authoritative 'agent_l1_percent' rule is missing or invalid in popolive.finance_rules.",
      'FINANCE_RULE_MISSING',
      500
    );
  }

  if (
    map.agent_l2_percent === undefined ||
    isNaN(map.agent_l2_percent) ||
    map.agent_l2_percent < 0 ||
    map.agent_l2_percent > 100
  ) {
    throw new AgencyHierarchyError(
      "FINANCE_RULE_MISSING: Authoritative 'agent_l2_percent' rule is missing or invalid in popolive.finance_rules.",
      'FINANCE_RULE_MISSING',
      500
    );
  }

  return {
    agentL1Percent: map.agent_l1_percent,
    agentL2Percent: map.agent_l2_percent,
  };
}

/**
 * Staff-only update for agent_l1_percent and agent_l2_percent with full audit logging.
 */
export async function updateAgentCommissionFinanceRules(params: {
  actorUserId: string;
  isStaff: boolean;
  l1Percent: number;
  l2Percent: number;
  changeReason?: string;
}): Promise<AgentCommissionRules> {
  if (!params.isStaff) {
    throw new AgencyHierarchyError(
      'Forbidden: Only authorized staff administrators can modify commission finance rules.',
      'ADMIN_ACCESS_REQUIRED',
      403
    );
  }

  const { l1Percent, l2Percent } = params;
  if (!Number.isFinite(l1Percent) || l1Percent < 0 || l1Percent > 100) {
    throw new AgencyHierarchyError(
      'Invalid agent_l1_percent: must be between 0 and 100.',
      'INVALID_COMMISSION_PERCENT',
      400
    );
  }
  if (!Number.isFinite(l2Percent) || l2Percent < 0 || l2Percent > 100) {
    throw new AgencyHierarchyError(
      'Invalid agent_l2_percent: must be between 0 and 100.',
      'INVALID_COMMISSION_PERCENT',
      400
    );
  }
  if (l1Percent + l2Percent > 50) {
    throw new AgencyHierarchyError(
      'Combined L1 + L2 commission percentage cannot exceed 50%.',
      'COMBINED_COMMISSION_EXCEEDED',
      400
    );
  }

  return await withTransaction(async (client) => {
    const existingRows = (
      await client.query(
        `SELECT rule_key, rule_value FROM popolive.finance_rules WHERE rule_key IN ('agent_l1_percent', 'agent_l2_percent') FOR UPDATE;`
      )
    ).rows;
    const prevMap: Record<string, number | null> = {};
    for (const r of existingRows) {
      prevMap[r.rule_key] = parseFloat(String(r.rule_value));
    }

    const updates: Array<[string, number]> = [
      ['agent_l1_percent', l1Percent],
      ['agent_l2_percent', l2Percent],
    ];

    for (const [key, val] of updates) {
      await client.query(
        `INSERT INTO popolive.finance_rules (rule_key, rule_value, description, updated_by, updated_at)
         VALUES ($1, $2, $3, $4, NOW())
         ON CONFLICT (rule_key) DO UPDATE SET
           rule_value = EXCLUDED.rule_value,
           updated_by = EXCLUDED.updated_by,
           updated_at = NOW();`,
        [key, val.toFixed(4), `Kigio Live F5 rule: ${key}`, params.actorUserId]
      );

      await client.query(
        `INSERT INTO popolive.agent_commission_rule_history (rule_key, previous_value, new_value, changed_by, change_reason)
         VALUES ($1, $2, $3, $4, $5);`,
        [key, prevMap[key] ?? null, val, params.actorUserId, params.changeReason || 'Staff commission rule update']
      );
    }

    return { agentL1Percent: l1Percent, agentL2Percent: l2Percent };
  });
}

/**
 * Registers or updates an L1 Agent or L2 Sub-Agent in popolive.agent_profiles.
 * Strictly requires staff authorization.
 */
export async function upsertAgentHierarchyProfile(params: {
  actorUserId: string;
  isStaff: boolean;
  targetUserId: string;
  agencyId?: string | null;
  agentLevel: 1 | 2;
  parentAgentUserId?: string | null;
  status?: 'active' | 'suspended' | 'revoked';
}): Promise<any> {
  if (!params.isStaff) {
    throw new AgencyHierarchyError(
      'Forbidden: Only authorized staff can create or reassign agents.',
      'UNAUTHORIZED_HIERARCHY_CHANGE',
      403
    );
  }

  if (params.agentLevel === 2 && !params.parentAgentUserId) {
    throw new AgencyHierarchyError(
      'L2 sub-agent requires an active L1 parentAgentUserId.',
      'MISSING_PARENT_AGENT',
      400
    );
  }

  if (params.agentLevel === 2 && params.parentAgentUserId === params.targetUserId) {
    throw new AgencyHierarchyError(
      'Circular hierarchy forbidden: agent cannot be its own parent.',
      'CIRCULAR_HIERARCHY_FORBIDDEN',
      400
    );
  }

  return await withTransaction(async (client) => {
    const res = await client.query(
      `INSERT INTO popolive.agent_profiles (
         user_id, agency_id, role, agent_level, parent_agent_user_id, status, updated_at
       ) VALUES ($1, $2, 'agent', $3, $4, $5, NOW())
       ON CONFLICT (user_id) DO UPDATE SET
         agency_id = COALESCE(EXCLUDED.agency_id, popolive.agent_profiles.agency_id),
         agent_level = EXCLUDED.agent_level,
         parent_agent_user_id = EXCLUDED.parent_agent_user_id,
         status = EXCLUDED.status,
         updated_at = NOW()
       RETURNING *;`,
      [
        params.targetUserId,
        params.agencyId || null,
        params.agentLevel,
        params.agentLevel === 2 ? params.parentAgentUserId : null,
        params.status || 'active',
      ]
    );
    return res.rows[0];
  });
}

/**
 * Assigns a Host to an active L1 Agent or L2 Sub-Agent inside popolive.agency_members.
 */
export async function assignHostToAgencyAgent(params: {
  actorUserId: string;
  isStaff: boolean;
  agencyId: string;
  hostUserId: string;
  assignedAgentUserId: string;
}): Promise<any> {
  if (!params.isStaff) {
    throw new AgencyHierarchyError(
      'Forbidden: Unauthorized host reassignment.',
      'UNAUTHORIZED_REASSIGNMENT',
      403
    );
  }

  return await withTransaction(async (client) => {
    // Verify assigned agent is active and resolve L1 parent
    const agentRes = await client.query(
      `SELECT user_id, agent_level, parent_agent_user_id, status
       FROM popolive.agent_profiles
       WHERE user_id = $1 LIMIT 1;`,
      [params.assignedAgentUserId]
    );
    if (agentRes.rows.length === 0 || agentRes.rows[0].status !== 'active') {
      throw new AgencyHierarchyError('Assigned agent does not exist or is inactive.', 'INVALID_ASSIGNED_AGENT', 400);
    }

    const agent = agentRes.rows[0];
    const parentL1Id = agent.agent_level === 2 ? agent.parent_agent_user_id : agent.user_id;

    const res = await client.query(
      `INSERT INTO popolive.agency_members (
         agency_id, host_user_id, assigned_agent_user_id, parent_l1_agent_user_id,
         status, relationship_status, invited_by, joined_at
       ) VALUES ($1, $2, $3, $4, 'active', 'active', $5, NOW())
       RETURNING *;`,
      [params.agencyId, params.hostUserId, agent.user_id, parentL1Id, params.actorUserId]
    );

    return res.rows[0];
  });
}
