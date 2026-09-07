import assert from "node:assert/strict";
import test from "node:test";

import { createMockBrainEvents, routeBrainTask } from "../src/lib/business-os/brain.ts";
import { attributionRevenueBoundary, buildAttributionTimeline } from "../src/lib/business-os/attribution.ts";
import { validateConsultationCase } from "../src/lib/business-os/consulting.ts";
import { premiumBusinessOsActionContracts } from "../src/lib/business-os/contracts.ts";
import { calculateCreditBalance, creditBalanceState, creditBusinessRules } from "../src/lib/business-os/credit.ts";
import { evaluateEntitlement } from "../src/lib/business-os/entitlements.ts";
import { validateEvidence } from "../src/lib/business-os/evidence.ts";
import { canResumeOnDevice, continuityPrinciple } from "../src/lib/business-os/device-continuity.ts";
import { canRouteProfessional } from "../src/lib/business-os/professional.ts";
import { reportRenderingContract, validateBusinessReport } from "../src/lib/business-os/report.ts";
import { serviceCatalogMock } from "../src/lib/business-os/service-catalog.ts";
import { summarizeVerifiedValue } from "../src/lib/business-os/value-ledger.ts";

test("action contracts expose security and truthful execution boundaries", () => {
  assert.equal(new Set(premiumBusinessOsActionContracts.map((item) => item.name)).size, premiumBusinessOsActionContracts.length);
  for (const item of premiumBusinessOsActionContracts) {
    assert.ok(item.permissions.length);
    assert.ok(item.errorStates.includes("FORBIDDEN"));
    assert.ok(item.errorStates.includes("TENANT_SCOPE_MISMATCH"));
    if (item.domain === "PAYMENT") assert.equal(item.status, "APPROVAL_REQUIRED");
  }
});

test("entitlement evaluation fails closed across identity, tenant and license", () => {
  const base = { identityId: "user-1", organizationId: "org-1", roles: ["PROFESSIONAL"], subscription: { plan: "PROFESSIONAL", active: true }, professionalLicense: { verified: true, validUntil: "2099-01-01", allowedActions: ["consult"] }, country: "KR", contractActive: true, creditStatus: "AVAILABLE" };
  assert.equal(evaluateEntitlement(base, { capability: "FEATURE", action: "consult", organizationId: "org-1", requiresProfessionalLicense: true }).decision, "ALLOW");
  assert.equal(evaluateEntitlement({ ...base, organizationId: "org-2" }, { capability: "FEATURE", action: "consult", organizationId: "org-1" }).decision, "DENY");
  assert.equal(evaluateEntitlement({ ...base, country: "US" }, { capability: "API", action: "consult", organizationId: "org-1", allowedCountries: ["KR"] }).decision, "REVIEW_REQUIRED");
});

test("credit balance is ledger-derived and referral sharing is not automatic", () => {
  const entries = [{ id: "1", walletId: "w", type: "PURCHASE", amount: 100, occurredAt: "2026-09-07", referenceId: "p", policyVersion: "v1" }, { id: "2", walletId: "w", type: "USAGE", amount: -82, occurredAt: "2026-09-07", referenceId: "u", policyVersion: "v1" }];
  assert.equal(calculateCreditBalance(entries), 18);
  assert.equal(creditBalanceState(18, 100), "LOW_20");
  assert.equal(creditBusinessRules.automaticReferralShare, false);
  assert.equal(creditBusinessRules.exposePerActionEstimatedCostByDefault, false);
});

test("AI inference can never masquerade as a verified fact", () => {
  const errors = validateEvidence({ evidenceId: "e1", kind: "AI_INFERENCE", statement: "Possible need", source: "scan:v1", capturedAt: "2026-09-07T00:00:00Z", version: "v1", confidence: null, verificationRequired: false, humanDecision: "NOT_REQUIRED" });
  assert.deepEqual(errors, ["AI_CONFIDENCE_REQUIRED", "AI_VERIFICATION_REQUIRED", "AI_HUMAN_DECISION_REQUIRED"]);
});

test("service catalog mock remains draft with unknown margin", () => {
  assert.equal(serviceCatalogMock[0].status, "DRAFT");
  assert.equal(serviceCatalogMock[0].marginMetadata.status, "UNKNOWN");
  assert.equal(serviceCatalogMock[0].pricePolicy.model, "QUOTE");
});

test("BRAIN routing is deterministic and its event stream is explicitly demo", () => {
  assert.deepEqual(routeBrainTask("고객 DATA 분석 후 실행 task"), ["HEAD", "DATA", "CRM", "PROJECT", "REPORT_QA"]);
  const events = createMockBrainEvents({ taskId: "t1", command: "lead 분석", allowedOperations: ["ANALYZE"], evidenceIds: ["e1"], approvalState: "PENDING" });
  assert.ok(events.every((item) => item.demo));
  assert.equal(events.at(-1)?.type, "APPROVAL");
});

