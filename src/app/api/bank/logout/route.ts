import { NextResponse } from "next/server";

import { clearMemberCookie, isSecureRequest, MEMBER_COOKIE } from "@/lib/bank/session";
import { deleteSession } from "@/lib/bank/store";

/** 로그아웃 — D1 세션을 지우고 쿠키를 만료시킨다. */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const token = request.headers
    .get("cookie")
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${MEMBER_COOKIE}=`))
    ?.slice(MEMBER_COOKIE.length + 1);

  if (token) await deleteSession(decodeURIComponent(token));

  const response = NextResponse.json({ ok: true });
  clearMemberCookie(response, isSecureRequest(request));
  return response;
}
