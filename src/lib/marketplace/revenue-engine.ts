export type ProductType = "CONTENT" | "EDUCATION" | "MARKETPLACE" | "SUBSCRIPTION";
export type RevenueRole = "HQ" | "CENTER" | "SUPPLIER" | "CREATOR" | "PARTNER";
export type Money = Readonly<{ amount: number; currency: "KRW" }>;
export type RevenuePolicyVersion = Readonly<{
  policyId: string;
  version: number;
  effectiveAt: string;
  contentSplitEligible: boolean;
  roleBasisPoints: Readonly<Partial<Record<RevenueRole, number>>>;
}>;
export type ProductSnapshot = Readonly<{
  productId: string;
  productVersion: number;
  productType: ProductType;
  sellerUserId: string;
  supplierUserId: string | null;
  listPrice: Money;
  vatMode: "INCLUSIVE_10_PERCENT" | "EXEMPT";
  discountAmount: Money;
  costAmount: Money;
  centerEligible: boolean;
  creatorEligible: boolean;
  instructorEligible: boolean;
  effectiveAt: string;
}>;
export type TransactionRevenueSnapshot = Readonly<{
  product: ProductSnapshot;
  policyId: string;
  policyVersion: number;
  grossAmount: Money;
  discountAmount: Money;
  paidAmount: Money;
  vatAmount: Money;
  pgFeeAmount: Money;
  costAmount: Money;
  distributableAmount: Money;
  allocations: ReadonlyArray<Readonly<{ role: RevenueRole; basisPoints: number; amount: Money }>>;
  contentSplitApplied: boolean;
}>;

const assertWon = (value: number, field: string) => {
  if (!Number.isSafeInteger(value) || value < 0) throw new Error(`${field}_INVALID`);
};
const won = (amount: number): Money => ({ amount, currency: "KRW" });

export function calculateRevenueSnapshot(input: {
  product: ProductSnapshot;
  policy: RevenuePolicyVersion;
  pgFeeBasisPoints: number;
}): TransactionRevenueSnapshot {
  const { product, policy } = input;
  assertWon(product.listPrice.amount, "LIST_PRICE");
  assertWon(product.discountAmount.amount, "DISCOUNT");
  assertWon(product.costAmount.amount, "COST");
  if (product.discountAmount.amount > product.listPrice.amount) throw new Error("DISCOUNT_EXCEEDS_PRICE");
  if (!Number.isInteger(input.pgFeeBasisPoints) || input.pgFeeBasisPoints < 0 || input.pgFeeBasisPoints > 10_000) throw new Error("PG_FEE_INVALID");

  const paid = product.listPrice.amount - product.discountAmount.amount;
  const vat = product.vatMode === "INCLUSIVE_10_PERCENT" ? Math.floor(paid / 11) : 0;
  const pgFee = Math.floor((paid * input.pgFeeBasisPoints) / 10_000);
  const distributable = paid - vat - pgFee - product.costAmount.amount;
  if (distributable < 0) throw new Error("NEGATIVE_DISTRIBUTABLE");

  const splitEligible = policy.contentSplitEligible && product.productType !== "SUBSCRIPTION";
  const entries = Object.entries(policy.roleBasisPoints).filter((entry): entry is [RevenueRole, number] => entry[1] !== undefined);
  const total = entries.reduce((sum, [, basisPoints]) => sum + basisPoints, 0);
  if (splitEligible && total !== 10_000) throw new Error("TOTAL_MUST_EQUAL_100_PERCENT");
  if (!splitEligible && entries.some(([, basisPoints]) => basisPoints !== 0)) throw new Error("INELIGIBLE_CONTENT_SPLIT");
  if (entries.some(([, basisPoints]) => !Number.isInteger(basisPoints) || basisPoints < 0 || basisPoints > 10_000)) throw new Error("ROLE_RATE_INVALID");

  const allocations = splitEligible ? entries.map(([role, basisPoints]) => ({ role, basisPoints, amount: won(Math.floor((distributable * basisPoints) / 10_000)) })) : [];
  return Object.freeze({
    product: structuredClone(product), policyId: policy.policyId, policyVersion: policy.version,
    grossAmount: won(product.listPrice.amount), discountAmount: won(product.discountAmount.amount), paidAmount: won(paid),
    vatAmount: won(vat), pgFeeAmount: won(pgFee), costAmount: won(product.costAmount.amount), distributableAmount: won(distributable),
    allocations: Object.freeze(allocations), contentSplitApplied: splitEligible,
  });
}

export function refundRevenueSnapshot(snapshot: TransactionRevenueSnapshot, refundAmount: number) {
  assertWon(refundAmount, "REFUND");
  if (refundAmount > snapshot.paidAmount.amount) throw new Error("REFUND_EXCEEDS_PAYMENT");
  const ratio = snapshot.paidAmount.amount === 0 ? 0 : refundAmount / snapshot.paidAmount.amount;
  return Object.freeze({
    transactionPolicyId: snapshot.policyId,
    transactionPolicyVersion: snapshot.policyVersion,
    refundAmount: won(refundAmount),
    reversalAllocations: snapshot.allocations.map((allocation) => ({ role: allocation.role, amount: won(-Math.floor(allocation.amount.amount * ratio)) })),
    requiresSettlementReview: refundAmount !== snapshot.paidAmount.amount,
  });
}

