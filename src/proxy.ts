import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  const requestHeaders = new Headers(request.headers);
  requestHeaders.delete("x-bizaito-local-admin-preview");

  if (
    request.nextUrl.pathname === "/admin-preview" ||
    request.nextUrl.pathname.startsWith("/admin-preview/") ||
    request.nextUrl.pathname === "/center-preview" ||
    request.nextUrl.pathname.startsWith("/center-preview/") ||
    request.nextUrl.pathname === "/admin-login-preview" ||
    request.nextUrl.pathname.startsWith("/admin-login-preview/")
  ) {
    requestHeaders.set("x-bizaito-local-admin-preview", "1");
    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  return updateSession(request);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
