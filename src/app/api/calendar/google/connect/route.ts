import { NextResponse } from "next/server";

import { GOOGLE_AUTHORIZATION_ENDPOINT, GOOGLE_CALENDAR_READONLY_SCOPE } from "@/lib/calendar/google";
import { getCalendarOAuthConfig, newOAuthState, newPkceVerifier, pkceChallenge } from "@/lib/calendar/server";
import { calendarTokenVaultConfigured } from "@/lib/calendar/token-vault";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url); const supabase = await createClient(); const { data } = await supabase.auth.getUser();
  if (!data.user) return NextResponse.redirect(new URL("/login?next=%2Fmy", requestUrl.origin));
  try {
    if (!calendarTokenVaultConfigured()) throw new Error("TOKEN_VAULT_NOT_CONFIGURED");
    const config = getCalendarOAuthConfig(requestUrl); const state = newOAuthState(); const verifier = newPkceVerifier();
    const authorizationUrl = new URL(GOOGLE_AUTHORIZATION_ENDPOINT);
    authorizationUrl.searchParams.set("client_id", config.clientId); authorizationUrl.searchParams.set("redirect_uri", config.redirectUri);
    authorizationUrl.searchParams.set("response_type", "code"); authorizationUrl.searchParams.set("scope", GOOGLE_CALENDAR_READONLY_SCOPE);
    authorizationUrl.searchParams.set("access_type", "offline"); authorizationUrl.searchParams.set("include_granted_scopes", "true"); authorizationUrl.searchParams.set("prompt", "consent");
    authorizationUrl.searchParams.set("state", state); authorizationUrl.searchParams.set("code_challenge", pkceChallenge(verifier)); authorizationUrl.searchParams.set("code_challenge_method", "S256");
    const response = NextResponse.redirect(authorizationUrl); const cookieOptions = { httpOnly: true, maxAge: 600, path: "/api/calendar/google", sameSite: "lax" as const, secure: process.env.NODE_ENV === "production" };
    response.cookies.set("bizaito_calendar_oauth_state", state, cookieOptions); response.cookies.set("bizaito_calendar_pkce", verifier, cookieOptions); return response;
  } catch { return NextResponse.redirect(new URL("/my?calendar_error=external_config_required", requestUrl.origin)); }
}

