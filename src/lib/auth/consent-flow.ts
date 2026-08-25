export const socialSignupProviders = ["google", "kakao", "naver", "apple"] as const;

export type SocialSignupProvider = (typeof socialSignupProviders)[number];

export type ConsentFlowState =
  | "AUTH_REQUIRED"
  | "CONSENT_PENDING"
  | "ACTIVE_MEMBER"
  | "PROVIDER_LINK_READY";

export type ConsentFlowInput = {
  providerVerified: boolean;
  existingMember: boolean;
  requiredConsentCurrent: boolean;
  reconsentRequired: boolean;
  context: "signup" | "provider_link";
};

export function resolveConsentFlowState({
  providerVerified,
  existingMember,
  requiredConsentCurrent,
  reconsentRequired,
  context,
}: ConsentFlowInput): ConsentFlowState {
  if (!providerVerified) {
    return "AUTH_REQUIRED";
  }

  const needsConsent = !requiredConsentCurrent || reconsentRequired;

  if (context === "provider_link" && existingMember && !needsConsent) {
    return "PROVIDER_LINK_READY";
  }

  if (existingMember && !needsConsent) {
    return "ACTIVE_MEMBER";
  }

  return "CONSENT_PENDING";
}

export function isSocialSignupProvider(value: string | undefined): value is SocialSignupProvider {
  return socialSignupProviders.some((provider) => provider === value);
}
