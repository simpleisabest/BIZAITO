export type WalletOwnerType = "PERSONAL" | "BUSINESS" | "ORGANIZATION_POOL" | "PARTNER_POOL";
export type CreditEntryType = "PURCHASE" | "GRANT" | "USAGE" | "REVERSAL" | "EXPIRY" | "ADJUSTMENT";

export type CreditLedgerEntry = Readonly<{
  id: string;
  walletId: string;
  type: CreditEntryType;
  amount: number;
  occurredAt: string;
  referenceId: string;
  policyVersion: string;
}>;

export type WalletPolicy = Readonly<{
  budgetCap: number | null;
  autoTopUpOptIn: boolean;
  fairUseLimit: number | null;
  lowBalanceThresholds: readonly [50, 20, 10];
}>;

export function calculateCreditBalance(entries: readonly CreditLedgerEntry[]) {
  return entries.reduce((total, entry) => total + entry.amount, 0);
}

export function creditBalanceState(balance: number, referenceBalance: number) {
  if (balance <= 0) return "EXHAUSTED" as const;
  const ratio = referenceBalance > 0 ? (balance / referenceBalance) * 100 : 100;
  if (ratio <= 10) return "LOW_10" as const;
  if (ratio <= 20) return "LOW_20" as const;
  if (ratio <= 50) return "LOW_50" as const;
  return "AVAILABLE" as const;
}

export const creditBusinessRules = Object.freeze({
  subscriptionRevenueOwner: "BIZAITO_PLATFORM",
  topUpRevenueOwner: "BIZAITO_PLATFORM",
  automaticReferralShare: false,
  automaticTopUpShare: false,
  referralPolicy: "ONE_TIME_ACQUISITION_REWARD",
  transactionContributionPolicy: "SEPARATE_REVENUE_SHARE",
  exposePerActionEstimatedCostByDefault: false,
});
