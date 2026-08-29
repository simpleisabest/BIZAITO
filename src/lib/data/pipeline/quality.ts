import type { DataSourceDefinition, NormalizedDataRecord, QualityResult } from "./types.ts";

export function evaluateQuality(record: NormalizedDataRecord, source: DataSourceDefinition): QualityResult {
  const completeness = [record.title, record.description, record.organization, record.country, record.language]
    .filter((value) => value.trim().length > 0).length;
  const sourceReviewed = Boolean(source.lastVerifiedAt && source.collectionStatus === "approved");
  return {
    qualityScore: Math.min(100, completeness * 12 + (record.website ? 10 : 0) + (sourceReviewed ? 20 : 0)),
    qualityStatus: sourceReviewed ? "reviewed" : "unverified",
  };
}
