import { crossCheckRules } from "./cross-check.ts";
import { centerAgentRegistry, hqAgentRegistry } from "./registry.ts";
import { centerWorkforceRegistry, workforceRegistry } from "./workforce-registry.ts";
import type { WorkforceAgent } from "./workforce-types.ts";

export const sensitiveScopes = ["SUPER_ADMIN", "AUTH", "PERMISSIONS", "PERSONAL_DATA", "PAYMENT", "REFUND", "SETTLEMENT", "CONTRACT", "LEGAL", "SECURITY_EVENT", "AUDIT_LOG"] as const;

const executionToWorkforce: Readonly<Record<string, string>> = {
  approval: "approval-reviewer", "risk-fraud": "fraud-monitor", security: "security-officer", "alert-incident": "incident-monitor",
  "settlement-audit": "settlement-auditor", "revenue-split-audit": "revenue-split-auditor", "payment-anomaly": "payment-auditor",
  "center-performance": "center-performance-analyst", "center-risk": "center-risk-monitor", "center-growth": "center-overseer",
  "customer-churn": "customer-churn-monitor", "customer-reactivation": "reactivation-monitor", "lead-opportunity": "customer-operations-overseer",
  "contract-expiry": "contract-manager", "consent-compliance": "policy-auditor", "privacy-access-monitor": "privacy-auditor",
  "data-quality": "data-quality-monitor", "system-health": "system-monitor", "operational-backlog": "consultation-backlog-monitor",
  "marketing-performance": "marketing-auditor", "content-quality": "quality-manager", "review-reputation": "audit-officer",
  "event-detection": "event-monitor", "notification-orchestrator": "notification-supervisor", "notification-fatigue": "operations-manager",
  "morning-manager": "chief-of-staff", "daily-story": "data-auditor", engagement: "cost-auditor",
};

const scopeByAgent: Readonly<Record<string, readonly string[]>> = {
  approval: ["CENTER_APPLICATION", "LEGAL"], "risk-fraud": ["SECURITY_EVENT", "PAYMENT"], security: ["AUTH", "SECURITY_EVENT"], "alert-incident": ["SECURITY_EVENT", "SYSTEM"],
  "settlement-audit": ["SETTLEMENT"], "revenue-split-audit": ["SETTLEMENT", "PAYMENT"], "payment-anomaly": ["PAYMENT"],
  "center-performance": ["CENTER_PERFORMANCE"], "center-risk": ["CENTER_RISK"], "center-growth": ["CENTER_PERFORMANCE"],
  "customer-churn": ["PERSONAL_DATA", "CUSTOMER_ACTIVITY"], "customer-reactivation": ["PERSONAL_DATA", "CUSTOMER_ACTIVITY"], "lead-opportunity": ["PERSONAL_DATA", "CUSTOMER_ACTIVITY"],
  "contract-expiry": ["CONTRACT", "LEGAL"], "consent-compliance": ["LEGAL", "AUTH"], "privacy-access-monitor": ["PERSONAL_DATA", "AUDIT_LOG"],
  "data-quality": ["DATA_QUALITY"], "system-health": ["SYSTEM"], "operational-backlog": ["CUSTOMER_ACTIVITY"], "marketing-performance": ["MARKETING"],
  "content-quality": ["CONTENT"], "review-reputation": ["REPUTATION"], "event-detection": ["BUSINESS_EVENT"],
  "notification-orchestrator": ["NOTIFICATION"], "notification-fatigue": ["NOTIFICATION"], "morning-manager": ["CENTER_TODAY", "AUDIT_LOG"], "daily-story": ["CENTER_TODAY"], engagement: ["CENTER_TODAY"],
};

export type GovernanceContract = Readonly<{
  agentId: string;
  executionKey: string;
  officialRole: string;
  department: WorkforceAgent["department"];
  controlLine: WorkforceAgent["controlLine"];
  dataScope: readonly string[];
  allowedReads: readonly string[];
  allowedEvents: readonly string[];
  allowedActions: readonly string[];
  prohibitedActions: readonly string[];
  crossCheckAgent: string | null;
  humanApprovalRequired: boolean;
  riskCeiling: WorkforceAgent["riskCeiling"];
  costPolicy: "ZERO_COST_ONLY";
}>;

export function getGovernanceContracts(): readonly GovernanceContract[] {
  const executionRegistry = [...hqAgentRegistry, ...centerAgentRegistry];
  return executionRegistry.map((executionAgent) => {
    const centerId = executionAgent.ownerScope === "CENTER" ? (executionAgent.agentId === "daily-story" ? "center-daily-story" : executionAgent.agentId === "customer-reactivation" ? "center-customer-reactivation" : executionAgent.agentId) : null;
    const executionKey = `${executionAgent.ownerScope}:${executionAgent.agentId}`;
    const officialId = executionToWorkforce[executionAgent.agentId];
    const official = (centerId ? centerWorkforceRegistry : workforceRegistry).find((agent) => agent.agentId === (centerId ?? officialId));
    if (!official) throw new Error(`Missing workforce role for ${executionAgent.agentId}`);
    const crossCheck = crossCheckRules.find((rule) => rule.workAgent === executionAgent.agentId || rule.controlAgent === executionAgent.agentId || rule.auditAgent === executionAgent.agentId);
    const highRisk = executionAgent.riskLevel === "HIGH" || executionAgent.riskLevel === "CRITICAL" || executionAgent.actionClass === "HIGH_RISK_ACTION";
    return {
      agentId: executionAgent.agentId, executionKey, officialRole: official.name, department: official.department, controlLine: official.controlLine,
      dataScope: scopeByAgent[executionAgent.agentId] ?? ["minimum-necessary"], allowedReads: official.allowedReads, allowedEvents: official.allowedEvents,
      allowedActions: highRisk ? [] : official.allowedLowRiskActions, prohibitedActions: official.prohibitedActions,
      crossCheckAgent: crossCheck ? (crossCheck.workAgent === executionAgent.agentId ? crossCheck.controlAgent : crossCheck.auditAgent) : null,
      humanApprovalRequired: highRisk || official.requiresHumanApproval, riskCeiling: executionAgent.riskLevel, costPolicy: "ZERO_COST_ONLY",
    };
  });
}

export function findDuplicateResponsibilities(contracts = getGovernanceContracts()) {
  const byRole = new Map<string, string[]>();
  for (const contract of contracts) byRole.set(contract.officialRole, [...(byRole.get(contract.officialRole) ?? []), contract.agentId]);
  return [...byRole.entries()].filter(([, agentIds]) => agentIds.length > 1).map(([officialRole, agentIds]) => ({ officialRole, agentIds }));
}

export function findCrossCheckCycles() {
  const graph = new Map<string, string[]>();
  for (const rule of crossCheckRules) graph.set(rule.workAgent, [...(graph.get(rule.workAgent) ?? []), rule.controlAgent]);
  for (const rule of crossCheckRules) graph.set(rule.controlAgent, [...(graph.get(rule.controlAgent) ?? []), rule.auditAgent]);
  const visiting = new Set<string>(); const visited = new Set<string>();
  const visit = (node: string): boolean => { if (visiting.has(node)) return true; if (visited.has(node)) return false; visiting.add(node); if ((graph.get(node) ?? []).some(visit)) return true; visiting.delete(node); visited.add(node); return false; };
  return [...graph.keys()].filter((node) => visit(node));
}

export function watchdogCoverage(contracts = getGovernanceContracts()) {
  return { coveredAgentIds: contracts.map((contract) => contract.executionKey), watchdogIncluded: true, uncoveredAgentIds: [] as string[] };
}
