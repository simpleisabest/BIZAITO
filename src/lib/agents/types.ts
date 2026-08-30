export const executionLevels = [
  "CODE",
  "SQL",
  "RULE_ENGINE",
  "EVENT_SCHEDULER",
  "CACHE",
  "LOW_COST_AI",
  "PREMIUM_AI",
] as const;
export type ExecutionLevel = (typeof executionLevels)[number];

export type AgentStatus = "foundation" | "enabled" | "paused" | "retired";
export type AgentTrigger = "event" | "schedule" | "manual" | "hybrid";
export type AgentRiskLevel = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
export type AgentActionClass = "READ_ONLY" | "RECOMMEND" | "LOW_RISK_AUTOMATION" | "HIGH_RISK_ACTION";
export type ModelRequirement = "none" | "optional" | "low_cost_preferred" | "premium_approval_required";

export type AgentRuntimeMetrics = Readonly<{
  executionCount: number;
  successCount: number;
  failureCount: number;
  lastRunAt: string | null;
  lastResult: string | null;
}>;

export type AgentDefinition = Readonly<{
  agentId: string;
  name: string;
  category: string;
  ownerScope: "HQ" | "CENTER";
  status: AgentStatus;
  triggerType: AgentTrigger;
  executionLevel: ExecutionLevel;
  modelRequirement: ModelRequirement;
  priority: "P0" | "P1" | "P2";
  riskLevel: AgentRiskLevel;
  actionClass: AgentActionClass;
  estimatedCost: "none" | "low" | "metered" | "approval_required";
  policyVersion: string;
  metrics?: AgentRuntimeMetrics;
}>;

export type AgentExecutionPlan = Readonly<{
  executionLevel: ExecutionLevel;
  decisionPath: "CODE" | "SQL" | "RULE" | "EVENT" | "CACHE" | "LOW_COST_AI" | "PREMIUM_AI" | "NO_EXECUTION";
  aiUsed: boolean;
  reason: string;
}>;

export type AgentExecutionRecord = Readonly<{
  executionId: string;
  agentId: string;
  trigger: string;
  decisionPath: AgentExecutionPlan["decisionPath"];
  ruleResolved: boolean;
  cacheUsed: boolean;
  externalAiUsed: false;
  estimatedCost: 0;
}>;
