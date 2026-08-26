import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";
import { recordMemberActivity } from "@/lib/member/activity";

export async function POST(request: Request) {
  const requestUrl = new URL(request.url);
  const origin = getTrustedAppOrigin(requestUrl);
  const requestOrigin = request.headers.get("origin");

  if (requestOrigin !== origin) {
    return new NextResponse("Invalid request origin.", { status: 403 });
  }

  try {
    const supabase = await createClient();
    const { data: userData } = await supabase.auth.getUser();
    if (userData.user) {
      try {
        await recordMemberActivity(supabase, "logout", `logout:${userData.user.id}:${Date.now()}`, "auth");
      } catch {
        // Activity logging must never prevent the authenticated session from ending.
      }
    }
    const { error } = await supabase.auth.signOut({ scope: "local" });

    if (error) {
      throw error;
    }
  } catch {
    const errorUrl = new URL("/auth/error", origin);
    errorUrl.searchParams.set("reason", "configuration");
    return NextResponse.redirect(errorUrl, 303);
  }

  return NextResponse.redirect(new URL("/login", origin), 303);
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
