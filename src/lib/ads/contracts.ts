export const adSlots = ["NEWS_TOP", "NEWS_FEED_MIDDLE", "ARTICLE_TOP", "ARTICLE_30", "ARTICLE_70", "ARTICLE_END", "ARTICLE_AFTER_INTRO", "ARTICLE_MIDDLE", "ARTICLE_AFTER_CONTENT", "ARTICLE_RELATED_CONTENT"] as const;
export type AdSlot = (typeof adSlots)[number];
export const adStatuses = ["ELIGIBLE", "REVIEW_REQUIRED", "BLOCKED", "DISABLED"] as const;
export type AdStatus = (typeof adStatuses)[number];
export type AdEligibilityInput = Readonly<{ contentStatus: string; contentType: string; policyStatus: AdStatus; isPreview?: boolean }>;

export function resolveAdEligibility(input: AdEligibilityInput) {
  if (input.isPreview || input.contentStatus !== "PUBLISHED") return { eligible: false, status: "DISABLED" as const, reason: "content_not_published" };
  if (input.contentType !== "NEWS" && input.contentType !== "REPORTER_ARTICLE") return { eligible: false, status: "DISABLED" as const, reason: "content_type_not_supported" };
  if (input.policyStatus !== "ELIGIBLE") return { eligible: false, status: input.policyStatus, reason: "policy_gate" };
  return { eligible: true, status: "ELIGIBLE" as const, reason: "published_policy_approved" };
}

export type ArticleMonetizationLink = Readonly<{ articleId: string; authorId: string | null; reporterId: string | null; centerId: string | null; contentStatus: string; adEligible: boolean; adPolicyStatus: AdStatus }>;
export function articleAdCandidate(link: ArticleMonetizationLink) { return link.contentStatus === "PUBLISHED" && link.adEligible && link.adPolicyStatus === "ELIGIBLE"; }
export type AdRevenueContract = Readonly<{ articleId: string; authorId: string | null; contentType: "NEWS" | "REPORTER_ARTICLE"; adProvider: "ADSENSE"; adSlot: AdSlot; impressionReference: string | null; revenueReference: string | null; period: string; estimatedRevenue: number; confirmedRevenue: number | null; currency: string; dataSource: "DEMO" | "ADSENSE_REPORT"; updatedAt: string }>;
export type RevenueAttributionContract = Readonly<{ articleId: string; authorId: string; policyVersion: string; hqShare: number | null; reporterShare: number | null; taxWithholding: number | null; adjustment: number | null; confirmedRevenue: number | null }>;

export function validateRevenueContract(record: AdRevenueContract) {
  const errors: string[] = [];
  if (!record.articleId || !record.period || !record.currency) errors.push("identity fields required");
  if (record.estimatedRevenue < 0 || (record.confirmedRevenue !== null && record.confirmedRevenue < 0)) errors.push("revenue cannot be negative");
  if (record.dataSource === "DEMO" && record.confirmedRevenue !== null) errors.push("demo revenue cannot be confirmed");
  return { valid: errors.length === 0, errors } as const;
}