test("attribution stays chronological and separate from subscription revenue", () => {
  const events = [{ eventId: "2", subjectId: "lead", source: "PARTNER", contributorId: "p", contentId: null, campaignId: null, stage: "LEAD", occurredAt: "2026-09-02", evidenceId: "e2", rewardStatus: "PENDING_REVIEW", policyVersion: "v1" }, { eventId: "1", subjectId: "lead", source: "DIRECT", contributorId: null, contentId: null, campaignId: null, stage: "FIRST_TOUCH", occurredAt: "2026-09-01", evidenceId: "e1", rewardStatus: "NOT_ELIGIBLE", policyVersion: "v1" }];
  assert.deepEqual(buildAttributionTimeline(events).map((item) => item.eventId), ["1", "2"]);
  assert.equal(attributionRevenueBoundary.subscriptionRevenueShare, false);
});

test("professional routing requires verified in-territory current authorization", () => {
  const license = { licenseId: "l", professionalId: "p", type: "BUSINESS_CONSULTANT", qualification: "demo", verification: "VERIFIED", organizationId: null, specializations: [], territories: ["KR"], validFrom: "2026-01-01", validUntil: "2026-12-31", allowedPacks: [], allowedActions: ["consult"], complianceScope: [] };
  assert.equal(canRouteProfessional(license, "consult", "KR", "2026-09-07"), true);
  assert.equal(canRouteProfessional({ ...license, verification: "PENDING" }, "consult", "KR", "2026-09-07"), false);
});

test("consultation rejects inference placed in a verified fact bucket", () => {
  const inference = { evidenceId: "e", kind: "AI_INFERENCE", statement: "possible", source: "brain", capturedAt: "2026-09-07", version: "v1", confidence: 0.5, verificationRequired: true, humanDecision: "PENDING" };
  const errors = validateConsultationCase({ caseId: "c", organizationId: "o", customerId: "u", professionalId: "p", consentReference: "consent", stage: "ACTIVE", customerStatements: [], verifiedFacts: [inference], aiInferences: [inference], needs: [], opportunityIds: [], nextBestActions: [], followUpTaskIds: [] });
  assert.deepEqual(errors, ["FACT_BUCKET_KIND_MISMATCH"]);
});

test("value summary excludes estimated and merely observed values", () => {
  const common = { organizationId: "o", metric: "COST_SAVED", unit: "KRW", evidenceIds: ["e"], occurredAt: "2026-09-07", policyVersion: "v1" };
  const summary = summarizeVerifiedValue([{ ...common, entryId: "1", value: 100, evidenceStatus: "ESTIMATED" }, { ...common, entryId: "2", value: 40, evidenceStatus: "VERIFIED" }]);
  assert.deepEqual(summary, { "COST_SAVED:KRW": 40 });
});

test("official report contract requires evidence, disclaimer and portable Korean fonts", () => {
  const report = { reportId: "r1", version: "v1", locale: "ko-KR", currency: "KRW", generatedAt: "2026-09-07", title: "기업 진단", executiveSummary: "검증용 구조화 보고서", scores: [], verifiedFacts: [{ statement: "사실", evidenceId: "e1" }], aiAnalysis: [{ statement: "추론", confidence: 0.6, evidenceIds: ["e1"], verificationRequired: true }], problems: [], needs: [], opportunities: [], recommendations: [], nextBestActions: [], roadmap: { day30: [], day60: [], day90: [] }, requiredDocuments: [], evidenceAppendix: ["e1"], disclaimer: "AI 분석은 사람의 확인이 필요합니다.", integrityHash: null };
  assert.deepEqual(validateBusinessReport(report), []);
  assert.equal(reportRenderingContract.officialTextInGeneratedImage, false);
  assert.equal(reportRenderingContract.fontEmbeddingRequiredForPortableDocuments, true);
});

test("device continuity fails closed for revoked and client-safe financial views", () => {
  const base = { deviceId: "d", identityId: "u", deviceClass: "TABLET", enrolled: true, revokedAt: null, lastSyncCursor: null, encryptedCache: true, presentationScope: "CLIENT_SAFE" };
  assert.equal(canResumeOnDevice(base, "CUSTOMER"), true);
  assert.equal(canResumeOnDevice(base, "PAYMENT_STATUS"), false);
  assert.equal(canResumeOnDevice({ ...base, revokedAt: "2026-09-07" }, "CUSTOMER"), false);
  assert.equal(continuityPrinciple.brain, "ONE_BRAIN");
});
