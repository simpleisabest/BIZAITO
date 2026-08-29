import { NextResponse } from "next/server";

import {
  isSocialSignupProvider,
  type SocialSignupProvider,
} from "@/lib/auth/consent-flow";
import {
  prepareAuthenticatedMember,
  verifyProviderIdentity,
} from "@/lib/auth/consent-store";
import { getConsentGatePath } from "@/lib/auth/post-auth-redirect";
import { getSafeNextPath } from "@/lib/auth/safe-redirect";
import { socialProviderConfig } from "@/lib/auth/social/providers";
import { recordMemberActivity } from "@/lib/member/activity";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const appOrigin = getTrustedAppOrigin(requestUrl);
  const nextPath = getSafeNextPath(requestUrl.searchParams.get("next"));
  const providerParam = requestUrl.searchParams.get("provider") ?? undefined;
  const explicitProvider = isSocialSignupProvider(providerParam) ? providerParam : undefined;
  const oauthError =
    requestUrl.searchParams.get("error") ?? requestUrl.searchParams.get("error_code");

  if (oauthError) {
    logAuthDiagnostic("provider_error", {
      provider: explicitProvider ?? providerParam ?? "unknown",
      error: oauthError,
      errorDescription: requestUrl.searchParams.get("error_description"),
    });
    return redirectToAuthError(appOrigin, oauthError === "access_denied" ? "cancelled" : "provider");
  }

  // `provider` is included by the current social buttons, but older Google
  // redirects did not include it. Keep the callback backward compatible and
  // infer the provider from the verified Auth identity after code exchange.
  if (providerParam && !explicitProvider) {
    return redirectToAuthError(appOrigin, "provider_mismatch");
  }

  const code = requestUrl.searchParams.get("code");

  if (!code) {
    return redirectToAuthError(appOrigin, "missing_code");
  }

  try {
    const supabase = await createClient();
    const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);

    if (exchangeError) {
      logAuthDiagnostic("exchange_error", {
        provider: explicitProvider ?? providerParam ?? "unknown",
        code: exchangeError.code,
        message: exchangeError.message,
        status: exchangeError.status,
      });
      return redirectToAuthError(appOrigin, "exchange_failed");
    }

    const { data, error: userError } = await supabase.auth.getUser();

    if (userError || !data.user) {
      logAuthDiagnostic("user_verification_error", {
        provider: explicitProvider ?? providerParam ?? "unknown",
        code: userError?.code,
        message: userError?.message,
        status: userError?.status,
      });
      await supabase.auth.signOut();
      return redirectToAuthError(appOrigin, "verification_failed");
    }

    const requestedProvider = explicitProvider ?? inferSocialProvider(data.user);

    if (!requestedProvider || !verifyProviderIdentity(data.user, requestedProvider)) {
      await supabase.auth.signOut();
      return redirectToAuthError(appOrigin, "provider_mismatch");
    }

    try {
      await recordMemberActivity(
        supabase,
        "login",
        `login:${data.user.id}:${Date.now()}`,
        "auth",
        { provider: requestedProvider },
      );
    } catch {
      // Activity logging must not block a successful authentication callback.
    }

    const decision = await prepareAuthenticatedMember(supabase, requestedProvider);
    if (decision.status === "configuration_error") {
      await supabase.auth.signOut();
      return redirectToAuthError(appOrigin, "consent_storage_required");
    }
    if (decision.status === "restricted") {
      await supabase.auth.signOut();
      return redirectToAuthError(appOrigin, "account_restricted");
    }
    if (decision.status === "active") {
      return NextResponse.redirect(new URL(nextPath, appOrigin));
    }

    return NextResponse.redirect(
      new URL(getConsentGatePath(requestedProvider, nextPath), appOrigin),
    );
  } catch {
    logAuthDiagnostic("callback_configuration_error", {
      provider: explicitProvider ?? providerParam ?? "unknown",
    });
    return redirectToAuthError(appOrigin, "configuration");
  }
}

function logAuthDiagnostic(event: string, details: Record<string, unknown>) {
  if (process.env.NODE_ENV === "development") {
    // Next's dev logger can serialize a second object argument as `{}`. Emit
    // a bounded JSON string so OAuth error fields remain inspectable without
    // ever logging authorization codes, tokens, or secrets.
    console.warn(`[auth/callback] ${event} ${JSON.stringify(details)}`);
  }
}

function getTrustedAppOrigin(requestUrl: URL) {
  const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;

  if (configuredSiteUrl) {
    return new URL(configuredSiteUrl).origin;
  }

  if (process.env.NODE_ENV === "development") {
    return requestUrl.origin;
  }

  throw new Error("NEXT_PUBLIC_SITE_URL must be configured in production.");
}

function redirectToAuthError(origin: string, reason: string) {
  const errorUrl = new URL("/auth/error", origin);
  errorUrl.searchParams.set("reason", reason);
  return NextResponse.redirect(errorUrl);
}

function inferSocialProvider(user: {
  identities?: ReadonlyArray<{ provider?: string }>;
}): SocialSignupProvider | undefined {
  const matches = (Object.keys(socialProviderConfig) as SocialSignupProvider[]).filter(
    (provider) =>
      user.identities?.some(
        (identity) => identity.provider === socialProviderConfig[provider].identityProvider,
      ) ?? false,
  );

  return matches.length === 1 ? matches[0] : undefined;
}
