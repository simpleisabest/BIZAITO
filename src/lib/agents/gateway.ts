import type { AgentDefinition, AgentExecutionPlan } from "./types.ts";
import { routeCostFirst } from "./cost-router.ts";

/** Planning-only gateway. It deliberately has no network, provider, or secret dependency. */
export function planAgentExecution(agent: AgentDefinition, signals: Omit<Parameters<typeof routeCostFirst>[0], "agent"> = {}): AgentExecutionPlan {
  return routeCostFirst({ agent, ...signals });
}

export const gatewayResponsibilities = [
  "model routing",
  "budget control",
  "rate limit",
  "cache",
  "retry",
  "timeout",
  "usage logging",
  "cost logging",
] as const;
