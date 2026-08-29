import { NextResponse } from "next/server";

import { exchangeNaverCode, fetchNaverProfile } from "@/lib/auth/naver/adapter";

export async function GET(request: Request) {
  const url = new URL(request.url);
  if (process.env.NODE_ENV === "development") console.info("[auth/naver/callback] hit");
  const cookie = request.headers.get("cookie")?.match(/(?:^|;\s*)bizaito_naver_oauth=([^;]+)/)?.[1];
  const stateCookie = cookie ? JSON.parse(decodeURIComponent(cookie)) as { state: string; next?: string } : undefined;
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  logCallbackDiagnostic({
    queryKeys: [...url.searchParams.keys()],
    codePresent: Boolean(code),
    statePresent: Boolean(state),
    errorPresent: url.searchParams.has("error"),
    errorDescriptionPresent: url.searchParams.has("error_description"),
    cookieStatePresent: Boolean(stateCookie?.state),
  });
  if (!stateCookie || !code || !state || state !== stateCookie.state) {
    logCallbackDiagnostic({ firstBranch: "state_or_code_guard", firstReturn: "redirect:invalid_state" });
    return redirectError(url.origin, "invalid_state");
  }

  try {
    const redirectUri = new URL("/auth/naver/callback", url.origin).toString();
    logCallbackDiagnostic({ firstBranch: "token_exchange", tokenRequest: "executed" });
    const tokens = await exchangeNaverCode(code, state, redirectUri);
    const profile = await fetchNaverProfile(tokens.access_token);
    // A standard OAuth2 access token cannot be exchanged for a Supabase
    // session without a supported Auth identity/session endpoint. Keep the
    // normalized profile server-side until that official linking path exists.
    void profile;
    return redirectError(url.origin, "session_linking_required");
    /*
    await supabase.auth.updateUser({ data: { provider_user_id: profile.providerUserId, display_name: profile.displayName, nickname: profile.nickname, avatar_url: profile.avatarUrl } });
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return redirectError(url.origin, "verification_failed");
    try { await recordMemberActivity(supabase, "login", `login:${userData.user.id}:${Date.now()}`, "auth", { provider: "naver" }); } catch {}
    const { error: beginError } = await beginSignup(supabase, "naver");
    const consentState = await getStoredConsentState(supabase);
    if (beginError || consentState.error || !consentState.data?.configurationReady) return redirectError(url.origin, "consent_storage_required");
    const next = stateCookie.next ?? "/";
    if (consentState.data.accountStatus === "active" && consentState.data.requiredConsentCurrent && !consentState.data.reconsentRequired) return NextResponse.redirect(new URL(next, url.origin));
    const consentUrl = new URL("/signup/consent", url.origin);
    consentUrl.searchParams.set("provider", "naver");
    consentUrl.searchParams.set("next", next);
    return NextResponse.redirect(consentUrl);
    */
  } catch {
    return redirectError(url.origin, "provider_failed");
  }
}

function redirectError(origin: string, reason: string) {
  logCallbackDiagnostic({ finalErrorReason: reason });
  const response = NextResponse.redirect(new URL(`/auth/error?reason=${reason}`, origin));
  response.cookies.delete("bizaito_naver_oauth");
  return response;
}

function logCallbackDiagnostic(details: Record<string, unknown>) {
  if (process.env.NODE_ENV === "development") {
    console.info(`[auth/naver/callback] diagnostic ${JSON.stringify(details)}`);
  }
}
