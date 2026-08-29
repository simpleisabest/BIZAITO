import "server-only";

import { cache } from "react";
import type { User } from "@supabase/supabase-js";

import { signupProviders, type SignupProvider } from "@/lib/auth/consent-flow";
import { getMemberConsentDecision, verifyProviderIdentity } from "@/lib/auth/consent-store";
import { createClient } from "@/lib/supabase/server";

export type CurrentMemberAccess =
  | Readonly<{ status: "unauthenticated" }>
  | Readonly<{
      status: "active" | "consent_required" | "restricted" | "configuration_error";
      user: User;
      provider?: SignupProvider;
    }>;

export const getCurrentMemberAccess = cache(async (): Promise<CurrentMemberAccess> => {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return { status: "unauthenticated" };

  const decision = await getMemberConsentDecision(supabase);
  return {
    status: decision.status,
    user: data.user,
    provider: inferSignupProvider(data.user),
  };
});

function inferSignupProvider(user: User): SignupProvider | undefined {
  const metadataProvider = normalizeProvider(user.app_metadata.provider);
  if (metadataProvider && verifyProviderIdentity(user, metadataProvider)) {
    return metadataProvider;
  }

  return signupProviders.find((provider) => verifyProviderIdentity(user, provider));
}

function normalizeProvider(value: unknown): SignupProvider | undefined {
  if (value === "custom:naver") return "naver";
  return typeof value === "string" && signupProviders.includes(value as SignupProvider)
    ? (value as SignupProvider)
    : undefined;
}
