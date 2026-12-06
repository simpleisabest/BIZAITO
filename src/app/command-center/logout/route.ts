import { NextResponse } from "next/server";

import { SESSION_COOKIE } from "@/lib/command-center/core";

export const dynamic = "force-dynamic";

/** 세션 쿠키만 지운다. Google 계정 자체의 로그아웃은 하지 않는다. */
export function GET(request: Request) {
  const url = new URL(request.url);
  const response = NextResponse.redirect(new URL("/command-center", url), { status: 303 });
  response.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: url.protocol === "https:",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}
