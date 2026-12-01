/**
 * =============================================================================
 * KIGIO LIVE — FULL PARITY PHASE F7: PRODUCTION MONITORING & ALERTS (PROMPT 3)
 * Master Plan Reference: POPO-LIVE-FULL-PARITY-PLAN.pdf (Pages 3–4 — F7)
 *
 * Monitors error rates, API failures, provider failures, WebSocket failures,
 * and unexpected PostgreSQL errors across:
 *  1. Near (F1)
 *  2. Video Call (F2)
 *  3. Lucky Gifts (F3)
 *  4. 4-Host PK (F4)
 *
 * Strictly redacts PII, tokens, and payment secrets from all alert payloads.
 * =============================================================================
 */

import { query } from '@/lib/db';

export type MonitoredModule = 'near' | 'video_call' | 'lucky_gifts' | 'pk_4host';

export interface ModuleAlertRule {
  module: MonitoredModule;
  displayName: string;
  errorRateThresholdPercent: number;
  windowMinutes: number;
  monitoredSignals: string[];
}

export interface ModuleAlertEvent {
  module: MonitoredModule;
  category: string;
  code: string;
  severity: 'warning' | 'critical';
  timestamp: number;
}

export interface ModuleHealthStatus {
  module: MonitoredModule;
  displayName: string;
  status: 'healthy' | 'warning' | 'critical';
  totalRequestsInWindow: number;
  errorCountInWindow: number;
  errorRatePercent: number;
  thresholdPercent: number;
  activeAlerts: Array<{ category: string; code: string; severity: string; count: number }>;
  dbIntegrityOk: boolean;
}

export const MODULE_ALERT_RULES: Record<MonitoredModule, ModuleAlertRule> = {
  near: {
    module: 'near',
    displayName: 'Near / GPS Discovery (F1)',
    errorRateThresholdPercent: 5.0,
    windowMinutes: 15,
    monitoredSignals: [
      'near_api_failure',
      'location_permission_integration_failure',
      'database_discovery_error',
    ],
  },
  video_call: {
    module: 'video_call',
    displayName: 'Paid 1-to-1 Video Call (F2)',
    errorRateThresholdPercent: 3.0,
    windowMinutes: 15,
    monitoredSignals: [
      'call_session_failure',
      'agora_token_failure',
      'media_connection_failure',
      'call_termination_failure',
      'billing_failure',
    ],
  },
  lucky_gifts: {
    module: 'lucky_gifts',
    displayName: 'Lucky / Random Gifts (F3)',
    errorRateThresholdPercent: 1.0,
    windowMinutes: 15,
    monitoredSignals: [
      'random_roll_failure',
      'prize_allocation_error',
      'wallet_debit_failure',
      'reward_credit_failure',
      'ledger_inconsistency',
      'duplicate_transaction_detected',
    ],
  },
  pk_4host: {
    module: 'pk_4host',
    displayName: '4-Host PK Launch (F4)',
    errorRateThresholdPercent: 2.0,
    windowMinutes: 15,
    monitoredSignals: [
      'battle_creation_failure',
      'invitation_failure',
      'participant_slot_failure',
      'score_update_failure',
      'battle_result_failure',
      'winner_boost_failure',
    ],
  },
};

const requestCounts: Record<MonitoredModule, number[]> = {
  near: [],
  video_call: [],
  lucky_gifts: [],
  pk_4host: [],
};

const errorEvents: Record<MonitoredModule, ModuleAlertEvent[]> = {
  near: [],
  video_call: [],
  lucky_gifts: [],
  pk_4host: [],
};

function pruneWindow(module: MonitoredModule, now: number): void {
  const cutoff = now - MODULE_ALERT_RULES[module].windowMinutes * 60 * 1000;
  requestCounts[module] = requestCounts[module].filter((t) => t >= cutoff);
  errorEvents[module] = errorEvents[module].filter((e) => e.timestamp >= cutoff);
}

/**
 * Records a module request (success or error) for accurate error-rate calculation.
 */
export function recordModuleRequest(module: MonitoredModule): void {
  const now = Date.now();
  pruneWindow(module, now);
  requestCounts[module].push(now);
}

/**
 * Records a sanitized module error without storing PII, tokens, or payment secrets.
 */
export function recordModuleError(params: {
  module: MonitoredModule;
  category: string;
  code: string;
  severity?: 'warning' | 'critical';
}): void {
  const now = Date.now();
  pruneWindow(params.module, now);
  requestCounts[params.module].push(now);
  errorEvents[params.module].push({
    module: params.module,
    category: params.category.replace(/[^a-zA-Z0-9_:-]/g, ''),
    code: params.code.replace(/[^a-zA-Z0-9_:-]/g, ''),
    severity: params.severity || 'warning',
    timestamp: now,
  });
}

export function resetMonitoringCountersForTesting(): void {
  (Object.keys(requestCounts) as MonitoredModule[]).forEach((m) => {
    requestCounts[m] = [];
    errorEvents[m] = [];
  });
}

/**
 * Evaluates live error rates and PostgreSQL integrity across all 4 F-phase modules.
 */
export async function evaluateProductionAlerts(): Promise<{
  overallStatus: 'healthy' | 'warning' | 'critical';
  evaluatedAt: string;
  modules: ModuleHealthStatus[];
}> {
  const now = Date.now();

  // Lightweight SQL integrity checks (zero PII returned)
  let poolIntegrityOk = true;
  let dbReachable = true;
  try {
    const poolRes = await query(
      `SELECT COUNT(*) AS broken
       FROM popolive.lucky_gift_prize_pools
       WHERE (available_coins + allocated_coins) <> total_reserve_coins;`
    );
    poolIntegrityOk = parseInt(String(poolRes[0]?.broken || '0'), 10) === 0;
  } catch {
    dbReachable = false;
  }

  const modules: ModuleHealthStatus[] = (Object.keys(MODULE_ALERT_RULES) as MonitoredModule[]).map((mod) => {
    pruneWindow(mod, now);
    const rule = MODULE_ALERT_RULES[mod];
    const total = requestCounts[mod].length;
    const errs = errorEvents[mod];
    const errRate = total > 0 ? Number(((errs.length / total) * 100).toFixed(2)) : 0;

    const grouped = new Map<string, { category: string; code: string; severity: string; count: number }>();
    for (const e of errs) {
      const key = `${e.category}:${e.code}`;
      const cur = grouped.get(key) || { category: e.category, code: e.code, severity: e.severity, count: 0 };
      cur.count++;
      grouped.set(key, cur);
    }

    const dbIntegrityOk = dbReachable && (mod === 'lucky_gifts' ? poolIntegrityOk : true);
    let status: 'healthy' | 'warning' | 'critical' = 'healthy';
    if (!dbIntegrityOk || errs.some((e) => e.severity === 'critical') || errRate >= rule.errorRateThresholdPercent) {
      status = 'critical';
    } else if (errs.length > 0) {
      status = 'warning';
    }

    return {
      module: mod,
      displayName: rule.displayName,
      status,
      totalRequestsInWindow: total,
      errorCountInWindow: errs.length,
      errorRatePercent: errRate,
      thresholdPercent: rule.errorRateThresholdPercent,
      activeAlerts: Array.from(grouped.values()),
      dbIntegrityOk,
    };
  });

  const overallStatus = modules.some((m) => m.status === 'critical')
    ? 'critical'
    : modules.some((m) => m.status === 'warning')
    ? 'warning'
    : 'healthy';

  return {
    overallStatus,
    evaluatedAt: new Date(now).toISOString(),
    modules,
  };
}
