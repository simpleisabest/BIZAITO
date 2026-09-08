import assert from "node:assert/strict";
import test from "node:test";
import { calculateRevenueSnapshot, refundRevenueSnapshot } from "../src/lib/marketplace/revenue-engine.ts";

const product = (type, overrides = {}) => ({
  productId: `product-${type}`, productVersion: 1, productType: type, sellerUserId: "seller-a", supplierUserId: null,
  listPrice: { amount: 110_000, currency: "KRW" }, vatMode: "INCLUSIVE_10_PERCENT", discountAmount: { amount: 0, currency: "KRW" },
  costAmount: { amount: 0, currency: "KRW" }, centerEligible: false, creatorEligible: true, instructorEligible: type === "EDUCATION", effectiveAt: "2026-09-02T00:00:00Z", ...overrides,
});
const policy = (overrides = {}) => ({ policyId: "policy-content", version: 1, effectiveAt: "2026-09-02T00:00:00Z", contentSplitEligible: true, roleBasisPoints: { HQ: 3_000, CREATOR: 7_000 }, ...overrides });

for (const type of ["CONTENT", "EDUCATION", "MARKETPLACE"]) test(`${type} applies an approved content split`, () => {
  const result = calculateRevenueSnapshot({ product: product(type), policy: policy(), pgFeeBasisPoints: 300 });
  assert.equal(result.contentSplitApplied, true); assert.equal(result.allocations.reduce((sum, item) => sum + item.basisPoints, 0), 10_000);
});

test("subscription fee never enters content revenue split", () => {
  const result = calculateRevenueSnapshot({ product: product("SUBSCRIPTION"), policy: policy({ contentSplitEligible: false, roleBasisPoints: {} }), pgFeeBasisPoints: 300 });
  assert.equal(result.contentSplitApplied, false); assert.deepEqual(result.allocations, []);
  assert.throws(() => calculateRevenueSnapshot({ product: product("SUBSCRIPTION"), policy: policy(), pgFeeBasisPoints: 300 }), /INELIGIBLE_CONTENT_SPLIT/);
});

test("discount, inclusive VAT and PG fee are explicit", () => {
  const result = calculateRevenueSnapshot({ product: product("CONTENT", { discountAmount: { amount: 10_000, currency: "KRW" } }), policy: policy(), pgFeeBasisPoints: 300 });
  assert.equal(result.paidAmount.amount, 100_000); assert.equal(result.vatAmount.amount, 9_090); assert.equal(result.pgFeeAmount.amount, 3_000);
});

test("cost reduces the distributable basis", () => {
  const result = calculateRevenueSnapshot({ product: product("CONTENT", { costAmount: { amount: 7_000, currency: "KRW" } }), policy: policy(), pgFeeBasisPoints: 0 });
  assert.equal(result.distributableAmount.amount, 93_000);
});

test("center and supplier participation require a complete 100 percent policy", () => {
  const result = calculateRevenueSnapshot({ product: product("EDUCATION", { centerEligible: true, supplierUserId: "supplier-a" }), policy: policy({ roleBasisPoints: { HQ: 2_000, CENTER: 4_000, SUPPLIER: 4_000 } }), pgFeeBasisPoints: 0 });
  assert.deepEqual(result.allocations.map((item) => item.role), ["HQ", "CENTER", "SUPPLIER"]);
});

test("refund creates reversals without rewriting the transaction snapshot", () => {
  const snapshot = calculateRevenueSnapshot({ product: product("MARKETPLACE"), policy: policy(), pgFeeBasisPoints: 0 });
  const before = JSON.stringify(snapshot); const refund = refundRevenueSnapshot(snapshot, 55_000);
  assert.equal(JSON.stringify(snapshot), before); assert.equal(refund.requiresSettlementReview, true); assert.ok(refund.reversalAllocations.every((item) => item.amount.amount <= 0));
});

test("later policy changes cannot recalculate an existing transaction", () => {
  const first = calculateRevenueSnapshot({ product: product("CONTENT"), policy: policy(), pgFeeBasisPoints: 0 });
  const second = calculateRevenueSnapshot({ product: product("CONTENT"), policy: policy({ version: 2, roleBasisPoints: { HQ: 5_000, CREATOR: 5_000 } }), pgFeeBasisPoints: 0 });
  assert.equal(first.policyVersion, 1); assert.equal(first.allocations[0].basisPoints, 3_000); assert.equal(second.policyVersion, 2); assert.equal(second.allocations[0].basisPoints, 5_000);
});
