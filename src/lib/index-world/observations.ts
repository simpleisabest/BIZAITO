import type { ProvenanceContract } from "./provenance.ts";
import type { QualityAssessment } from "./quality.ts";
import { canPublishQuality } from "./quality.ts";
export type ObservationContract = Readonly<{ observationId: string; regionId: string; indicatorId: string; referenceTime: string; value: number | null; nullReason: string | null; unitCode: string; provenance: ProvenanceContract; version: string; quality: QualityAssessment; supersedesObservationId: string | null }>;

export function validateObservation(observation: ObservationContract) {
  const errors: string[] = [];
  if (!observation.observationId || !observation.regionId || !observation.indicatorId) errors.push("OBSERVATION_IDENTITY_REQUIRED");
  if (observation.value === null && !observation.nullReason) errors.push("NULL_REASON_REQUIRED");
  if (observation.value !== null && observation.nullReason) errors.push("NULL_REASON_WITH_VALUE");
  if (observation.unitCode !== observation.provenance.unitCode) errors.push("UNIT_MISMATCH");
  return { valid: errors.length === 0, publishable: errors.length === 0 && canPublishQuality(observation.quality), errors } as const;
}
