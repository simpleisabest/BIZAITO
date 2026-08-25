import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const appOrigin = getTrustedAppOrigin(requestUrl);
  const nextPath = getSafeNextPath(requestUrl.searchParams.get("next"));
  const oauthError =
    requestUrl.searchParams.get("error") ?? requestUrl.searchParams.get("error_code");

  if (oauthError) {
    return redirectToAuthError(appOrigin, oauthError === "access_denied" ? "cancelled" : "provider");
  }

  const code = requestUrl.searchParams.get("code");

  if (!code) {
    return redirectToAuthError(appOrigin, "missing_code");
  }

  try {
    const supabase = await createClient();
    const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);

    if (exchangeError) {
      return redirectToAuthError(appOrigin, "exchange_failed");
    }

    const { data, error: userError } = await supabase.auth.getUser();

    if (userError || !data.user) {
      return redirectToAuthError(appOrigin, "verification_failed");
    }

    const hasGoogleIdentity = data.user.identities?.some(
      (identity) => identity.provider === "google",
    );

    if (!hasGoogleIdentity) {
      await supabase.auth.signOut();
      return redirectToAuthError(appOrigin, "provider_mismatch");
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("account_status")
      .eq("id", data.user.id)
      .maybeSingle();

    if (profileError) {
      return redirectToAuthError(appOrigin, "membership_unavailable");
    }

    if (profile?.account_status === "active") {
      return redirectToAuthError(appOrigin, "consent_storage_required");
    }

    const consentUrl = new URL("/signup/consent", appOrigin);
    consentUrl.searchParams.set("provider", "google");
    consentUrl.searchParams.set("next", nextPath);
    return NextResponse.redirect(consentUrl);
  } catch {
    return redirectToAuthError(appOrigin, "configuration");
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

function getSafeNextPath(value: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return "/";
  }

  return value;
}

function redirectToAuthError(origin: string, reason: string) {
  const errorUrl = new URL("/auth/error", origin);
  errorUrl.searchParams.set("reason", reason);
  return NextResponse.redirect(errorUrl);
}
