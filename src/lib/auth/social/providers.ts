import type { Provider, SupabaseClient } from "@supabase/supabase-js";

import type { SocialSignupProvider } from "@/lib/auth/consent-flow";

type SocialProviderConfig = Readonly<{
  authProvider: Provider;
  identityProvider: string;
  label: string;
  scopes?: string;
}>;

export const socialProviderConfig = {
  google: {
    authProvider: "google",
    identityProvider: "google",
    label: "Google",
    scopes: "openid email profile",
  },
  kakao: {
    authProvider: "kakao",
    identityProvider: "kakao",
    label: "Kakao",
  },
  naver: {
    authProvider: "custom:naver",
    identityProvider: "custom:naver",
    label: "Naver",
  },
  apple: {
    authProvider: "apple",
    identityProvider: "apple",
    label: "Apple",
  },
} as const satisfies Record<SocialSignupProvider, SocialProviderConfig>;

export function hasProviderIdentity(
  identities: ReadonlyArray<{ provider?: string }> | undefined,
  provider: SocialSignupProvider,
) {
  const expectedProvider = socialProviderConfig[provider].identityProvider;
  return identities?.some((identity) => identity.provider === expectedProvider) ?? false;
}

export async function startSocialOAuth(
  supabase: SupabaseClient,
  provider: SocialSignupProvider,
  redirectTo: string,
) {
  if (provider === "naver" && typeof window !== "undefined") {
    const url = new URL("/auth/naver/start", window.location.origin);
    url.searchParams.set("next", redirectTo ? new URL(redirectTo).searchParams.get("next") ?? "/" : "/");
    window.location.assign(url.toString());
    return { data: { provider: "naver" }, error: null };
  }

  const config: SocialProviderConfig = socialProviderConfig[provider];

  return supabase.auth.signInWithOAuth({
    provider: config.authProvider,
    options: {
      redirectTo,
      ...(config.scopes ? { scopes: config.scopes } : {}),
    },
  });
}
