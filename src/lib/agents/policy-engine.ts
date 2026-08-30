import type { AgentRiskLevel } from "./types.ts";
import type { PolicyDecision, StagingInternalEvent } from "./staging-contracts.ts";

const highRiskActions = new Set(["account_permanent_suspend", "center_close", "permission_escalation", "large_refund", "settlement_forfeit", "bulk_personal_data_export"]);

export function evaluatePolicy(input: Readonly<{
  event: StagingInternalEvent;
  agentRisk: AgentRiskLevel;
  requestedAction?: string | null;
  dataScope: readonly string[];
  allowedScopes?: readonly string[];
  estimatedCost?: number;
  externalAiRequested?: boolean;
}>): PolicyDecision {
  if ((input.estimatedCost ?? 0) > 0 || input.externalAiRequested) return "COST_BLOCKED";
  if (input.requestedAction && highRiskActions.has(input.requestedAction)) return "HUMAN_APPROVAL_REQUIRED";
  if (input.allowedScopes && input.dataScope.some((scope) => !input.allowedScopes?.includes(scope))) return "DENY";
  if (input.agentRisk === "CRITICAL") return "HUMAN_APPROVAL_REQUIRED";
  if (input.agentRisk === "HIGH" || input.event.severity === "HIGH" || input.event.severity === "CRITICAL") return "REVIEW_REQUIRED";
  if (input.event.severity === "WARNING") return "WARN";
  return "ALLOW";
}

export function isAutomaticActionAllowed(decision: PolicyDecision, risk: AgentRiskLevel) {
  return decision === "ALLOW" && risk !== "HIGH" && risk !== "CRITICAL";
}
