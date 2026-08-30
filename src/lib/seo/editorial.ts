import type { ContentStatus, FactCheckStatus, NewsArticleContract } from "./contracts.ts";

export type ReporterProfile = Readonly<{ slug: string; name: string; profile: string; expertise: readonly string[]; coverageArea: readonly string[]; verificationStatus: "PENDING" | "VERIFIED" | "SUSPENDED"; authorPage: string }>;
export const reporterWorkflow = ["REPORTER_DRAFT", "FORMAT_CHECK", "SOURCE_CHECK", "DUPLICATE_CHECK", "FACT_CHECK", "SEO_AEO_GEO_CHECK", "EDITOR_REVIEW", "APPROVED", "PUBLISH"] as const;
export type ReporterWorkflowStep = (typeof reporterWorkflow)[number];
export type ContentQualityScore = Readonly<{ originality: number; topicCoverage: number; searchIntentMatch: number; answerQuality: number; sourceQuality: number; freshness: number; readability: number; internalLinking: number; metadata: number; structuredData: number; duplicateRisk: number; spamRisk: number }>;

export function scoreContent(input: ContentQualityScore) {
  const positive = [input.originality, input.topicCoverage, input.searchIntentMatch, input.answerQuality, input.sourceQuality, input.freshness, input.readability, input.internalLinking, input.metadata, input.structuredData];
  return Math.round(positive.reduce((sum, value) => sum + Math.max(0, Math.min(100, value)), 0) / positive.length - (input.duplicateRisk + input.spamRisk) / 4);
}

export function canPublish(article: Pick<NewsArticleContract, "contentStatus" | "factCheckStatus" | "author" | "headline">) {
  return Boolean(article.author && article.headline && article.contentStatus === "APPROVED" && article.factCheckStatus === "VERIFIED");
}

export function freshnessState(updatedAt: string | null, now = Date.now()) {
  if (!updatedAt) return "REVIEW_REQUIRED" as const;
  return now - new Date(updatedAt).getTime() > 1000 * 60 * 60 * 24 * 180 ? "OUTDATED" as const : "CURRENT" as const;
}

export type SearchAdminFinding = Readonly<{ kind: "MISSING_METADATA" | "BROKEN_INTERNAL_LINK" | "DUPLICATE_TITLE" | "CANONICAL_ERROR" | "SCHEMA_ERROR" | "OUTDATED_ARTICLE" | "AWAITING_REVIEW" | "CORRECTION_REQUIRED"; reference: string }>;

export const nonIndexablePrefixes = ["/admin", "/admin-preview", "/center-preview", "/challenge-preview", "/my", "/auth", "/login", "/signup", "/api"] as const;
export function isIndexablePath(pathname: string) { return !nonIndexablePrefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)); }

export function contentStatusLabel(status: ContentStatus, factCheck: FactCheckStatus) { return status === "PUBLISHED" && factCheck === "VERIFIED" ? "PUBLISHED_VERIFIED" : `${status}_${factCheck}`; }
