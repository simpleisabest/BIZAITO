import type { AgentDefinition } from "./types.ts";

export type BusinessEvent = Readonly<{ type: string; scope: "HQ" | "CENTER"; centerId?: string }>;

const eventAgentMap: Readonly<Record<string, readonly string[]>> = {
  member_milestone: ["event-detection", "notification-orchestrator", "center-growth"],
  suspicious_login: ["security", "risk-fraud", "alert-incident"],
  settlement_hold: ["settlement-audit", "alert-incident"],
  consultation_overdue: ["operational-backlog", "customer-reactivation"],
};

/** Routes a business event to only the registered agents that declare interest. */
export function routeBusinessEvent(event: BusinessEvent, registry: readonly AgentDefinition[]) {
  const ids = eventAgentMap[event.type] ?? [];
  return registry.filter((agent) => ids.includes(agent.agentId) && (agent.ownerScope === event.scope || agent.ownerScope === "HQ"));
}

export function supportedBusinessEvents() {
  return Object.keys(eventAgentMap);
}
