import type { EmailOtpType } from "@supabase/supabase-js";
import { type NextRequest, NextResponse } from "next/server";

import { beginSignup, getStoredConsentState, verifyProviderIdentity } from "@/lib/auth/consent-store";
import { getSafeNextPath } from "@/lib/auth/safe-redirect";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const origin = getTrustedAppOrigin(request.nextUrl);
  const tokenHash = request.nextUrl.searchParams.get("token_hash");
  const type = request.nextUrl.searchParams.get("type") as EmailOtpType | null;
  const nextPath = getSafeNextPath(request.nextUrl.searchParams.get("next"));

  if (!tokenHash || type !== "email") {
    return redirectToError(origin, "verification_failed");
  }

  try {
    const supabase = await createClient();
    const { error: verifyError } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });

    if (verifyError) {
      return redirectToError(origin, "verification_failed");
    }

    const { data, error: userError } = await supabase.auth.getUser();

    if (userError || !data.user || !verifyProviderIdentity(data.user, "email")) {
      await supabase.auth.signOut();
      return redirectToError(origin, "verification_failed");
    }

    const { error: beginError } = await beginSignup(supabase, "email");
    const consentState = await getStoredConsentState(supabase);

    if (beginError || consentState.error || !consentState.data?.configurationReady) {
      await supabase.auth.signOut();
      return redirectToError(origin, "consent_storage_required");
    }

    if (
      consentState.data.accountStatus === "active" &&
      consentState.data.requiredConsentCurrent &&
      !consentState.data.reconsentRequired
    ) {
      return NextResponse.redirect(new URL(nextPath, origin));
    }

    const consentUrl = new URL("/signup/consent", origin);
    consentUrl.searchParams.set("provider", "email");
    consentUrl.searchParams.set("next", nextPath);
    return NextResponse.redirect(consentUrl);
  } catch {
    return redirectToError(origin, "configuration");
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

function redirectToError(origin: string, reason: string) {
  const errorUrl = new URL("/auth/error", origin);
  errorUrl.searchParams.set("reason", reason);
  return NextResponse.redirect(errorUrl);
}
