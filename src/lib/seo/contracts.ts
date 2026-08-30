export const searchIntents = ["INFORMATIONAL", "NAVIGATIONAL", "COMMERCIAL", "TRANSACTIONAL", "COMPARISON", "HOW_TO", "QUESTION", "LOCAL"] as const;
export type SearchIntent = (typeof searchIntents)[number];
export const contentStatuses = ["DRAFT", "AI_REVIEW", "EDITOR_REVIEW", "APPROVED", "PUBLISHED", "UPDATED", "CORRECTION_REQUIRED", "ARCHIVED"] as const;
export type ContentStatus = (typeof contentStatuses)[number];
export const factCheckStatuses = ["NOT_STARTED", "IN_REVIEW", "VERIFIED", "CORRECTION_REQUIRED"] as const;
export type FactCheckStatus = (typeof factCheckStatuses)[number];

export type ContentMetadataContract = Readonly<{
  primaryTopic: string;
  primaryKeyword: string;
  secondaryTopics: readonly string[];
  searchIntent: SearchIntent;
  targetAudience: string;
  contentType: "ARTICLE" | "NEWS" | "GUIDE" | "PROFILE" | "HUB";
  canonicalUrl: string;
  title: string;
  description: string;
  author: string;
  reviewer: string | null;
  publishedAt: string | null;
  updatedAt: string | null;
  reviewedAt: string | null;
}>;

export type NewsArticleContract = ContentMetadataContract & Readonly<{
  articleId: string;
  slug: string;
  headline: string;
  summary: string;
  category: string;
  tags: readonly string[];
  sources: readonly { label: string; url: string }[];
  factCheckStatus: FactCheckStatus;
  contentStatus: ContentStatus;
  relatedEntities: readonly string[];
  relatedArticles: readonly string[];
  featuredImage: string | null;
  imageAlt: string | null;
}>;

export function validateNewsArticle(article: NewsArticleContract) {
  const errors: string[] = [];
  if (!article.articleId || !article.slug || !article.headline || !article.summary) errors.push("identity and summary are required");
  if (!article.author || !article.category || !article.primaryTopic || !article.searchIntent) errors.push("authority metadata is required");
  if (article.contentStatus === "PUBLISHED" && article.factCheckStatus !== "VERIFIED") errors.push("published articles require verified facts");
  if (article.sources.some((source) => !/^https?:\/\//i.test(source.url))) errors.push("sources must be absolute http(s) URLs");
  return { valid: errors.length === 0, errors } as const;
}

export function duplicateRecommendation(input: Readonly<{ duplicateTitle: boolean; sameIntent: boolean; similarTopic: boolean }>) {
  if (input.duplicateTitle || (input.sameIntent && input.similarTopic)) return "UPDATE_EXISTING" as const;
  if (input.similarTopic) return "DIFFERENTIATE" as const;
  return "PUBLISH" as const;
}

export function sanitizeInternalHtml(input: string) {
  return input.replace(/<\/?(script|style|iframe|object|embed)[^>]*>/gi, "").replace(/\son\w+\s*=\s*(["']).*?\1/gi, "");
}
