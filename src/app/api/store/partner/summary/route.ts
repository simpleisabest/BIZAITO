import { NextResponse } from "next/server";

import { isValidMonthKey, kstMonthOf, monthKey, normalizePartnerCode } from "@/config/partner";
import { normalizeEmail, summarizePartnerMonth } from "@/lib/partner/domain";
import { findPartnerApplication, listPartnerReferrals } from "@/lib/partner/store";
import { clientIp, rateLimit } from "@/lib/store/http";

export const runtime = "nodejs";

/**
 * 파트너 월별 정산·세무 요약.
 *
 * 본인 확인은 **신청서에 등록한 이메일 + 파트너 코드**가 모두 맞는지로 한다.
 * 금액은 결제가 확인된(PAID) 건만 세고, 진행 중·취소 건은 따로 센다.
 * 다른 사람의 코드를 알아도 이메일이 맞지 않으면 아무것도 돌려주지 않는다.
 */
export async function POST(request: Request) {
  const ip = clientIp(request) ?? "unknown";
  if (!rateLimit(`partner-summary:${ip}`, 20, 60_000)) {
    return NextResponse.json(
      { ok: false, code: "rate_limited", message: "요청이 너무 많습니다. 잠시 후 다시 시도해 주세요." },
      { status: 429 },
    );
  }

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const email = normalizeEmail(body?.email);
  const code = normalizePartnerCode(body?.code);
  const month = typeof body?.month === "string" && isValidMonthKey(body.month) ? body.month : monthKey();

  if (!email || code.length < 4) {
    return NextResponse.json(
      { ok: false, code: "invalid_input", message: "신청할 때 쓴 이메일과 파트너 코드를 적어 주세요." },
      { status: 400 },
    );
  }

  const application = await findPartnerApplication(email, code);
  if (!application) {
    return NextResponse.json(
      {
        code: "not_found",
        message: "이 이메일과 코드로 등록된 신청서를 찾지 못했습니다. 신청할 때 쓴 값 그대로 다시 확인해 주세요.",
        ok: false,
      },
      { status: 404 },
    );
  }

  const referrals = await listPartnerReferrals(code);
  const monthRows = referrals.filter((row) => kstMonthOf(row.paidAt ?? row.createdAt) === month);
  const summary = summarizePartnerMonth(month, monthRows);

  return NextResponse.json({
    ok: true,
    application: { code: application.code, kind: application.kind, name: application.name },
    month,
    summary,
  });
}
