import { createMockBrainEvents } from "../brain.ts";
import { step4ActionContracts, type Step4ActionId } from "../contracts/step4-contracts.ts";
import { actionFailure, type ActionResult } from "../errors/action-error.ts";
import { validateEvidence } from "../evidence.ts";
import type { Step4ExecutionContext, Step4Input, Step4LocalAdapter, Step4Output } from "./types.ts";

const generatedAt = "2026-09-07T00:00:00.000Z" as const;

function stableId(actionId: Step4ActionId, referenceId: string) {
  const normalized = referenceId.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48) || "fixture";
  return `local:${actionId.toLowerCase()}:${normalized}`;
}

function validate(actionId: Step4ActionId, input: Step4Input, context: Step4ExecutionContext): ActionResult<never> | null {
  const contract = step4ActionContracts.find((item) => item.actionId === actionId);
  if (!contract) return actionFailure("INTERNAL_ERROR");
  if (!context.identityId) return actionFailure("UNAUTHENTICATED");
  if (!context.roles.some((role) => contract.roleScope.includes(role))) return actionFailure("FORBIDDEN");
  if (!input.organizationId || !input.referenceId || input.evidence.length === 0 || input.evidence.some((item) => validateEvidence(item).length > 0)) return actionFailure("INVALID_INPUT");
  if (!context.organizationId || context.organizationId !== input.organizationId) return actionFailure("TENANT_SCOPE_DENIED");
  if (!context.subscriptionActive || !context.capabilities.includes(`action:${actionId}`)) return actionFailure("ENTITLEMENT_REQUIRED");
  if (context.creditStatus === "EXHAUSTED") return actionFailure("INSUFFICIENT_CREDIT");
  if ((actionId === "LIVE_CONSULTING" || actionId === "PROFESSIONAL_ROUTING") && (!context.professionalLicense?.verified || !context.professionalLicense.territories.includes(input.territory ?? context.country))) return actionFailure("FORBIDDEN");
  if ((actionId === "LIVE_CONSULTING" || actionId === "DEAL_ROOM_AGREEMENT") && (!input.consentReference || !context.contractActive)) return actionFailure("INVALID_INPUT");
  if (contract.approvalLevel !== "NONE" && !context.approvals.includes(actionId)) return actionFailure("APPROVAL_REQUIRED", { approvalBoundary: contract.approvalLevel });
  if ((actionId === "ORDER_PAYMENT" || actionId === "REVENUE_SETTLEMENT") && (!input.amount || input.amount <= 0 || input.currency !== "KRW")) return actionFailure("INVALID_INPUT", { field: "amount" });
  return null;
}

function payloadFor(actionId: Step4ActionId, input: Step4Input, recordId: string): Readonly<Record<string, unknown>> {
  switch (actionId) {
    case "BUSINESS_SCAN": return { findings: ["Repeat-purchase follow-up is not yet structured"], factCount: input.evidence.length, inference: "A scheduled follow-up may improve retention", confidence: 0.72, verificationNeeded: true, humanDecision: "PENDING" };
    case "BUSINESS_SCORE": return { score: 68, dimensions: { customerData: 70, followUp: 46, offerClarity: 88 }, confidence: 0.8, verificationNeeded: true };
    case "LEAD": return { leadStatus: "QUALIFIED_MOCK", consentReference: input.consentReference };
    case "OPPORTUNITY": return { stage: "DISCOVERY_MOCK", nextAction: "Review need with a licensed professional", expectedValue: null };
    case "BIZAITO_BRAIN": return { recommendation: "Validate the follow-up gap and prepare a human-reviewed proposal", confidence: 0.74, verificationNeeded: true, humanDecision: "PENDING", events: createMockBrainEvents({ taskId: recordId, command: input.command ?? "analyze evidence", allowedOperations: ["READ", "ANALYZE", "DRAFT_REPORT"], evidenceIds: input.evidence.map((item) => item.evidenceId), approvalState: "PENDING" }, generatedAt) };
    case "LIVE_CONSULTING": return { consultationStatus: "REVIEW_MOCK", analysis: { facts: input.evidence, inferences: [{ statement: "Follow-up automation may be useful", confidence: 0.7, verificationNeeded: true }], humanDecision: "PENDING" } };
    case "PROFESSIONAL_ROUTING": return { professionalId: input.professionalId, licenseStatus: "VERIFIED_FIXTURE", territory: input.territory };
    case "DEAL_ROOM_AGREEMENT": return { dealRoom: { dealRoomId: recordId, opportunityId: input.referenceId, consultationId: `local:consultation:${input.referenceId}`, analysisIds: [`local:analysis:${input.referenceId}`], proposalIds: [`local:proposal:${input.referenceId}`], quoteIds: [`local:quote:${input.referenceId}`], agreementIds: [`local:agreement:${input.referenceId}`], fileReferences: [], professionalIds: [input.professionalId], projectId: `local:project:${input.referenceId}`, paymentStatus: "APPROVAL_REQUIRED", settlementStatus: "REVIEW_REQUIRED", outcomeEvidenceIds: [], state: "REVIEW" }, agreementStatus: "DRAFT_MOCK" };
    case "ORDER_PAYMENT": return { orderStatus: "CREATED", paymentStatus: "PAID_MOCK", amount: input.amount, currency: input.currency, providerCalled: false, disclaimer: "Simulation only — no charge was created." };
    case "REVENUE_SETTLEMENT": return { revenueStatus: "RECOGNIZED_MOCK", settlementStatus: "SETTLEMENT_READY_MOCK", amount: input.amount, allocations: [{ owner: "FIXTURE_PROVIDER", amount: Math.round((input.amount ?? 0) * 0.8) }, { owner: "BIZAITO_PLATFORM", amount: Math.round((input.amount ?? 0) * 0.2) }], payoutExecuted: false, disclaimer: "Simulation only — no settlement or payout occurred." };
    case "VALUE_LEDGER": return { metric: "ATTRIBUTED_REVENUE", verifiedValue: input.amount, unit: "KRW", evidenceStatus: "VERIFIED", repurchaseNextAction: "Schedule a consented follow-up" };
  }
}

export function executeLocalAction(actionId: Step4ActionId, input: Step4Input, context: Step4ExecutionContext): ActionResult<Step4Output> {
  const failure = validate(actionId, input, context);
  if (failure) return failure;
  const recordId = stableId(actionId, input.referenceId);
  return {
    ok: true,
    mode: "LOCAL_MOCK",
    auditEvent: `business_os.${actionId.toLowerCase()}.local_mocked`,
    data: {
      actionId,
      recordId,
      organizationId: input.organizationId,
      status: actionId === "ORDER_PAYMENT" ? "PAID_MOCK" : actionId === "REVENUE_SETTLEMENT" ? "SETTLEMENT_READY_MOCK" : "LOCAL_VERIFIED",
      nextReferenceId: recordId,
      evidence: input.evidence,
      payload: payloadFor(actionId, input, recordId),
      source: "BIZAITO_LOCAL_FIXTURE",
      generatedAt,
      isMock: true,
    },
  };
}

export const step4LocalAdapters: Readonly<Record<Step4ActionId, Step4LocalAdapter>> = Object.freeze(Object.fromEntries(
  step4ActionContracts.map(({ actionId }) => [actionId, { actionId, execute: (input: Step4Input, context: Step4ExecutionContext) => executeLocalAction(actionId, input, context) }]),
) as Record<Step4ActionId, Step4LocalAdapter>);
