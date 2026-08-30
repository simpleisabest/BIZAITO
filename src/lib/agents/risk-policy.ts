import type { AgentActionClass, AgentRiskLevel } from "./types.ts";

export const prohibitedAiOnlyActions = [
  "account_permanent_suspend",
  "center_close",
  "permission_escalation",
  "large_refund",
  "settlement_forfeit",
  "bulk_personal_data_export",
] as const;

export function requiresHumanReauth(actionClass: AgentActionClass, riskLevel: AgentRiskLevel) {
  return actionClass === "HIGH_RISK_ACTION" || riskLevel === "CRITICAL";
}

export const highRiskFlow = ["AI", "POLICY_ENGINE", "SUPER_ADMIN", "REAUTH", "EXECUTION", "AUDIT"] as const;
