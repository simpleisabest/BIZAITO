export const dataQualityStatuses = ["VERIFIED", "PROVISIONAL", "STALE", "REVIEW_REQUIRED", "SOURCE_ERROR"] as const;
export type DataQualityStatus = (typeof dataQualityStatuses)[number];
export type QualityAssessment = Readonly<{ status: DataQualityStatus; checkedAt: string; checks: readonly string[]; issues: readonly string[] }>;
export function canPublishQuality(quality: QualityAssessment) { return quality.status === "VERIFIED" || quality.status === "PROVISIONAL"; }
