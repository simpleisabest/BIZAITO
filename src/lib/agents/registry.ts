import type { AgentDefinition } from "./types.ts";

const hq = (
  agentId: string,
  name: string,
  category: string,
  priority: AgentDefinition["priority"],
  riskLevel: AgentDefinition["riskLevel"] = "LOW",
  actionClass: AgentDefinition["actionClass"] = "READ_ONLY",
): AgentDefinition => ({
  agentId, name, category, ownerScope: "HQ", status: "foundation",
  triggerType: "event", executionLevel: "RULE_ENGINE", modelRequirement: "none",
  priority, riskLevel, actionClass, estimatedCost: "none", policyVersion: "agent-policy.v1",
});

const center = (agentId: string, name: string, category: string): AgentDefinition => ({
  agentId, name, category, ownerScope: "CENTER", status: "foundation",
  triggerType: "event", executionLevel: "RULE_ENGINE", modelRequirement: "none",
  priority: "P1", riskLevel: "LOW", actionClass: "RECOMMEND", estimatedCost: "none", policyVersion: "agent-policy.v1",
});

export const hqAgentRegistry = [
  hq("approval", "Approval Agent", "governance", "P0", "HIGH", "HIGH_RISK_ACTION"),
  hq("risk-fraud", "Risk & Fraud Agent", "security", "P0", "CRITICAL"),
  hq("security", "Security Agent", "security", "P0", "CRITICAL"),
  hq("alert-incident", "Alert & Incident Agent", "operations", "P0", "HIGH"),
  hq("settlement-audit", "Settlement Audit Agent", "finance", "P0", "HIGH"),
  hq("revenue-split-audit", "Revenue Split Audit Agent", "finance", "P0", "HIGH"),
  hq("payment-anomaly", "Payment Anomaly Agent", "finance", "P0", "HIGH"),
  hq("center-performance", "Center Performance Agent", "center", "P1"),
  hq("center-risk", "Center Risk Agent", "center", "P0", "HIGH"),
  hq("center-growth", "Center Growth Agent", "growth", "P1"),
  hq("customer-churn", "Customer Churn Agent", "customer", "P1"),
  hq("customer-reactivation", "Customer Reactivation Agent", "customer", "P1", "LOW", "RECOMMEND"),
  hq("lead-opportunity", "Lead Opportunity Agent", "customer", "P1", "LOW", "RECOMMEND"),
  hq("contract-expiry", "Contract Expiry Agent", "legal", "P1"),
  hq("consent-compliance", "Consent Compliance Agent", "legal", "P0", "HIGH"),
  hq("privacy-access-monitor", "Privacy Access Monitor", "privacy", "P0", "CRITICAL"),
  hq("data-quality", "Data Quality Agent", "data", "P1"),
  hq("system-health", "System Health Agent", "operations", "P0", "HIGH"),
  hq("operational-backlog", "Operational Backlog Agent", "operations", "P1"),
  hq("marketing-performance", "Marketing Performance Agent", "marketing", "P1"),
  hq("content-quality", "Content Quality Agent", "content", "P1"),
  hq("review-reputation", "Review/Reputation Agent", "reputation", "P1"),
  hq("event-detection", "Event Detection Agent", "event", "P0"),
  hq("notification-orchestrator", "Notification Orchestrator", "notification", "P0", "MEDIUM", "LOW_RISK_AUTOMATION"),
  hq("notification-fatigue", "Notification Fatigue Agent", "notification", "P1"),
  hq("morning-manager", "Morning Manager", "engagement", "P2", "LOW", "RECOMMEND"),
  hq("daily-story", "Daily Story Agent", "engagement", "P2", "LOW", "RECOMMEND"),
  hq("engagement", "Engagement Agent", "engagement", "P1", "LOW", "RECOMMEND"),
] as const satisfies readonly AgentDefinition[];

export const centerAgentRegistry = [
  center("center-morning-manager", "Center Morning Manager", "engagement"),
  center("customer-follow-up", "Customer Follow-up Agent", "customer"),
  center("consultation-reminder", "Consultation Reminder Agent", "customer"),
  center("lead-priority", "Lead Priority Agent", "sales"),
  center("re-purchase", "Re-purchase Agent", "sales"),
  center("sales-goal", "Sales Goal Agent", "sales"),
  center("review-manager", "Review Manager", "reputation"),
  center("content-idea", "Content Idea Agent", "content"),
  center("daily-story", "Daily Story Agent", "engagement"),
  center("task-reminder", "Task Reminder Agent", "operations"),
  center("local-opportunity", "Local Opportunity Agent", "growth"),
  center("customer-reactivation", "Customer Reactivation Agent", "customer"),
] as const satisfies readonly AgentDefinition[];

export const allAgentRegistry = [...hqAgentRegistry, ...centerAgentRegistry] as const;

export function findAgent(agentId: string) {
  return allAgentRegistry.find((agent) => agent.agentId === agentId);
}
