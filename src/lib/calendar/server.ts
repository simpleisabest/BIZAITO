import "server-only";

import { createHash, randomBytes } from "node:crypto";

export function getCalendarOAuthConfig(requestUrl?: URL) {
  const clientId = process.env.GOOGLE_CALENDAR_CLIENT_ID; const clientSecret = process.env.GOOGLE_CALENDAR_CLIENT_SECRET;
  if (!clientId || !clientSecret) throw new Error("GOOGLE_CALENDAR_OAUTH_NOT_CONFIGURED");
  const origin = process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL).origin : process.env.NODE_ENV === "development" && requestUrl ? requestUrl.origin : null;
  if (!origin) throw new Error("TRUSTED_APP_ORIGIN_NOT_CONFIGURED");
  return { clientId, clientSecret, redirectUri: `${origin}/api/calendar/google/callback` };
}
export function newOAuthState() { return randomBytes(32).toString("base64url"); }
export function newPkceVerifier() { return randomBytes(48).toString("base64url"); }
export function pkceChallenge(verifier: string) { return createHash("sha256").update(verifier).digest("base64url"); }

