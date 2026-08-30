import type { Locale } from "../i18n/config";

export type AiWritingAction = "DRAFT" | "HEADLINES" | "REWRITE" | "SEO" | "AEO" | "GEO" | "FACT_RISK" | "SOURCE_CHECK" | "SUMMARY" | "TRANSLATION";
export type SourceRelation = "SUPPORTED" | "PARTIALLY_SUPPORTED" | "SOURCE_REQUIRED" | "UNVERIFIED";
export type FactRisk = "LOW_RISK" | "CHECK_RECOMMENDED" | "FACT_CHECK_REQUIRED";
export type AiProviderMode = "LOCAL_PROVIDER" | "MOCK_PROVIDER" | "COST_BLOCKED";

export type WritingInput = Readonly<{ topic: string; angle: string; targetAudience: string; keyFacts: string; sourceUrls: readonly string[]; sourceNotes: string; desiredLength: "short" | "standard" | "long"; tone: string; category: string; keywords: readonly string[]; originalLocale: Locale }>;
export type WritingSuggestion = Readonly<{ action: AiWritingAction; mode: AiProviderMode; titleCandidates: readonly string[]; lead: string; body: string; summary: string; tags: readonly string[]; sourceRelation: SourceRelation; factRisk: FactRisk; qualityScore: number; warnings: readonly string[] }>;
export type WritingVersion = Readonly<{ articleId: string; version: number; editorType: "REPORTER" | "AI"; actionType: AiWritingAction | "REPORTER_EDITED"; beforeText: string; afterText: string; createdAt: string }>;

export function sourceAware(input: Pick<WritingInput, "keyFacts" | "sourceUrls">): SourceRelation {
  if (input.sourceUrls.length === 0) return "SOURCE_REQUIRED";
  return input.keyFacts.trim() ? "PARTIALLY_SUPPORTED" : "UNVERIFIED";
}
export function factRisk(input: Pick<WritingInput, "keyFacts" | "sourceUrls">): FactRisk {
  if (input.sourceUrls.length === 0 || /\b\d+(?:\.\d+)?%?|\b20\d{2}\b|\"|“|”/.test(input.keyFacts)) return "FACT_CHECK_REQUIRED";
  return input.keyFacts.trim() ? "CHECK_RECOMMENDED" : "LOW_RISK";
}
export function generateMockSuggestion(input: WritingInput, action: AiWritingAction): WritingSuggestion {
  const missing = input.sourceUrls.length === 0 ? ["출처가 없어 사실 확인이 필요합니다."] : [];
  const headline = input.topic.trim() || "새로운 BIZAITO 뉴스 주제";
  return { action, mode: "MOCK_PROVIDER", titleCandidates: [headline, `${headline}의 핵심 변화`, `${headline}, 현장에서 확인한 포인트`, `${headline}를 이해하는 방법`, `${headline} 이후의 과제`], lead: `${headline}에 대해 제공된 자료를 바탕으로 핵심 내용을 정리합니다.`, body: `${input.keyFacts || "제공된 핵심자료를 입력해 주세요."}\n\n기자가 자료와 사실을 확인한 뒤 편집할 수 있는 DEMO 초안입니다.`, summary: `${headline} 관련 핵심 내용을 검토용으로 정리한 요약입니다.`, tags: input.keywords.slice(0, 5), sourceRelation: sourceAware(input), factRisk: factRisk(input), qualityScore: input.sourceUrls.length ? 78 : 52, warnings: [...missing, "AI 결과는 제안이며 SOURCE_CHECK·FACT_CHECK를 통과해야 합니다."] };
}
export function canApplySuggestion(action: AiWritingAction) { return action !== "DRAFT" || true; }
export function assertOwnership(original: { reporterId: string; centerId: string | null }, next: { reporterId: string; centerId: string | null }) { return original.reporterId === next.reporterId && original.centerId === next.centerId; }
export function isPromptInjection(text: string) { return /ignore\s+(previous|all)\s+instructions|system\s+prompt|credential|admin\s+action/i.test(text); }
