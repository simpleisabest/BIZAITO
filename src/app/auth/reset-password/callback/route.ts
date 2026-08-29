import { NextResponse } from "next/server";

import {
  createPasswordRecoveryMarker,
  passwordRecoveryCookieName,
  passwordRecoveryCookieOptions,
} from "@/lib/auth/password-recovery";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const origin = getTrustedAppOrigin(requestUrl);
  const code = requestUrl.searchParams.get("code");

  if (!code) return redirectToResetPage(origin, "invalid_link");

  try {
    const supabase = await createClient();
    const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
    if (exchangeError) return redirectToResetPage(origin, "invalid_link");

    const { data, error: userError } = await supabase.auth.getUser();
    if (userError || !data.user) return redirectToResetPage(origin, "invalid_session");

    const response = NextResponse.redirect(new URL("/auth/reset-password", origin));
    response.cookies.set(
      passwordRecoveryCookieName,
      createPasswordRecoveryMarker(data.user.id),
      passwordRecoveryCookieOptions,
    );
    return response;
  } catch {
    return redirectToResetPage(origin, "network");
  }
}

function getTrustedAppOrigin(requestUrl: URL) {
  const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (configuredSiteUrl) return new URL(configuredSiteUrl).origin;
  if (process.env.NODE_ENV === "development") return requestUrl.origin;
  throw new Error("NEXT_PUBLIC_SITE_URL must be configured in production.");
}

function redirectToResetPage(origin: string, reason: string) {
  const target = new URL("/auth/reset-password", origin);
  target.searchParams.set("error", reason);
  return NextResponse.redirect(target);
}
