import type { EmailOtpType } from "@supabase/supabase-js";
import { type NextRequest, NextResponse } from "next/server";

import {
  completeSignup,
  getMemberConsentDecision,
  getStoredConsentState,
  prepareAuthenticatedMember,
  verifyProviderIdentity,
} from "@/lib/auth/consent-store";
import { getConsentGatePath } from "@/lib/auth/post-auth-redirect";
import { getSafeNextPath } from "@/lib/auth/safe-redirect";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const origin = getTrustedAppOrigin(request.nextUrl);
  const code = request.nextUrl.searchParams.get("code");
  const tokenHash = request.nextUrl.searchParams.get("token_hash");
  const type = request.nextUrl.searchParams.get("type") as EmailOtpType | null;
  const nextPath = getSafeNextPath(request.nextUrl.searchParams.get("next"));
  const consentParams = parseSignupConsentParams(request.nextUrl.searchParams);

  confirmDiagnostic("hit");
  confirmDiagnostic("query", {
    queryKeys: [...request.nextUrl.searchParams.keys()],
    codePresent: Boolean(code),
    tokenHashPresent: Boolean(tokenHash),
    typePresent: Boolean(type),
    type: classifyOtpType(type),
    nextPresent: request.nextUrl.searchParams.has("next"),
  });

  if (!code && (!tokenHash || type !== "email")) {
    confirmDiagnostic("guard", { verifyOtp: "not_executed", finalRedirect: "verification_failed" });
    return redirectToError(origin, "verification_failed");
  }

  try {
    const supabase = await createClient();
    if (code) {
      const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
      if (exchangeError) {
        confirmDiagnostic("exchange", {
          result: "fail",
          code: exchangeError.code,
          message: exchangeError.message,
          status: exchangeError.status,
        });
        return redirectToError(origin, "verification_failed");
      }
      confirmDiagnostic("exchange", { result: "pass" });
    } else {
      const { error: verifyError } = await supabase.auth.verifyOtp({ token_hash: tokenHash!, type: type! });
      if (verifyError) {
        confirmDiagnostic("verify", {
          result: "fail",
          code: verifyError.code,
          message: verifyError.message,
          status: verifyError.status,
        });
        return redirectToError(origin, "verification_failed");
      }
      confirmDiagnostic("verify", { result: "pass" });
    }
    const { data: sessionData } = await supabase.auth.getSession();
    confirmDiagnostic("session", { created: Boolean(sessionData.session) });

    const { data, error: userError } = await supabase.auth.getUser();

    if (userError || !data.user || !verifyProviderIdentity(data.user, "email")) {
      confirmDiagnostic("user", { verified: false });
      await supabase.auth.signOut();
      return redirectToError(origin, "verification_failed");
    }

    confirmDiagnostic("user", { verified: true });

    const decision = await prepareAuthenticatedMember(supabase, "email");
    if (decision.status === "configuration_error") {
      await supabase.auth.signOut();
      return redirectToError(origin, "consent_storage_required");
    }
    if (decision.status === "restricted") {
      await supabase.auth.signOut();
      return redirectToError(origin, "account_restricted");
    }
    if (decision.status === "active") {
      return NextResponse.redirect(new URL(nextPath, origin));
    }

    if (consentParams.valid && consentParams.requiredAccepted) {
      const consentState = await getStoredConsentState(supabase);
      const canCompleteInitialSignup =
        !consentState.error &&
        consentState.data?.configurationReady === true &&
        consentState.data.accountStatus === "consent_pending" &&
        !consentState.data.reconsentRequired;

      if (canCompleteInitialSignup) {
        const { error: completeError } = await completeSignup(
          supabase,
          "email",
          consentParams.emailAdvertisingAccepted,
          consentParams.smsAdvertisingAccepted,
        );

        if (!completeError) {
          const completedDecision = await getMemberConsentDecision(supabase);
          if (completedDecision.status === "active") {
            return NextResponse.redirect(new URL(nextPath, origin));
          }
        }
      }
    }

    return NextResponse.redirect(
      new URL(
        getConsentGatePath("email", nextPath, {
          requiredAccepted: consentParams.valid && consentParams.requiredAccepted,
          emailAdvertisingAccepted:
            consentParams.valid && consentParams.emailAdvertisingAccepted,
          smsAdvertisingAccepted:
            consentParams.valid && consentParams.smsAdvertisingAccepted,
        }),
        origin,
      ),
    );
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
  confirmDiagnostic("redirect", { finalRedirect: reason });
  const errorUrl = new URL("/auth/error", origin);
  errorUrl.searchParams.set("reason", reason);
  return NextResponse.redirect(errorUrl);
}

function classifyOtpType(type: string | null) {
  return type === "signup" || type === "email" || type === "recovery" ? type : "unknown";
}

function parseSignupConsentParams(searchParams: URLSearchParams) {
  const requiredAccepted = parseConsentFlag(searchParams.get("requiredAccepted"));
  const emailAdvertisingAccepted = parseConsentFlag(searchParams.get("emailAdvertising"));
  const smsAdvertisingAccepted = parseConsentFlag(searchParams.get("smsAdvertising"));

  return {
    valid:
      requiredAccepted !== null &&
      emailAdvertisingAccepted !== null &&
      smsAdvertisingAccepted !== null,
    requiredAccepted: requiredAccepted ?? false,
    emailAdvertisingAccepted: emailAdvertisingAccepted ?? false,
    smsAdvertisingAccepted: smsAdvertisingAccepted ?? false,
  };
}

function parseConsentFlag(value: string | null) {
  if (value === null || value === "0") return false;
  if (value === "1") return true;
  return null;
}

function confirmDiagnostic(event: string, details?: Record<string, unknown>) {
  if (process.env.NODE_ENV === "development") {
    console.info(`[auth/confirm] ${event}${details ? ` ${JSON.stringify(details)}` : ""}`);
  }
}
