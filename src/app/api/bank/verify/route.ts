import { NextResponse } from "next/server";

import { clientIp, fail, rateLimited, readJson } from "@/lib/bank/http";
import { isSecureRequest, setVaultCookie } from "@/lib/bank/session";
import { checkAccessKey } from "@/lib/bank/store";
import { findPack } from "@/lib/bank/packs";

/**
 * 비밀코드(Access Key) 검증.
 *
 * - 앞뒤·가운데 공백, 소문자, 하이픈 누락은 모두 같은 코드로 본다.
 * - 유효하면 httpOnly 쿠키를 주고 자료실로 보낸다.
 * - 코드가 틀렸는지, 폐기됐는지는 구분해서 알려 준다(다시 확인할 길이 다르다).
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Body = { code?: unknown };

export async function POST(request: Request) {
  if (rateLimited(`bank-verify:${clientIp(request)}`, 20, 10 * 60_000)) {
    return fail(429, "rate_limited", "시도가 많았습니다. 1분 뒤 다시 시도해 주세요.");
  }

  const body = await readJson<Body>(request);
  if (!body) return fail(400, "invalid_body", "코드를 읽지 못했습니다.");

  const result = await checkAccessKey(body.code);

  if (!result.ok) {
    if (result.reason === "revoked") {
      return fail(403, "revoked", "사용이 중지된 코드입니다. support@bizaito.com 으로 문의해 주세요.");
    }
    if (result.reason === "storage") {
      return fail(503, "storage", "지금은 코드를 확인할 수 없습니다. 잠시 뒤 다시 시도해 주세요.");
    }
    return fail(404, "invalid", "코드가 맞지 않습니다. 복사한 코드를 다시 확인해 주세요.");
  }

  const pack = findPack(result.key.packId);
  const response = NextResponse.json({
    ok: true,
    packId: result.key.packId,
    packName: pack?.name ?? "프롬프트 팩",
    redirect: "/bank/vault",
  });
  setVaultCookie(response, result.key.code, isSecureRequest(request));
  return response;
}
