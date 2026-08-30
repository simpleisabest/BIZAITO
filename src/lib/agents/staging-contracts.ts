import type { ControlLine, DecisionState, WorkforceDepartment } from "./workforce-types.ts";

export const dataClassifications = ["PUBLIC", "INTERNAL", "CONFIDENTIAL", "RESTRICTED"] as const;
export type DataClassification = (typeof dataClassifications)[number];
export const retentionClasses = ["SHORT", "STANDARD", "LONG", "LEGAL_HOLD"] as const;
export type RetentionClass = (typeof retentionClasses)[number];
export const policyDecisions = ["ALLOW", "WARN", "REVIEW_REQUIRED", "HOLD_RECOMMENDED", "HUMAN_APPROVAL_REQUIRED", "COST_BLOCKED", "DENY"] as const;
export type PolicyDecision = (typeof policyDecisions)[number];

export type StagingInternalEvent = Readonly<{
  eventId: string;
  eventType: string;
  source: string;
  sourceScope: "HQ" | "CENTER" | "EXTERNAL";
  actorType: "SYSTEM" | "USER" | "AGENT" | "EXTERNAL";
  actorReference: string | null;
  targetType: string;
  targetReference: string | null;
  severity: "INFO" | "WARNING" | "HIGH" | "CRITICAL";
  riskScore: number | null;
  policyVersion: string;
  correlationId: string;
  occurredAt: string;
  metadataReference: string | null;
  dataClassification: DataClassification;
  tenantScope: string;
  retentionClass: RetentionClass;
}>;

export type AgentExecutionContract = Readonly<{
  executionId: string;
  eventId: string;
  agentId: string;
  department: WorkforceDepartment;
  controlLine: ControlLine;
  decision: DecisionState;
  reasonCode: string;
  evidenceReference: string | null;
  riskLevel: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  crossCheckRequired: boolean;
  crossCheckAgent: string | null;
  humanApprovalRequired: boolean;
  requestedAction: string | null;
  allowedAction: string | null;
  blockedAction: string | null;
  costStatus: "ZERO_COST" | "COST_BLOCKED";
  startedAt: string;
  completedAt: string | null;
  resultStatus: "PENDING" | "SUCCEEDED" | "FAILED" | "BLOCKED" | "REVIEW_REQUIRED";
}>;

const forbiddenPayloadKeys = /^(raw_password|raw_biometric|full_payment_instrument|plaintext_token|secret_value)$/i;

export function validateInternalEvent(event: StagingInternalEvent, payloadKeys: readonly string[] = []) {
  const errors: string[] = [];
  if (!event.eventId || !event.eventType || !event.source || !event.policyVersion || !event.correlationId) errors.push("required identity fields missing");
  if (!event.tenantScope || !event.occurredAt || !event.retentionClass || !event.dataClassification) errors.push("governance fields missing");
  if (event.riskScore !== null && (!Number.isFinite(event.riskScore) || event.riskScore < 0 || event.riskScore > 100)) errors.push("risk score out of range");
  if (payloadKeys.some((key) => forbiddenPayloadKeys.test(key))) errors.push("sensitive raw payload is not permitted");
  return { valid: errors.length === 0, errors } as const;
}

export function validateExecutionContract(contract: AgentExecutionContract) {
  const errors: string[] = [];
  if (!contract.executionId || !contract.eventId || !contract.agentId || !contract.reasonCode) errors.push("execution identity fields missing");
  if (contract.crossCheckRequired && !contract.crossCheckAgent) errors.push("cross-check agent required");
  if (contract.riskLevel === "HIGH" || contract.riskLevel === "CRITICAL") {
    if (!contract.humanApprovalRequired) errors.push("high-risk execution requires human approval");
    if (contract.allowedAction) errors.push("high-risk execution cannot allow an action");
  }
  if (contract.costStatus !== "ZERO_COST" && contract.resultStatus !== "BLOCKED") errors.push("non-zero cost must be blocked");
  return { valid: errors.length === 0, errors } as const;
}

export const sensitiveDataScopes = ["SUPER_ADMIN", "AUTH", "PERMISSIONS", "PERSONAL_DATA", "PAYMENT", "REFUND", "SETTLEMENT", "CONTRACT", "LEGAL", "SECURITY_EVENT", "AUDIT_LOG"] as const;

export function validateTenantScope(agentScope: "HQ" | "CENTER" | "GLOBAL", tenantScope: string) {
  if (!tenantScope || tenantScope === "*") return false;
  return agentScope === "GLOBAL" || (agentScope === "HQ" && tenantScope === "HQ") || (agentScope === "CENTER" && tenantScope.startsWith("CENTER:"));
}

export function containsSensitiveScopeWithoutExplicitGrant(dataScope: readonly string[], allowedScopes: readonly string[]) {
  return dataScope.some((scope) => (sensitiveDataScopes as readonly string[]).includes(scope) && !allowedScopes.includes(scope));
}
