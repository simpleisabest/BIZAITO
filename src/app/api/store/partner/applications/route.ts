import { NextResponse } from "next/server";

import { buildPartnerLink, normalizePartnerCode, suggestPartnerCode } from "@/config/partner";
import { validatePartnerApplication } from "@/lib/partner/domain";
import { createPartnerApplication, PartnerCodeTakenError } from "@/lib/partner/store";
import { clientIp, rateLimit } from "@/lib/store/http";

export const runtime = "nodejs";

/**
 * 파트너(개인 마케터·사업자 판매자) 신청 접수.
 *
 * - 입력은 서버에서 다시 검증한다(브라우저 값을 믿지 않는다).
 * - 코드가 이미 쓰였으면 다른 코드를 제안한다.
 * - 저장에 성공해야만 성공을 돌려준다. 실패하면 화면이 다시 시도한다.
 */
export async function POST(request: Request) {
  const ip = clientIp(request) ?? "unknown";
  if (!rateLimit(`partner-apply:${ip}`, 8, 60_000)) {
    return NextResponse.json(
      { ok: false, code: "rate_limited", message: "요청이 너무 많습니다. 잠시 후 다시 시도해 주세요." },
      { status: 429 },
    );
  }

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const validated = validatePartnerApplication(body);
  if (!validated.ok) {
    return NextResponse.json({ ok: false, code: validated.error, message: validated.message }, { status: 400 });
  }

  const input = validated.value;
  const code = normalizePartnerCode(input.code);
  const suggestion = suggestPartnerCode(input.email.split("@")[0] || input.name);

  try {
    const record = await createPartnerApplication({ ...input, code });
    return NextResponse.json({
      ok: true,
      application: {
        code: record.code,
        kind: record.kind,
        createdAt: record.createdAt,
        name: record.name,
        sampleLink: buildPartnerLink("autodb-master", record.code),
      },
    });
  } catch (error) {
    if (error instanceof PartnerCodeTakenError) {
      return NextResponse.json(
        {
          code: "code_taken",
          message: `‘${code}’ 코드는 이미 사용 중입니다. 다른 코드를 입력해 주세요.`,
          ok: false,
          suggestion,
        },
        { status: 409 },
      );
    }
    return NextResponse.json(
      {
        code: "save_failed",
        message: "신청서를 저장하지 못했습니다. 잠시 후 다시 시도하시거나 support@bizaito.com으로 알려 주세요.",
        ok: false,
      },
      { status: 500 },
    );
  }
}
