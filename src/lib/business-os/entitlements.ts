import type { ActorRole } from "./contracts";

export type SubscriptionPlan = "MEMBER" | "BUSINESS" | "PROFESSIONAL" | "PARTNER";
export type EntitlementDecision = "ALLOW" | "DENY" | "REVIEW_REQUIRED";
export type EntitlementCapability = "FEATURE" | "AGENT" | "DATA" | "API" | "EXPORT";

export type EntitlementContext = Readonly<{
  identityId: string | null;
  organizationId: string | null;
  roles: readonly ActorRole[];
  subscription: Readonly<{ plan: SubscriptionPlan; active: boolean }> | null;
  professionalLicense: Readonly<{ verified: boolean; validUntil: string | null; allowedActions: readonly string[] }> | null;
  country: string;
  contractActive: boolean;
  creditStatus: "AVAILABLE" | "LOW" | "EXHAUSTED" | "NOT_REQUIRED";
}>;

export type EntitlementRequest = Readonly<{
  capability: EntitlementCapability;
  action: string;
  organizationId: string | null;
  minimumPlan?: SubscriptionPlan;
  requiresProfessionalLicense?: boolean;
  requiresCredit?: boolean;
  allowedCountries?: readonly string[];
}>;

export type EntitlementResult = Readonly<{
  decision: EntitlementDecision;
  reasons: readonly string[];
  evaluatedLocally: true;
}>;

const planRank: Record<SubscriptionPlan, number> = { MEMBER: 0, BUSINESS: 1, PROFESSIONAL: 1, PARTNER: 1 };

export function evaluateEntitlement(context: EntitlementContext, request: EntitlementRequest): EntitlementResult {
  const reasons: string[] = [];
  if (!context.identityId) reasons.push("IDENTITY_REQUIRED");
  if (request.organizationId && context.organizationId !== request.organizationId) reasons.push("TENANT_SCOPE_MISMATCH");
  if (request.minimumPlan && (!context.subscription?.active || planRank[context.subscription.plan] < planRank[request.minimumPlan])) reasons.push("SUBSCRIPTION_REQUIRED");
  if (request.requiresCredit && context.creditStatus === "EXHAUSTED") reasons.push("INSUFFICIENT_CREDIT");
  if (request.allowedCountries && !request.allowedCountries.includes(context.country)) reasons.push("COUNTRY_REVIEW_REQUIRED");
  if (request.requiresProfessionalLicense) {
    const license = context.professionalLicense;
    if (!license?.verified || !license.allowedActions.includes(request.action)) reasons.push("PROFESSIONAL_LICENSE_REQUIRED");
    if (license?.validUntil && Date.parse(license.validUntil) < Date.now()) reasons.push("PROFESSIONAL_LICENSE_EXPIRED");
  }
  if (request.capability === "EXPORT" && !context.contractActive) reasons.push("ACTIVE_CONTRACT_REQUIRED");
  if (reasons.includes("COUNTRY_REVIEW_REQUIRED")) return { decision: "REVIEW_REQUIRED", reasons, evaluatedLocally: true };
  return { decision: reasons.length ? "DENY" : "ALLOW", reasons, evaluatedLocally: true };
}
