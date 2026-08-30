import type { Locale } from "../i18n/config.ts";
import { articleAdCandidate, type ArticleMonetizationLink } from "../ads/contracts.ts";
import { qualityProtection } from "../reporter-rewards/policy.ts";

export const articlePipelineStages = ["REPORTER_DRAFT", "SOURCE_CHECK", "FACT_CHECK", "DUPLICATE_CHECK", "SEO_AEO_GEO_CHECK", "EDITOR_REVIEW", "APPROVED", "ORIGINAL_PUBLISHED", "TRANSLATION_SELECTION", "TRANSLATION", "TRANSLATION_REVIEW", "GLOBAL_PUBLISHED", "AD_ELIGIBILITY", "PERFORMANCE_TRACKING", "REPORTER_REWARD"] as const;
export type ArticlePipelineStage = (typeof articlePipelineStages)[number];
export const sourceStatuses = ["SOURCE_REQUIRED", "SOURCE_SUBMITTED", "SOURCE_VERIFIED", "SOURCE_REJECTED"] as const;
export type SourceStatus = (typeof sourceStatuses)[number];
export const factStatuses = ["FACT_PENDING", "FACT_PASS", "FACT_REVIEW_REQUIRED", "FACT_FAIL"] as const;
export type FactStatus = (typeof factStatuses)[number];
export const duplicateDecisions = ["PASS", "UPDATE_EXISTING", "MERGE_RECOMMENDED", "DIFFERENTIATE", "DO_NOT_PUBLISH"] as const;
export type DuplicateDecision = (typeof duplicateDecisions)[number];
export const searchGateDecisions = ["SEARCH_PASS", "SEARCH_REVIEW", "SEARCH_BLOCKED"] as const;
export type SearchGateDecision = (typeof searchGateDecisions)[number];

export type ReporterArticleDraft = Readonly<{ articleId: string; reporterId: string; centerId: string | null; headline: string; summary: string; body: string; category: string; tags: readonly string[]; originalLocale: Locale; sources: readonly { label: string; url: string }[]; createdAt: string; updatedAt: string }>;
export type ArticleAuditEvent = Readonly<{ eventType: "ARTICLE_CREATED" | "SOURCE_VERIFIED" | "FACT_REVIEWED" | "SEARCH_REVIEWED" | "EDITOR_APPROVED" | "ARTICLE_PUBLISHED" | "TRANSLATION_APPROVED" | "GLOBAL_PUBLISHED" | "AD_ELIGIBILITY_CHANGED" | "REWARD_CALCULATED" | "CORRECTION_CREATED"; actor: string; occurredAt: string; cause: string; status: string; evidenceReference: string | null; policyVersion: string }>;
export type CorrectionRecord = Readonly<{ reason: string; beforeVersion: number; afterVersion: number; correctedAt: string; correctedBy: string; status: "CORRECTION_REQUIRED" | "EDITOR_REVIEW" | "CORRECTED" | "REPUBLISHED" }>;

export function nextPipelineStage(current: ArticlePipelineStage, gatePassed: boolean) {
  if (!gatePassed) return { stage: current, allowed: false } as const;
  const index = articlePipelineStages.indexOf(current); const next = articlePipelineStages[index + 1];
  return next ? { stage: next, allowed: true } as const : { stage: current, allowed: false } as const;
}
export function sourceGate(status: SourceStatus, sources: ReporterArticleDraft["sources"]) { return status === "SOURCE_VERIFIED" && sources.length > 0; }
export function factGate(status: FactStatus, highRisk = false) { return status === "FACT_PASS" && !highRisk; }
export function searchGate(input: Readonly<{ title: string; description: string; h1: string; canonical: string; author: string; reviewer: string | null; sources: number; answerBlock: boolean; relatedEntity: boolean }>): SearchGateDecision { if (!input.title || !input.description || !input.h1 || !input.canonical || !input.author || input.sources < 1) return "SEARCH_BLOCKED"; if (!input.reviewer || !input.answerBlock || !input.relatedEntity) return "SEARCH_REVIEW"; return "SEARCH_PASS"; }
export function translationSelection(input: Readonly<{ eligible: boolean; priority: "LOW" | "NORMAL" | "HIGH"; targetLocales: readonly Locale[] }>) { return input.eligible && input.targetLocales.length > 0 ? { selected: true, priority: input.priority, targetLocales: input.targetLocales } : { selected: false, priority: input.priority, targetLocales: [] as Locale[] }; }
export function adEligibilityForArticle(link: ArticleMonetizationLink) { return articleAdCandidate(link) ? "ELIGIBLE" as const : link.contentStatus === "PUBLISHED" ? "REVIEW_REQUIRED" as const : "NOT_ELIGIBLE" as const; }
export function rewardStatus(input: Readonly<{ quality: Parameters<typeof qualityProtection>[0]; approved: boolean }>) { const protection = qualityProtection(input.quality); return !input.approved || protection.rewardHold ? "REWARD_HOLD" as const : "READY_FOR_CALCULATION" as const; }
export function canReporterPublish() { return false as const; }
