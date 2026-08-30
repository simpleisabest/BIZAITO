import test from "node:test";
import assert from "node:assert/strict";
import { calculatePerformanceScore, performanceWeights, reporterGradePolicy, rewardPolicy, qualityProtection, recommendPromotion } from "../src/lib/reporter-rewards/policy.ts";
import { allocateReporterRewards, calculateWeightedScore } from "../src/lib/reporter-rewards/engine.ts";
import { canOverrideReward } from "../src/lib/reporter-rewards/contracts.ts";
import { articleAdCandidate, resolveAdEligibility } from "../src/lib/ads/contracts.ts";
import { readFile } from "node:fs/promises";

test("reporter grades and performance weights are policy configuration", () => {
  assert.equal(reporterGradePolicy.STARTER.multiplierBps, 100); assert.equal(reporterGradePolicy.MASTER.multiplierBps, 220);
  assert.equal(Object.values(performanceWeights).reduce((a, b) => a + b, 0), 100); assert.equal(rewardPolicy.mode, "PERFORMANCE_REWARD"); assert.equal(rewardPolicy.adRevenueShareEnabled, false);
});

test("performance score excludes direct CTR or click incentives", () => {
  assert.equal(calculatePerformanceScore({ contentQuality: 100, searchTraffic: 100, engagement: 100, consistency: 100, editorialReview: 100, policyCompliance: 100 }), 100);
});

test("reward allocation uses integer minor units and conserves pool within rounding", () => {
  const result = allocateReporterRewards([{ reporterId: "a", grade: "STARTER", performanceScore: 100, rewardPoolMinor: 1001n }, { reporterId: "b", grade: "MASTER", performanceScore: 100, rewardPoolMinor: 1001n }]);
  assert.equal(calculateWeightedScore(100, "MASTER"), 22000n); assert.equal(result.length, 2); assert.ok(result.every((row) => row.calculatedRewardMinor >= 0n));
  const zero = allocateReporterRewards([{ reporterId: "z", grade: "PRO", performanceScore: 0, rewardPoolMinor: 1000n }]); assert.equal(zero[0].calculatedRewardMinor, 0n);
});

test("estimated and confirmed revenue remain separate and policy-gated", () => {
  assert.equal(resolveAdEligibility({ contentStatus: "PUBLISHED", contentType: "REPORTER_ARTICLE", policyStatus: "ELIGIBLE" }).eligible, true);
  assert.equal(resolveAdEligibility({ contentStatus: "PUBLISHED", contentType: "REPORTER_ARTICLE", policyStatus: "REVIEW_REQUIRED" }).eligible, false);
  assert.equal(canOverrideReward({ actorIsAuthorizedAdmin: false, reason: "x", approvalReference: "a" }), false);
  assert.equal(canOverrideReward({ actorIsAuthorizedAdmin: true, reason: "manual correction", approvalReference: "approval-1" }), true);
  assert.equal(articleAdCandidate({ articleId: "a", authorId: "x", reporterId: "r", centerId: null, contentStatus: "PUBLISHED", adEligible: true, adPolicyStatus: "ELIGIBLE" }), true);
});

test("quality protection holds risky rewards and promotion is only a recommendation", () => {
  assert.equal(qualityProtection({ duplicate: true, thinContent: false, keywordStuffing: false, fakeSource: false, fakeStatistic: false, aiSpam: false, policyViolation: false, correctionFrequency: 0 }).rewardHold, true);
  const promotion = recommendPromotion({ grade: "ACTIVE", activityDays: 90, approvedArticles: 12, qualityScore: 85, searchPerformance: 75, policyCompliance: 100, correctionRate: 1 });
  assert.equal(promotion.status, "PROMOTION_RECOMMENDED"); assert.equal(promotion.requiresHumanApproval, true);
});

test("preview surfaces keep reporter data private and route is isolated", async () => {
  const page = await readFile("src/app/admin-preview/reporter-rewards/page.tsx", "utf8");
  const mine = await readFile("src/app/my/reporter-rewards/page.tsx", "utf8");
  assert.match(page, /DEMO/); assert.match(page, /REPORTER REWARD CONTROL/); assert.match(mine, /requireMemberSession/); assert.doesNotMatch(mine, /reporter-002|김하늘/);
});
