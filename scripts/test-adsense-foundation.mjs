import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolveAdEligibility, validateRevenueContract } from "../src/lib/ads/contracts.ts";

const slot = await readFile("src/components/news/article-ad-slot.tsx", "utf8");
const article = await readFile("src/app/news/[slug]/page.tsx", "utf8");
const config = await readFile("src/lib/ads/config.ts", "utf8");

test("only published policy-approved content can become ad eligible", () => {
  assert.equal(resolveAdEligibility({ contentStatus: "DRAFT", contentType: "NEWS", policyStatus: "ELIGIBLE" }).eligible, false);
  assert.equal(resolveAdEligibility({ contentStatus: "PUBLISHED", contentType: "NEWS", policyStatus: "BLOCKED" }).eligible, false);
  assert.equal(resolveAdEligibility({ contentStatus: "PUBLISHED", contentType: "NEWS", policyStatus: "ELIGIBLE" }).eligible, true);
  assert.equal(resolveAdEligibility({ contentStatus: "PUBLISHED", contentType: "NEWS", policyStatus: "ELIGIBLE", isPreview: true }).eligible, false);
});

test("central ad slots are provider-neutral and writer code cannot configure them", () => {
  assert.match(slot, /AdSlot/); assert.match(slot, /광고/); assert.doesNotMatch(slot, /dangerouslySetInnerHTML|publisher|script src/i);
  assert.match(article, /ArticleAdSlot/); assert.match(article, /ARTICLE_AFTER_INTRO/);
  assert.match(config, /BIZAITO_ADSENSE_PUBLISHER_ID/); assert.doesNotMatch(config, /ca-pub-[0-9]+|data-ad-slot="/);
});

test("revenue contract separates estimated demo from confirmed revenue", () => {
  const record = { articleId: "a", authorId: "r", contentType: "REPORTER_ARTICLE", adProvider: "ADSENSE", adSlot: "ARTICLE_MIDDLE", impressionReference: null, revenueReference: null, period: "2026-08", estimatedRevenue: 0, confirmedRevenue: null, currency: "KRW", dataSource: "DEMO", updatedAt: "2026-08-30" };
  assert.equal(validateRevenueContract(record).valid, true); assert.equal(validateRevenueContract({ ...record, confirmedRevenue: 10 }).valid, false);
});
