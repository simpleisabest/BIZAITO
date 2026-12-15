import { NextResponse } from "next/server";

import { clientIp, fail, rateLimited, readJson } from "@/lib/bank/http";
import { isSecureRequest, setMemberCookie } from "@/lib/bank/session";
import { authenticateMember, createSession } from "@/lib/bank/store";

/** 이메일·비밀번호 로그인. 성공하면 30일 세션 쿠키를 준다. */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Body = { email?: unknown; password?: unknown };

export async function POST(request: Request) {
  if (rateLimited(`bank-login:${clientIp(request)}`, 10, 10 * 60_000)) {
    return fail(429, "rate_limited", "시도가 많았습니다. 잠시 뒤 다시 시도해 주세요.");
  }

  const body = await readJson<Body>(request);
  if (!body) return fail(400, "invalid_body", "입력한 내용을 읽지 못했습니다.");

  const member = await authenticateMember(body.email, body.password);
  if (!member) {
    return fail(401, "invalid_credentials", "이메일 또는 비밀번호가 맞지 않습니다.");
  }

  const token = await createSession(member.id);
  if (!token) return fail(500, "session_failed", "로그인을 저장하지 못했습니다. 다시 시도해 주세요.");

  const response = NextResponse.json({
    ok: true,
    member: { name: member.name, email: member.email },
  });
  setMemberCookie(response, token, isSecureRequest(request));
  return response;
}
