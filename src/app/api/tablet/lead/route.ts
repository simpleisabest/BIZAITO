import { NextResponse } from "next/server";

import { saveSalesman365Lead } from "@/lib/salesman365/leads";
import { scheduleGoogleContactSync } from "@/lib/contacts/google-contacts";

/**
 * POST /api/tablet/lead — 태블릿 플레이(tablet.challenzia.com) 기관 도입 상담 접수.
 *
 * 2026-12-11 대표님 지시(고객단가 4번 트랙).
 * 태블릿 플레이는 Cloudflare 정적 배포라 서버가 없다. 그래서 제안서(/b2b)의 견적 신청만
 * 비자이토 접수구로 보내 같은 D1 표(`salesman365_leads`)에 쌓는다(추가 비용 0원).
 *
 * - 받는 항목: 기관명·담당자 성명·연락처·이메일·기관 유형·대수·관심·도입 시기. IP는 저장하지 않는다.
 * - 호출할 수 있는 출처를 제한한다(공개 엔드포인트가 되어 스팸 접수구가 되지 않도록).
 * - 저장에 실패하면 성공했다고 답하지 않는다.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_ORIGINS = new Set([
  "https://tablet.challenzia.com",
  "https://challenzia.com",
  "https://www.challenzia.com",
  "http://localhost:3312",
  "http://127.0.0.1:3312",
  "http://localhost:3123",
  "http://127.0.0.1:3123",
]);

const recent = new Map<string, number[]>();

function rateLimited(key: string): boolean {
  const now = Date.now();
  const windowMs = 10 * 60_000;
  const hits = (recent.get(key) ?? []).filter((time) => now - time < windowMs);
  if (hits.length >= 6) {
    recent.set(key, hits);
    return true;
  }
  hits.push(now);
  recent.set(key, hits);
  if (recent.size > 2000) recent.clear();
  return false;
}

function corsHeaders(origin: string | null): Record<string, string> {
  if (!origin || !ALLOWED_ORIGINS.has(origin)) return {};
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

function text(value: unknown, max: number): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim().slice(0, max) : undefined;
}

export async function OPTIONS(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || !ALLOWED_ORIGINS.has(origin)) {
    return new NextResponse(null, { status: 403 });
  }
  return new NextResponse(null, { status: 204, headers: corsHeaders(origin) });
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const headers = corsHeaders(origin);
  if (!origin || !ALLOWED_ORIGINS.has(origin)) {
    return NextResponse.json({ ok: false, message: "허용되지 않은 출처입니다." }, { status: 403 });
  }

  const forwarded = request.headers.get("cf-connecting-ip") ?? request.headers.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || "anonymous";
  if (rateLimited(`tablet:${ip}`)) {
    return NextResponse.json(
      { ok: false, message: "신청이 잠시 몰렸습니다. 1~2분 뒤 다시 눌러 주세요." },
      { status: 429, headers },
    );
  }

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) {
    return NextResponse.json({ ok: false, message: "신청 내용을 읽지 못했습니다." }, { status: 400, headers });
  }
  if (body.privacyConsent !== true) {
    return NextResponse.json(
      { ok: false, message: "개인정보 수집·이용에 동의해 주세요." },
      { status: 400, headers },
    );
  }

  const name = text(body.name, 40);
  const org = text(body.org, 60);
  const phone = text(body.phone, 30);
  if (!name) {
    return NextResponse.json({ ok: false, message: "담당자 성명을 입력해 주세요." }, { status: 400, headers });
  }
  if (!org) {
    return NextResponse.json({ ok: false, message: "기관명을 입력해 주세요." }, { status: 400, headers });
  }
  if (!phone || phone.replace(/[^0-9]/g, "").length < 9) {
    return NextResponse.json({ ok: false, message: "연락처를 확인해 주세요." }, { status: 400, headers });
  }

  const result = await saveSalesman365Lead({
    name,
    // 이메일은 선택 항목. 비워도 접수한다(연락은 전화·문자 우선).
    email: text(body.email, 120)?.toLowerCase() ?? "tablet-no-email@bizaito.com",
    phone,
    industry: "기관 태블릿 도입 상담",
    inquiryType: "기관 연간 라이선스·출강 상담",
    source: "tablet-b2b",
    memo: [
      `[태블릿 B2B] 기관 ${org}`,
      text(body.orgType, 24) ? `유형 ${text(body.orgType, 24)}` : "",
      text(body.devices, 20) ? `대수 ${text(body.devices, 20)}` : "",
      text(body.interest, 24) ? `관심 ${text(body.interest, 24)}` : "",
      text(body.timing, 20) ? `시기 ${text(body.timing, 20)}` : "",
      text(body.memo, 160) ? `요청 ${text(body.memo, 160)}` : "",
    ]
      .filter(Boolean)
      .join(" · ")
      .slice(0, 390),
    locale: "ko",
    marketingConsent: body.marketingConsent === true,
    referrer: "https://tablet.challenzia.com/b2b/",
  });

  if (!result.ok) {
    const message =
      result.error === "invalid_name"
        ? "성명을 확인해 주세요."
        : result.error === "invalid_email"
          ? "이메일 주소를 확인해 주세요."
          : "신청을 저장하지 못했습니다. 문자나 메일로 보내 주시면 바로 접수합니다.";
    return NextResponse.json({ ok: false, message }, { status: 400, headers });
  }

  scheduleGoogleContactSync({
    name: result.lead.name,
    phone: result.lead.phone,
    email: result.lead.email,
    source: `BIZAITO:${result.lead.source ?? "leads"}`,
    memo: [
      result.lead.industry,
      result.lead.inquiryType,
      result.lead.siteUrl,
      result.lead.memo,
    ]
      .filter(Boolean)
      .join(" · "),
  });

  return NextResponse.json(
    { ok: true, lead: { id: result.lead.id, name: result.lead.name } },
    { status: 201, headers: { ...headers, "Cache-Control": "no-store" } },
  );
}
