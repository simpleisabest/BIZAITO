import { NextResponse } from "next/server";

import { clearVaultCookie, isSecureRequest } from "@/lib/bank/session";

/** 자료실 나가기 — 입장 쿠키만 지운다. 회원 로그인은 유지된다. */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const response = NextResponse.json({ ok: true });
  clearVaultCookie(response, isSecureRequest(request));
  return response;
}
