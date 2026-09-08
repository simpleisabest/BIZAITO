import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { buildRequiredSimulationMatrix, CREATOR_RATE_MAX, CREATOR_RATE_MIN, CREATOR_RATE_OPTIONS, CREATOR_RATE_STEP, previewCreatorPartnerStrategy, previewHqCenterPolicy, refundAdjustmentStatus, validateAllocation } from "../src/lib/marketplace/revenue-policy.ts";

test("creator strategy stays within the approved foundation range", () => {
  assert.deepEqual([...CREATOR_RATE_OPTIONS], [70, 60, 50, 40, 30, 20]);
  assert.equal(CREATOR_RATE_MIN, 20);
  assert.equal(CREATOR_RATE_MAX, 70);
  assert.equal(CREATOR_RATE_STEP, 10);
});

test("every defined creator and partner preview totals exactly 100 percent", () => {
  for (const rate of CREATOR_RATE_OPTIONS) {
    const result = previewCreatorPartnerStrategy(100_000, rate);
    assert.equal(result.status, "VALID");
    assert.equal(result.totalBasisPoints, 10_000);
    assert.equal(result.allocations.reduce((sum, item) => sum + item.amountWon, 0), 100_000);
  }
});

test("known HQ center-sale example totals exactly 100 percent", () => {
  const result = previewHqCenterPolicy(100_000);
  assert.deepEqual(result.allocations.map((item) => [item.revenueType, item.amountWon]), [["CENTER", 70_000], ["CENTER_INTRODUCER", 10_000], ["HQ", 20_000]]);
  assert.equal(result.status, "VALID");
});

test("invalid totals cannot be saved or published", () => {
  const result = validateAllocation(100_000, [{ revenueType: "CREATOR", basisPoints: 7_000 }, { revenueType: "PARTNER", basisPoints: 4_000 }]);
  assert.equal(result.status, "INVALID");
  assert.equal(result.reason, "TOTAL_MUST_EQUAL_100_PERCENT");
});

test("required 72-case matrix defines only approved combinations and closes all gaps", () => {
  const matrix = buildRequiredSimulationMatrix();
  assert.equal(matrix.length, 72);
  assert.equal(matrix.filter((item) => item.result.status === "VALID").length, 12);
  assert.equal(matrix.filter((item) => item.result.status === "POLICY_GAP").length, 60);
  assert.equal(matrix.some((item) => item.result.status === "INVALID"), false);
});

test("refunds choose append-only reversal or manual paths", () => {
  assert.equal(refundAdjustmentStatus({ payoutCompleted: false, recoverableBalance: false, partialRefund: false }), "REVERSED_BEFORE_PAYOUT");
  assert.equal(refundAdjustmentStatus({ payoutCompleted: true, recoverableBalance: true, partialRefund: false }), "RECOVERY_REQUIRED");
  assert.equal(refundAdjustmentStatus({ payoutCompleted: true, recoverableBalance: false, partialRefund: false }), "OFFSET_PENDING");
  assert.equal(refundAdjustmentStatus({ payoutCompleted: false, recoverableBalance: false, partialRefund: true }), "MANUAL_REVIEW");
});

test("market UI separates Creator Profile from product-level sales strategy and keeps financial execution disabled", async () => {
  const [page, component] = await Promise.all([
    readFile(new URL("../src/app/market/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../src/components/marketplace/creator-rate-strategy.tsx", import.meta.url), "utf8"),
  ]);
  assert.match(page, /데이터 부족/);
  assert.match(page, /disabled/);
  assert.match(page, /HELP/);
  assert.match(page, /판매전략은 상품별로 설정합니다/);
  assert.match(page, /상품이 없는 제작자에게 Creator Rate/);
  assert.doesNotMatch(page, /CreatorRateStrategy/);
  assert.match(component, /grid-cols-2/);
  assert.match(component, /TOTAL/);
  assert.doesNotMatch(`${page}\n${component}`, /가짜|매출 증가 보장|자동 게시/);
});

test("proposal separates revenue types and protects immutable snapshots", async () => {
  const [sql, rollback, security] = await Promise.all([
    readFile(new URL("../supabase/proposals/20260902090000_create_marketplace_revenue_foundation.sql", import.meta.url), "utf8"),
    readFile(new URL("../supabase/proposals/20260902090000_create_marketplace_revenue_foundation.rollback.sql", import.meta.url), "utf8"),
    readFile(new URL("../supabase/proposals/20260902090000_create_marketplace_revenue_foundation.security.md", import.meta.url), "utf8"),
  ]);
  for (const type of ["REFERRAL", "PARTNER", "CREATOR", "CENTER", "CENTER_INTRODUCER", "HQ"]) assert.match(sql, new RegExp(type));
  assert.match(sql, /10_000|10000/);
  assert.match(sql, /enable row level security/);
  assert.match(sql, /revoke all/i);
  assert.doesNotMatch(sql, /grant\s+(insert|update|delete).*transaction_snapshot/i);
  assert.match(rollback, /refuse|abort|raise exception/i);
  assert.match(security, /POLICY GAP|POLICY_GAP/);
});

test("admin foundation shows no fake marketplace outcomes or financial controls", async () => {
  const page = await readFile(new URL("../src/app/admin-preview/marketplace-revenue/page.tsx", import.meta.url), "utf8");
  for (const label of ["Revenue Policies", "Creator Rates", "Partner Rates", "Transactions", "Settlements", "Refund Adjustments"]) assert.match(page, new RegExp(label));
  assert.match(page, /데이터 부족/);
  assert.match(page, /disabled/);
  assert.doesNotMatch(page, /insert\(|update\(|delete\(|rpc\(/);
});
