import type { EvidenceRecord } from "./evidence";

export type ConsultationStage = "PREPARATION" | "ACTIVE" | "REVIEW" | "ENDED" | "FOLLOW_UP";

export type ConsultationCase = Readonly<{
  caseId: string;
  organizationId: string;
  customerId: string;
  professionalId: string;
  consentReference: string;
  stage: ConsultationStage;
  customerStatements: readonly EvidenceRecord[];
  verifiedFacts: readonly EvidenceRecord[];
  aiInferences: readonly EvidenceRecord[];
  needs: readonly string[];
  opportunityIds: readonly string[];
  nextBestActions: readonly string[];
  followUpTaskIds: readonly string[];
}>;

export function validateConsultationCase(value: ConsultationCase) {
  const errors: string[] = [];
  if (!value.consentReference) errors.push("CONSENT_REFERENCE_REQUIRED");
  if (value.verifiedFacts.some((item) => item.kind !== "VERIFIED_FACT")) errors.push("FACT_BUCKET_KIND_MISMATCH");
  if (value.aiInferences.some((item) => item.kind !== "AI_INFERENCE" || !item.verificationRequired)) errors.push("INFERENCE_BUCKET_KIND_MISMATCH");
  return errors;
}
