import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";

import { naverAuthorizeUrl } from "@/lib/auth/naver/adapter";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  if (process.env.NODE_ENV === "development") console.info("[auth/naver/start] hit");
  const next = requestUrl.searchParams.get("next") ?? "/";
  const state = randomBytes(24).toString("base64url");
  const redirectUri = new URL("/auth/naver/callback", requestUrl.origin).toString();
  const response = NextResponse.redirect(naverAuthorizeUrl({ state, redirectUri }));
  response.cookies.set("bizaito_naver_oauth", JSON.stringify({ state, next }), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 600,
    path: "/",
  });
  return response;
}
