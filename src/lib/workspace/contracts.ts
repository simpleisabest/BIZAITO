export type WorkspaceExecutionStatus = "idle" | "loading" | "success" | "error" | "disabled";
export type PendingWorkspaceResult<T> = Readonly<{ status: "backend_pending"; data?: never; contract: T }>;

export const contentFormats = ["blog", "social", "marketing_copy", "youtube_script", "shorts_script", "product_description", "email", "other"] as const;
export const contentLanguages = ["ko", "en", "ja", "zh"] as const;
export const contentLengths = ["short", "medium", "long"] as const;
export type ContentFormat = (typeof contentFormats)[number];
export type ContentLanguage = (typeof contentLanguages)[number];
export type ContentLength = (typeof contentLengths)[number];
export type ContentGenerationStatus = "processing" | "completed" | "failed";
export type ContentGenerationErrorCode = "AUTH_REQUIRED" | "INVALID_INPUT" | "RATE_LIMITED" | "PROVIDER_ERROR" | "NETWORK_ERROR" | "UNKNOWN_ERROR";

export type ContentGenerateRequest = Readonly<{
  topic: string;
  goal: string;
  audience: string;
  format: ContentFormat;
  tone?: string;
  language?: ContentLanguage;
  keywords?: readonly string[];
  length?: ContentLength;
  idempotencyKey: string;
}>;
export type ContentGenerateResponse = Readonly<{
  id: string;
  title: string;
  content: string;
  format: ContentFormat;
  metadata: Readonly<{ provider: string; model: string; language: ContentLanguage; tone?: string; keywords: readonly string[]; persisted: false }>;
  status: "completed";
  createdAt: string;
}>;
export type ContentGenerationError = Readonly<{ code: ContentGenerationErrorCode; message: string; fields?: Readonly<Record<string, string>> }>;
export type ContentGenerateResult = Readonly<{ ok: true; data: ContentGenerateResponse }> | Readonly<{ ok: false; error: ContentGenerationError }>;
export type ContentInput = ContentGenerateRequest;
export type ContentOutput = ContentGenerateResponse;
export type ShortsInput = Readonly<{ topic: string; duration: number; style: string; platform: string }>;
export type ShortsOutput = Readonly<{ script: string; scenes: readonly string[]; prompts: readonly string[]; status: string }>;
export type MarketingInput = Readonly<{ product: string; target: string; objective: string; channel: string }>;
export type MarketingOutput = Readonly<{ strategy: string; funnel: readonly string[]; copy: readonly string[]; actionItems: readonly string[] }>;
export type AutomationInput = Readonly<{ trigger: string; action: string; destination: string }>;
export type AutomationOutput = Readonly<{ workflow: readonly string[]; validation: string; executionStatus: string }>;
export type DataInput = Readonly<{ datasetReference: string; analysisType: string }>;
export type DataOutput = Readonly<{ summary: string; insights: readonly string[]; structuredResult: Record<string, unknown> }>;
export type BusinessInput = Readonly<{ idea: string; targetCustomer: string; monetization: string }>;
export type BusinessOutput = Readonly<{ businessModel: string; offer: string; funnel: readonly string[]; executionPlan: readonly string[] }>;

export type WorkspaceEngineContracts = Readonly<{
  content: Readonly<{ input: ContentInput; output: ContentOutput }>;
  shorts: Readonly<{ input: ShortsInput; output: ShortsOutput }>;
  marketing: Readonly<{ input: MarketingInput; output: MarketingOutput }>;
  automation: Readonly<{ input: AutomationInput; output: AutomationOutput }>;
  data: Readonly<{ input: DataInput; output: DataOutput }>;
  business: Readonly<{ input: BusinessInput; output: BusinessOutput }>;
}>;
