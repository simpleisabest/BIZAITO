import type { ActorRole } from "../contracts.ts";
import type { ActionErrorCodeV2 } from "../errors/action-error.ts";

export const step4ActionIds = [
  "BUSINESS_SCAN",
  "BUSINESS_SCORE",
  "LEAD",
  "OPPORTUNITY",
  "BIZAITO_BRAIN",
  "LIVE_CONSULTING",
  "PROFESSIONAL_ROUTING",
  "DEAL_ROOM_AGREEMENT",
  "ORDER_PAYMENT",
  "REVENUE_SETTLEMENT",
  "VALUE_LEDGER",
] as const;

export type Step4ActionId = (typeof step4ActionIds)[number];
export type Step4ContractStatus = "PROPOSED" | "CONTRACTED" | "MOCKED" | "LOCAL_VERIFIED" | "REMOTE_REQUIRED" | "LIVE";
export type ApprovalLevel = "NONE" | "HUMAN_REVIEW" | "FINANCIAL_APPROVAL" | "REMOTE_APPROVAL";

export type Step4ActionContract = Readonly<{
  actionId: Step4ActionId;
  ownerMaster: "PREMIUM_BUSINESS_OS_MASTER_FREEZE_V1";
  input: readonly string[];
  output: readonly string[];
  errors: readonly ActionErrorCodeV2[];
  authRequirement: "IDENTITY_REQUIRED";
  roleScope: readonly ActorRole[];
  tenantScope: "ORGANIZATION";
  entitlement: string;
  approvalLevel: ApprovalLevel;
  mockAdapter: string;
  realAdapterInterface: string;
  persistence: string;
  auditEvent: string;
  evidence: "REQUIRED";
  testStatus: "LOCAL_VERIFIED";
  status: Step4ContractStatus;
}>;

const commonErrors: readonly ActionErrorCodeV2[] = ["UNAUTHENTICATED", "FORBIDDEN", "ENTITLEMENT_REQUIRED", "TENANT_SCOPE_DENIED", "INVALID_INPUT", "APPROVAL_REQUIRED", "INSUFFICIENT_CREDIT", "MOCK_ONLY", "REMOTE_REQUIRED", "INTERNAL_ERROR"];

function define(actionId: Step4ActionId, input: readonly string[], output: readonly string[], roles: readonly ActorRole[], entitlement: string, approvalLevel: ApprovalLevel): Step4ActionContract {
  return {
    actionId,
    ownerMaster: "PREMIUM_BUSINESS_OS_MASTER_FREEZE_V1",
    input,
    output,
    errors: commonErrors,
    authRequirement: "IDENTITY_REQUIRED",
    roleScope: roles,
    tenantScope: "ORGANIZATION",
    entitlement,
    approvalLevel,
    mockAdapter: `local:${actionId.toLowerCase()}`,
    realAdapterInterface: `remote:${actionId.toLowerCase()}:not-implemented`,
    persistence: `proposal:${actionId.toLowerCase()}`,
    auditEvent: `business_os.${actionId.toLowerCase()}.local_mocked`,
    evidence: "REQUIRED",
    testStatus: "LOCAL_VERIFIED",
    status: "LOCAL_VERIFIED",
  };
}

export const step4ActionContracts = [
  define("BUSINESS_SCAN", ["organizationId", "businessName", "evidence"], ["scanId", "findings", "evidence"], ["BUSINESS", "PROFESSIONAL", "ADMIN"], "business.scan", "NONE"),
  define("BUSINESS_SCORE", ["organizationId", "scanId", "evidence"], ["scoreId", "score", "dimensions", "evidence"], ["BUSINESS", "PROFESSIONAL", "ADMIN"], "business.score", "NONE"),
  define("LEAD", ["organizationId", "scoreId", "consentReference", "evidence"], ["leadId", "status", "evidence"], ["BUSINESS", "PROFESSIONAL", "PARTNER", "ADMIN"], "crm.lead", "NONE"),
  define("OPPORTUNITY", ["organizationId", "leadId", "evidence"], ["opportunityId", "stage", "nextAction", "evidence"], ["BUSINESS", "PROFESSIONAL", "PARTNER", "ADMIN"], "crm.opportunity", "NONE"),
  define("BIZAITO_BRAIN", ["organizationId", "opportunityId", "command", "evidence"], ["taskId", "recommendation", "events", "evidence"], ["BUSINESS", "PROFESSIONAL", "PARTNER", "ADMIN"], "brain.local", "NONE"),
  define("LIVE_CONSULTING", ["organizationId", "opportunityId", "consentReference", "evidence"], ["consultationId", "analysis", "evidence"], ["PROFESSIONAL", "ADMIN"], "consulting.case", "HUMAN_REVIEW"),
  define("PROFESSIONAL_ROUTING", ["organizationId", "consultationId", "territory", "evidence"], ["routingId", "professionalId", "licenseStatus", "evidence"], ["PROFESSIONAL", "ADMIN"], "professional.routing", "HUMAN_REVIEW"),
  define("DEAL_ROOM_AGREEMENT", ["organizationId", "opportunityId", "consultationId", "professionalId", "evidence"], ["dealRoom", "agreementStatus", "evidence"], ["BUSINESS", "PROFESSIONAL", "ADMIN"], "deal.room", "HUMAN_REVIEW"),
  define("ORDER_PAYMENT", ["organizationId", "dealRoomId", "amount", "currency", "evidence"], ["orderId", "paymentStatus", "evidence"], ["BUSINESS", "MEMBER", "ADMIN"], "order.payment.mock", "FINANCIAL_APPROVAL"),
  define("REVENUE_SETTLEMENT", ["organizationId", "orderId", "amount", "evidence"], ["revenueId", "settlementStatus", "allocations", "evidence"], ["BUSINESS", "PROFESSIONAL", "PARTNER", "ADMIN"], "revenue.settlement.mock", "FINANCIAL_APPROVAL"),
  define("VALUE_LEDGER", ["organizationId", "revenueId", "evidence"], ["entryId", "verifiedValue", "evidence"], ["BUSINESS", "PROFESSIONAL", "PARTNER", "ADMIN"], "value.ledger", "NONE"),
] as const satisfies readonly Step4ActionContract[];
