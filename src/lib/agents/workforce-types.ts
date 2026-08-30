export type WorkforceDepartment = "CHIEF_OF_STAFF" | "AUDIT" | "SECURITY" | "FINANCE_CONTROL" | "CENTER_OVERSIGHT" | "CUSTOMER_OPERATIONS" | "BUSINESS_CONTROL" | "SYSTEM_OPERATIONS";
export type ControlLine = "WORK" | "CONTROL" | "AUDIT";
export type DecisionState = "OBSERVED" | "VERIFIED" | "NORMAL" | "WARNING" | "REVIEW_REQUIRED" | "HOLD_RECOMMENDED" | "HUMAN_APPROVAL_REQUIRED" | "APPROVED" | "REJECTED" | "RESOLVED";
export type PermissionFlag = "canObserve" | "canAnalyze" | "canRecommend" | "canWarn" | "canHold" | "canExecute" | "canApprove" | "canOverride";

export type WorkforceAgent = Readonly<{
  agentId: string;
  name: string;
  department: WorkforceDepartment;
  role: string;
  controlLine: ControlLine;
  scope: "HQ" | "CENTER" | "GLOBAL";
  dataScope: readonly string[];
  allowedEvents: readonly string[];
  allowedReads: readonly string[];
  allowedRecommendations: readonly string[];
  allowedLowRiskActions: readonly string[];
  prohibitedActions: readonly string[];
  requiresCrossCheck: boolean;
  requiresHumanApproval: boolean;
  riskCeiling: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  permissions: Readonly<Record<PermissionFlag, boolean>>;
}>;

export type InternalEvent = Readonly<{
  eventId: string;
  eventType: string;
  source: string;
  sourceScope: "HQ" | "CENTER" | "EXTERNAL";
  actorType: "SYSTEM" | "USER" | "AGENT" | "EXTERNAL";
  actorIdReference: string | null;
  targetType: string;
  targetIdReference: string | null;
  occurredAt: string;
  severity: "INFO" | "WARNING" | "HIGH" | "CRITICAL";
  riskScore: number | null;
  policyVersion: string;
  correlationId: string;
  metadataReference: string | null;
}>;

export type AgentAuditRecord = Readonly<{
  executionId: string;
  eventId: string;
  agentId: string;
  department: WorkforceDepartment;
  decision: DecisionState;
  decisionReasonCode: string;
  evidenceReference: string | null;
  crossCheckAgent: string | null;
  riskLevel: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  actionRequested: string | null;
  actionExecuted: boolean;
  humanApprovalRequired: boolean;
  policyVersion: string;
  startedAt: string;
  completedAt: string | null;
}>;
