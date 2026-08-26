import { NextRequest, NextResponse } from "next/server";

import { googleCalendarConnector, GOOGLE_CALENDAR_READONLY_SCOPE, GOOGLE_TOKEN_ENDPOINT } from "@/lib/calendar/google";
import { getCalendarOAuthConfig } from "@/lib/calendar/server";
import { encryptCalendarToken } from "@/lib/calendar/token-vault";
import { createClient } from "@/lib/supabase/server";

type TokenResponse = { access_token?: string; expires_in?: number; refresh_token?: string; scope?: string };

export async function GET(request: NextRequest) {
  const requestUrl = request.nextUrl; const origin = requestUrl.origin; const supabase = await createClient(); const { data } = await supabase.auth.getUser();
  if (!data.user) return clearCookies(NextResponse.redirect(new URL("/login?next=%2Fmy", origin)));
  const state = requestUrl.searchParams.get("state"); const expectedState = request.cookies.get("bizaito_calendar_oauth_state")?.value; const verifier = request.cookies.get("bizaito_calendar_pkce")?.value;
  if (requestUrl.searchParams.get("error")) { await supabase.rpc("set_calendar_connection_status",{provider_value:"google",status_value:"permission_required",error_code_value:"oauth_denied"}); return clearCookies(NextResponse.redirect(new URL("/my?calendar_error=permission_denied", origin))); }
  if (!state || !expectedState || state !== expectedState || !verifier) return clearCookies(NextResponse.redirect(new URL("/my?calendar_error=invalid_state", origin)));
  const code = requestUrl.searchParams.get("code"); if (!code) return clearCookies(NextResponse.redirect(new URL("/my?calendar_error=missing_code", origin)));
  try {
    const config = getCalendarOAuthConfig(requestUrl); const tokenResponse = await fetch(GOOGLE_TOKEN_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ client_id: config.clientId, client_secret: config.clientSecret, code, code_verifier: verifier, grant_type: "authorization_code", redirect_uri: config.redirectUri }), cache: "no-store", signal: AbortSignal.timeout(15000) });
    if (!tokenResponse.ok) throw new Error("TOKEN_EXCHANGE_FAILED"); const token = await tokenResponse.json() as TokenResponse; if (!token.access_token) throw new Error("ACCESS_TOKEN_MISSING");
    const scopes = (token.scope ?? GOOGLE_CALENDAR_READONLY_SCOPE).split(" ").filter(Boolean); if (!scopes.includes(GOOGLE_CALENDAR_READONLY_SCOPE)) throw new Error("READ_SCOPE_MISSING");
    const { data: connectionId, error: storeError } = await supabase.rpc("store_google_calendar_connection", { access_token_value: encryptCalendarToken(token.access_token), refresh_token_value: token.refresh_token ? encryptCalendarToken(token.refresh_token) : null, scopes_value: scopes, expires_at_value: new Date(Date.now() + (token.expires_in ?? 3600) * 1000).toISOString(), account_id_value: null, account_label_value: null });
    if (storeError || !connectionId) throw new Error("TOKEN_STORAGE_FAILED");
    const calendars = await googleCalendarConnector.listCalendars(token.access_token); const { error: calendarError } = await supabase.rpc("replace_external_calendars", { connection_id_value: connectionId, calendars_value: calendars }); if (calendarError) throw new Error("CALENDAR_LIST_STORAGE_FAILED");
    return clearCookies(NextResponse.redirect(new URL("/my?calendar=connected", origin)));
  } catch { return clearCookies(NextResponse.redirect(new URL("/my?calendar_error=connection_failed", origin))); }
}

function clearCookies(response: NextResponse) { response.cookies.delete("bizaito_calendar_oauth_state"); response.cookies.delete("bizaito_calendar_pkce"); return response; }
