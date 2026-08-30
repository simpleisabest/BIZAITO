import type { AgentDefinition, AgentExecutionPlan, ExecutionLevel } from "./types.ts";

const levelOrder: readonly ExecutionLevel[] = ["CODE", "SQL", "RULE_ENGINE", "EVENT_SCHEDULER", "CACHE", "LOW_COST_AI", "PREMIUM_AI"];

export function routeCostFirst(input: Readonly<{
  agent: AgentDefinition;
  deterministicResult?: boolean;
  sqlResult?: boolean;
  eventScheduled?: boolean;
  ruleResult?: boolean;
  cacheHit?: boolean;
  lowCostAiAvailable?: boolean;
  premiumApproved?: boolean;
}>): AgentExecutionPlan {
  if (input.deterministicResult) return plan("CODE", "CODE", false, "Deterministic logic resolved the request.");
  if (input.sqlResult) return plan("SQL", "SQL", false, "An existing data query resolved the request.");
  if (input.eventScheduled) return plan("EVENT_SCHEDULER", "EVENT", false, "An event trigger scheduled the eligible agent.");
  if (input.ruleResult) return plan("RULE_ENGINE", "RULE", false, "Rule engine resolved the request.");
  if (input.cacheHit) return plan("CACHE", "CACHE", false, "Previously generated result was reused.");
  if (input.agent.actionClass === "HIGH_RISK_ACTION") return plan("RULE_ENGINE", "NO_EXECUTION", false, "High-risk actions require policy and Super Admin re-authentication.");
  if (input.lowCostAiAvailable && input.agent.modelRequirement !== "none") return plan("LOW_COST_AI", "LOW_COST_AI", true, "Low-cost AI is allowed only after deterministic paths miss.");
  if (input.premiumApproved && input.agent.modelRequirement === "premium_approval_required") return plan("PREMIUM_AI", "PREMIUM_AI", true, "Premium AI requires explicit approval and budget control.");
  return plan("RULE_ENGINE", "NO_EXECUTION", false, "No eligible execution path is available.");
}

export function compareExecutionCost(a: ExecutionLevel, b: ExecutionLevel) {
  return levelOrder.indexOf(a) - levelOrder.indexOf(b);
}

function plan(executionLevel: ExecutionLevel, decisionPath: AgentExecutionPlan["decisionPath"], aiUsed: boolean, reason: string): AgentExecutionPlan {
  return { executionLevel, decisionPath, aiUsed, reason };
}
