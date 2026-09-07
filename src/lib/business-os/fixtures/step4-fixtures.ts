import type { EvidenceRecord } from "../evidence.ts";
import type { Step4ExecutionContext, Step4Input } from "../adapters/types.ts";
import { step4ActionIds } from "../contracts/step4-contracts.ts";

export const step4FixtureEvidence: readonly EvidenceRecord[] = Object.freeze([
  {
    evidenceId: "evidence:business-profile:v1",
    kind: "VERIFIED_FACT",
    statement: "The fixture business requested a review of its repeat-purchase process.",
    source: "BIZAITO_LOCAL_FIXTURE",
    capturedAt: "2026-09-07T00:00:00.000Z",
    version: "v1",
    confidence: 1,
    verificationRequired: false,
    humanDecision: "ACCEPTED",
  },
]);

export const step4FixtureContext: Step4ExecutionContext = Object.freeze({
  identityId: "fixture:user:1",
  organizationId: "fixture:organization:1",
  roles: ["MEMBER", "BUSINESS", "PROFESSIONAL", "PARTNER", "ADMIN"] as const,
  subscriptionActive: true,
  capabilities: step4ActionIds.map((id) => `action:${id}`),
  professionalLicense: { verified: true, territories: ["KR"] as const },
  country: "KR",
  contractActive: true,
  creditStatus: "AVAILABLE",
  approvals: [...step4ActionIds],
});

export const step4FixtureInput: Step4Input = Object.freeze({
  organizationId: "fixture:organization:1",
  referenceId: "fixture:business:1",
  businessName: "BIZAITO Fixture Business",
  command: "근거를 분석하고 다음 영업 실행을 제안해 주세요",
  consentReference: "fixture:consent:v1",
  territory: "KR",
  professionalId: "fixture:professional:1",
  amount: 110_000,
  currency: "KRW",
  evidence: step4FixtureEvidence,
});
