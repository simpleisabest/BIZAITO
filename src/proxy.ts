import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { updateSession } from "@/lib/supabase/proxy";

const internalPreviewPrefixes = [
  "/admin-preview",
  "/admin-login-preview",
  "/center-preview",
  "/challenge-preview",
  "/member-preview",
] as const;

function isInternalPreviewPath(pathname: string) {
  return internalPreviewPrefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

export async function proxy(request: NextRequest) {
  const requestHeaders = new Headers(request.headers);
  requestHeaders.delete("x-bizaito-local-admin-preview");

  if (isInternalPreviewPath(request.nextUrl.pathname)) {
    if (process.env.NODE_ENV !== "development") {
      return new NextResponse(null, {
        status: 404,
        headers: { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow, noarchive" },
      });
    }

    requestHeaders.set("x-bizaito-local-admin-preview", "1");
    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  if (request.nextUrl.pathname === "/auth/session") {
    requestHeaders.set("x-bizaito-local-admin-preview", "1");
    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  return updateSession(request);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
