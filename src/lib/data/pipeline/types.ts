export type PipelineCategory =
  | "company"
  | "product"
  | "service"
  | "professional"
  | "public"
  | "market"
  | "ai_it"
  | "marketing";

export type CollectionStatus = "draft" | "review_required" | "approved" | "paused" | "blocked";
export type ComplianceStatus = "pending_review" | "usage_review_required" | "cleared" | "restricted";
export type MarketingUsageStatus = "collected" | "verified" | "usage_review_required" | "marketing_allowed" | "marketing_restricted";
export type QualityStatus = "verified" | "reviewed" | "unverified" | "outdated";

export type DataSourceDefinition = Readonly<{
  adapterKey: string;
  apiUrl: string | null;
  collectionMethod: string;
  collectionStatus: CollectionStatus;
  country: string;
  id: string;
  isActive: boolean;
  language: string;
  lastCollectedAt: string | null;
  lastVerifiedAt: string | null;
  licenseType: string;
  licenseUrl: string | null;
  name: string;
  provider: string;
  sourceType: string;
  sourceUrl: string;
  usageRights: string;
}>;

export type AdapterRecord<TPayload extends Record<string, unknown> = Record<string, unknown>> = Readonly<{
  externalId: string | null;
  payload: TPayload;
  sourceUpdatedAt: string | null;
}>;

export type RawDataRecord<TPayload extends Record<string, unknown> = Record<string, unknown>> = AdapterRecord<TPayload> & Readonly<{
  collectedAt: string;
  contentHash: string;
  sourceId: string;
}>;

export type NormalizedDataRecord = Readonly<{
  country: string;
  dataType: string;
  description: string;
  language: string;
  metadata: Readonly<Record<string, unknown>>;
  normalizedAt: string;
  organization: string;
  region: string;
  sourceId: string;
  sourceRecordId: string;
  title: string;
  website: string | null;
}>;

export type ClassificationResult = Readonly<{
  classifiedAt: string;
  classificationConfidence: number;
  classificationMethod: "deterministic_rules_v1";
  decision: "auto_verified_candidate" | "auto_classified" | "review_required";
  primaryCategory: PipelineCategory;
  secondaryCategories: readonly PipelineCategory[];
  tags: readonly string[];
}>;

export type ComplianceSignals = Readonly<{
  complianceStatus: ComplianceStatus;
  containsContactData: boolean;
  containsPersonalData: boolean;
  detectedSignalTypes: readonly ("address" | "email" | "person_name" | "phone" | "sns_identifier")[];
  marketingUsageStatus: MarketingUsageStatus;
}>;

export type QualityResult = Readonly<{
  qualityScore: number | null;
  qualityStatus: QualityStatus;
}>;

export type DatasetCandidate = Readonly<{
  classification: ClassificationResult;
  compliance: ComplianceSignals;
  normalized: NormalizedDataRecord;
  publicationStatus: "draft";
  quality: QualityResult;
  raw: RawDataRecord;
}>;

export interface DataSourceAdapter<TPayload extends Record<string, unknown>> {
  readonly source: DataSourceDefinition;
  fetch(): Promise<readonly AdapterRecord<TPayload>[]>;
  normalize(record: RawDataRecord<TPayload>): NormalizedDataRecord;
  validate(record: AdapterRecord<TPayload>): readonly string[];
}
