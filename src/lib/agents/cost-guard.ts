import type { AgentExecutionPlan, AgentExecutionRecord } from "./types.ts";

export type ZeroCostDecision = Readonly<{ allowed: boolean; reason: string }>;

export function enforceZeroCost(input: Readonly<{ estimatedCost: number; externalAiRequested?: boolean }>): ZeroCostDecision {
  if (!Number.isFinite(input.estimatedCost) || input.estimatedCost < 0) {
    return { allowed: false, reason: "Invalid estimated cost." };
  }
  if (input.estimatedCost > 0) return { allowed: false, reason: "Estimated cost is greater than zero." };
  if (input.externalAiRequested) return { allowed: false, reason: "External AI invocation requires explicit Super Admin approval." };
  return { allowed: true, reason: "Zero-cost execution permitted." };
}

export function createZeroCostExecutionRecord(input: Readonly<{
  executionId: string;
  agentId: string;
  trigger: string;
  plan: AgentExecutionPlan;
}>): AgentExecutionRecord {
  return {
    executionId: input.executionId,
    agentId: input.agentId,
    trigger: input.trigger,
    decisionPath: input.plan.decisionPath,
    ruleResolved: input.plan.decisionPath === "RULE" || input.plan.decisionPath === "EVENT",
    cacheUsed: input.plan.decisionPath === "CACHE",
    externalAiUsed: false,
    estimatedCost: 0,
  };
}
