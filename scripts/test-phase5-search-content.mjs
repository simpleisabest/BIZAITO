import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { contentStatusLabel, isIndexablePath, reporterWorkflow, canPublish, freshnessState } from "../src/lib/seo/editorial.ts";
import { duplicateRecommendation, validateNewsArticle } from "../src/lib/seo/contracts.ts";
import { breadcrumbSchema, newsArticleSchema } from "../src/lib/seo/structured-data.ts";

const robots = await readFile("src/app/robots.ts", "utf8");
const indexability = await readFile("src/config/seo-indexability.ts", "utf8");
const sitemap = await readFile("src/app/sitemap.ts", "utf8");
const articlePage = await readFile("src/app/news/[slug]/page.tsx", "utf8");

test("public/private indexability policy is explicit", () => {
  assert.equal(isIndexablePath("/news"), true); assert.equal(isIndexablePath("/admin-preview"), false); assert.equal(isIndexablePath("/my/profile"), false);
  assert.match(robots, /robotsDisallowedPrefixes/);
  for (const prefix of ["/admin-preview", "/challenge-preview", "/member-preview"]) assert.match(indexability, new RegExp(prefix));
  assert.match(sitemap, /getIndexableRoutes/);
});

test("news article contract requires verified facts for publish", () => {
  const base = { articleId: "a", slug: "a", headline: "A", summary: "S", title: "A", description: "S", category: "NEWS", tags: [], sources: [], factCheckStatus: "VERIFIED", contentStatus: "PUBLISHED", primaryTopic: "A", primaryKeyword: "A", secondaryTopics: [], searchIntent: "INFORMATIONAL", targetAudience: "all", contentType: "NEWS", canonicalUrl: "https://bizaito.com/news/a", author: "Editor", reviewer: "Editor", publishedAt: null, updatedAt: null, reviewedAt: null, relatedEntities: [], relatedArticles: [], featuredImage: null, imageAlt: null };
  assert.equal(validateNewsArticle(base).valid, true); assert.equal(validateNewsArticle({ ...base, factCheckStatus: "NOT_STARTED" }).valid, false);
  assert.equal(canPublish({ ...base, contentStatus: "APPROVED" }), true); assert.equal(contentStatusLabel("PUBLISHED", "VERIFIED"), "PUBLISHED_VERIFIED");
});

test("structured data matches visible article entities", () => {
  assert.equal(newsArticleSchema({ headline: "A", summary: "S", author: "Editor", reviewer: null, publishedAt: null, updatedAt: null, canonicalUrl: "https://bizaito.com/news/a", featuredImage: null })["@type"], "NewsArticle");
  assert.equal(breadcrumbSchema([{ name: "NEWS", url: "https://bizaito.com/news" }])["@type"], "BreadcrumbList"); assert.match(articlePage, /newsArticleSchema/); assert.match(articlePage, /breadcrumbSchema/);
});

test("reporter workflow and freshness controls remain human-gated", () => {
  assert.deepEqual(reporterWorkflow.slice(0, 4), ["REPORTER_DRAFT", "FORMAT_CHECK", "SOURCE_CHECK", "DUPLICATE_CHECK"]);
  assert.equal(freshnessState("2020-01-01T00:00:00.000Z", Date.parse("2021-01-01T00:00:00.000Z")), "OUTDATED");
  assert.equal(duplicateRecommendation({ duplicateTitle: true, sameIntent: true, similarTopic: true }), "UPDATE_EXISTING");
});
