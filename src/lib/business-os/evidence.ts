export type EvidenceKind = "VERIFIED_FACT" | "CUSTOMER_STATEMENT" | "INTERNAL_DATA" | "EXTERNAL_DATA" | "AI_INFERENCE";

export type EvidenceRecord = Readonly<{
  evidenceId: string;
  kind: EvidenceKind;
  statement: string;
  source: string;
  capturedAt: string;
  version: string;
  confidence: number | null;
  verificationRequired: boolean;
  humanDecision: "PENDING" | "ACCEPTED" | "REJECTED" | "NOT_REQUIRED";
}>;

export function validateEvidence(record: EvidenceRecord): readonly string[] {
  const errors: string[] = [];
  if (!record.statement.trim()) errors.push("STATEMENT_REQUIRED");
  if (!record.source.trim()) errors.push("SOURCE_REQUIRED");
  if (!Number.isFinite(Date.parse(record.capturedAt))) errors.push("TIMESTAMP_INVALID");
  if (record.kind === "AI_INFERENCE") {
    if (record.confidence === null || record.confidence < 0 || record.confidence > 1) errors.push("AI_CONFIDENCE_REQUIRED");
    if (!record.verificationRequired) errors.push("AI_VERIFICATION_REQUIRED");
    if (record.humanDecision === "NOT_REQUIRED") errors.push("AI_HUMAN_DECISION_REQUIRED");
  }
  return errors;
}
