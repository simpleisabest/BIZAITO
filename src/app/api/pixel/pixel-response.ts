import { NextResponse } from "next/server";

import type { PixelResponseSpec } from "@/lib/pixel/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export function pixelResponse(spec: PixelResponseSpec) {
  const response = NextResponse.json(spec.body, {
    status: spec.status,
    headers: {
      "cache-control": "no-store, max-age=0",
      "x-robots-tag": "noindex",
    },
  });

  for (const cookie of spec.cookies) {
    response.cookies.set(cookie.name, cookie.value, {
      httpOnly: true,
      sameSite: "lax",
      secure: cookie.secure,
      path: "/",
      maxAge: cookie.maxAge,
    });
  }

  return response;
}
