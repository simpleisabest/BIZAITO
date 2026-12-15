import { NextResponse } from "next/server";

import { bankConfig } from "@/config/bank";
import { clientIp, fail, rateLimited, readJson } from "@/lib/bank/http";
import { isSecureRequest, setMemberCookie } from "@/lib/bank/session";
import { createMember, createSession, issueKey } from "@/lib/bank/store";

/**
 * 무료 체험 회원가입.
 *
 * - 이메일·비밀번호로 계정을 만들고, 곧바로 무료 맛보기 Access Key를 발급한다.
 * - 발급한 코드는 응답과 내 코드 화면에서 다시 볼 수 있다.
 * - 개인정보 수집·이용 동의는 필수, 광고성 정보 수신은 선택이다.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Body = {
  name?: unknown;
  email?: unknown;
  password?: unknown;
  passwordConfirm?: unknown;
  marketingConsent?: unknown;
  privacyConsent?: unknown;
};

export async function POST(request: Request) {
  if (rateLimited(`bank-signup:${clientIp(request)}`, 6, 10 * 60_000)) {
    return fail(429, "rate_limited", "잠시 뒤 다시 시도해 주세요.");
  }

  const body = await readJson<Body>(request);
  if (!body) return fail(400, "invalid_body", "입력한 내용을 읽지 못했습니다.");

  if (body.privacyConsent !== true) {
    return fail(400, "privacy_required", "개인정보 수집·이용에 동의해 주세요.");
  }

  const password = typeof body.password === "string" ? body.password : "";
  const passwordConfirm = typeof body.passwordConfirm === "string" ? body.passwordConfirm : "";
  if (password.length < 8) {
    return fail(400, "weak_password", "비밀번호는 8자 이상으로 정해 주세요.");
  }
  if (password !== passwordConfirm) {
    return fail(400, "password_mismatch", "비밀번호 확인이 일치하지 않습니다.");
  }

  const result = await createMember({
    name: typeof body.name === "string" ? body.name : "",
    email: typeof body.email === "string" ? body.email : "",
    password,
    marketingConsent: body.marketingConsent === true,
  });

  if (!result.ok) {
    const map: Record<typeof result.error, string> = {
      invalid_name: "이름을 확인해 주세요.",
      invalid_email: "이메일 주소를 확인해 주세요.",
      weak_password: "비밀번호는 8자 이상으로 정해 주세요.",
      email_taken: "이미 가입된 이메일입니다. 로그인하면 내 코드를 바로 확인할 수 있습니다.",
      storage_failed: "지금은 가입을 저장하지 못했습니다. 잠시 뒤 다시 시도해 주세요.",
    };
    return fail(result.error === "email_taken" ? 409 : 400, result.error, map[result.error]);
  }

  const key = await issueKey({ packId: bankConfig.freePackId, memberEmail: result.member.email, kind: "free" });
  if (!key) {
    return fail(500, "key_failed", "가입은 되었지만 무료 코드 발급에 실패했습니다. 내 코드 화면에서 다시 확인해 주세요.");
  }

  const token = await createSession(result.member.id);
  const response = NextResponse.json({
    ok: true,
    key: key.code,
    packId: key.packId,
    member: { name: result.member.name, email: result.member.email },
  });
  if (token) setMemberCookie(response, token, isSecureRequest(request));
  return response;
}
