import "server-only";

import { GOOGLE_CALENDAR_READONLY_SCOPE, GOOGLE_TOKEN_ENDPOINT } from "./google";
import { getCalendarOAuthConfig } from "./server";
import { decryptCalendarToken, encryptCalendarToken } from "./token-vault";
import { createClient } from "@/lib/supabase/server";

export async function getGoogleAccessToken() {
  const supabase = await createClient(); const { data: userData } = await supabase.auth.getUser(); if (!userData.user) throw new Error("AUTH_REQUIRED");
  const { data, error } = await supabase.rpc("get_google_calendar_token_ciphertext"); const connection = data?.[0];
  if (error || !connection || connection.status !== "connected" || !connection.encrypted_access_token) throw new Error("GOOGLE_CALENDAR_NOT_CONNECTED");
  if (!connection.token_expires_at || new Date(connection.token_expires_at).getTime() > Date.now() + 60000) return decryptCalendarToken(connection.encrypted_access_token);
  if (!connection.encrypted_refresh_token) { await supabase.rpc("set_calendar_connection_status",{provider_value:"google",status_value:"token_expired",error_code_value:"refresh_token_missing"}); throw new Error("GOOGLE_CALENDAR_TOKEN_EXPIRED"); }
  const refreshToken = decryptCalendarToken(connection.encrypted_refresh_token); const config = getCalendarOAuthConfig();
  const response = await fetch(GOOGLE_TOKEN_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ client_id: config.clientId, client_secret: config.clientSecret, grant_type: "refresh_token", refresh_token: refreshToken }), cache: "no-store", signal: AbortSignal.timeout(15000) });
  if (!response.ok) { await supabase.rpc("set_calendar_connection_status",{provider_value:"google",status_value:"token_expired",error_code_value:"refresh_failed"}); throw new Error("GOOGLE_CALENDAR_REFRESH_FAILED"); } const token = await response.json() as { access_token?: string; expires_in?: number; scope?: string }; if (!token.access_token) throw new Error("GOOGLE_CALENDAR_REFRESH_FAILED");
  const scopes = token.scope?.split(" ").filter(Boolean) ?? connection.scopes ?? [GOOGLE_CALENDAR_READONLY_SCOPE];
  const { error: storeError } = await supabase.rpc("store_google_calendar_connection", { access_token_value: encryptCalendarToken(token.access_token), refresh_token_value: connection.encrypted_refresh_token, scopes_value: scopes, expires_at_value: new Date(Date.now()+(token.expires_in??3600)*1000).toISOString(), account_id_value: null, account_label_value: null });
  if (storeError) throw new Error("GOOGLE_CALENDAR_REFRESH_STORAGE_FAILED"); return token.access_token;
}
