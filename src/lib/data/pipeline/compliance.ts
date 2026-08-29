import type { ComplianceSignals, NormalizedDataRecord } from "./types.ts";

const emailPattern = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i;
const phonePattern = /(?:\+?82[- ]?)?0\d{1,2}[- ]?\d{3,4}[- ]?\d{4}/;

export function detectComplianceSignals(record: NormalizedDataRecord): ComplianceSignals {
  const searchable = `${record.title} ${record.description} ${record.organization} ${JSON.stringify(record.metadata)}`;
  const metadataKeys = Object.keys(record.metadata).map((key) => key.toLocaleLowerCase("en"));
  const signals = new Set<ComplianceSignals["detectedSignalTypes"][number]>();
  if (emailPattern.test(searchable)) signals.add("email");
  if (phonePattern.test(searchable)) signals.add("phone");
  if (metadataKeys.some((key) => ["person_name", "personname", "name_of_person"].includes(key))) signals.add("person_name");
  if (metadataKeys.some((key) => ["address", "street_address"].includes(key))) signals.add("address");
  if (metadataKeys.some((key) => ["sns", "sns_identifier", "social_handle"].includes(key))) signals.add("sns_identifier");
  const containsContactData = signals.has("email") || signals.has("phone") || signals.has("sns_identifier");
  const containsPersonalData = signals.size > 0;

  return {
    complianceStatus: containsPersonalData ? "usage_review_required" : "pending_review",
    containsContactData,
    containsPersonalData,
    detectedSignalTypes: [...signals],
    marketingUsageStatus: containsContactData ? "marketing_restricted" : "usage_review_required",
  };
}
