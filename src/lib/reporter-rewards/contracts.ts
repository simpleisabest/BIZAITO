import type { ReporterGrade } from "./policy.ts";

export type ReporterRewardAudit = Readonly<{ reporterId: string; period: string; grade: ReporterGrade; gradeMultiplierBps: number; performanceScore: number; weightedScoreBps: bigint; rewardPoolMinor: bigint; calculatedRewardMinor: bigint; policyVersion: string; calculatedAt: string; approvedAt: string | null; approvedBy: string | null; paymentStatus: "NOT_REQUESTED" | "PENDING_APPROVAL" | "APPROVED" | "PAID"; evidenceReference: string | null; revisionOf: string | null }>;
export type ReporterRewardLedger = Readonly<{ articleId: string | null; reporterId: string; period: string; entryType: "ADSENSE_ESTIMATED" | "ADSENSE_CONFIRMED" | "GENERAL_REVENUE" | "REPORTER_REWARD_POOL" | "REPORTER_REWARD_CALCULATED" | "REPORTER_REWARD_APPROVED" | "REPORTER_REWARD_PAID"; amountMinor: bigint; currency: string; policyVersion: string; status: "DEMO" | "PENDING_APPROVAL" | "CONFIRMED" | "PAID"; evidenceReference: string | null; createdAt: string }>;
export interface AdPlatformRevenueAdapter { readonly provider: "ADSENSE" | "ADSENSE_FOR_PLATFORMS"; getConfirmedRevenue(period: string): Promise<never>; }
export interface ReporterRewardPolicy { calculate(input: unknown): ReporterRewardAudit; }
export interface RevenueShareAuthorization { isEnabled(): false; reason(): "GOOGLE_APPROVAL_REQUIRED" | "AFP_NOT_CONNECTED"; }
export interface GoogleApprovalEvidence { readonly present: false; readonly reference: null; }

export function canOverrideReward(input: Readonly<{ actorIsAuthorizedAdmin: boolean; reason: string; approvalReference: string | null }>) { return input.actorIsAuthorizedAdmin && input.reason.trim().length > 0 && Boolean(input.approvalReference); }
