import test from "node:test";
import assert from "node:assert/strict";
import { articlePipelineStages, sourceGate, factGate, searchGate, nextPipelineStage, translationSelection, adEligibilityForArticle, rewardStatus, canReporterPublish } from "../src/lib/news/pipeline.ts";
import { readFile } from "node:fs/promises";

test("article state machine prevents skipped stages and reporter publishing", () => {
  assert.equal(articlePipelineStages.length, 15); assert.equal(nextPipelineStage("REPORTER_DRAFT", true).stage, "SOURCE_CHECK"); assert.equal(nextPipelineStage("REPORTER_DRAFT", false).allowed, false); assert.equal(canReporterPublish(), false);
});
test("source, fact and search gates are explicit", () => {
  assert.equal(sourceGate("SOURCE_VERIFIED", [{ label: "Official", url: "https://example.com" }]), true); assert.equal(factGate("FACT_PASS", false), true); assert.equal(factGate("FACT_PASS", true), false); assert.equal(searchGate({ title: "T", description: "D", h1: "H", canonical: "https://x", author: "A", reviewer: "R", sources: 1, answerBlock: true, relatedEntity: true }), "SEARCH_PASS"); assert.equal(searchGate({ title: "", description: "D", h1: "H", canonical: "x", author: "A", reviewer: null, sources: 0, answerBlock: false, relatedEntity: false }), "SEARCH_BLOCKED");
});
test("translation, ads and rewards stay gated", () => {
  assert.equal(translationSelection({ eligible: true, priority: "HIGH", targetLocales: ["en"] }).selected, true); assert.equal(adEligibilityForArticle({ articleId: "a", authorId: "x", reporterId: "r", centerId: null, contentStatus: "DRAFT", adEligible: true, adPolicyStatus: "ELIGIBLE" }), "NOT_ELIGIBLE"); assert.equal(rewardStatus({ approved: false, quality: { duplicate: false, thinContent: false, keywordStuffing: false, fakeSource: false, fakeStatistic: false, aiSpam: false, policyViolation: false, correctionFrequency: 0 } }), "REWARD_HOLD");
});
test("operations and reporter previews are present and protected", async () => {
  const admin = await readFile("src/app/admin-preview/news-operations/page.tsx", "utf8"); const reporter = await readFile("src/app/my/reporter/page.tsx", "utf8"); assert.match(admin, /NEWS OPERATIONS CONTROL/); assert.match(admin, /Correction Required/); assert.match(reporter, /requireMemberSession/); assert.match(reporter, /REVIEW_REQUIRED/);
});
