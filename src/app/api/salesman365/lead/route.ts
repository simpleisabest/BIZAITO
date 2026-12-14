import { NextResponse } from "next/server";

import { saveSalesman365Lead } from "@/lib/salesman365/leads";
import { scheduleGoogleContactSync } from "@/lib/contacts/google-contacts";

/**
 * 온라인 세일즈맨 365 — 무료 가이드·상담 신청 접수.
 *
 * - 개인정보는 이름·이메일·연락처·관심 업종만 받는다(IP는 남기지 않는다).
 * - 광고성 정보 수신 동의는 선택이며, 동의하지 않아도 신청은 그대로 접수된다.
 * - 저장에 실패하면 성공했다고 답하지 않는다(신청이 사라지는 것이 가장 나쁘다).
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type LeadBody = {
  name?: unknown;
  email?: unknown;
  phone?: unknown;
  industry?: unknown;
  buildPlan?: unknown;
  blogPlan?: unknown;
  shortsPlan?: unknown;
  estimateBuildKrw?: unknown;
  estimateMonthlyKrw?: unknown;
  locale?: unknown;
  memo?: unknown;
  marketingConsent?: unknown;
  privacyConsent?: unknown;
  referrer?: unknown;
};

const recent = new Map<string, number[]>();

function rateLimited(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const hits = (recent.get(key) ?? []).filter((time) => now - time < windowMs);
  if (hits.length >= limit) {
    recent.set(key, hits);
    return true;
  }
  hits.push(now);
  recent.set(key, hits);
  if (recent.size > 2000) recent.clear();
  return false;
}

function clientKey(request: Request): string {
  const forwarded = request.headers.get("cf-connecting-ip") ?? request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || "anonymous";
}

export async function POST(request: Request) {
  if (rateLimited(`salesman365:${clientKey(request)}`, 6, 10 * 60_000)) {
    return NextResponse.json(
      { ok: false, message: "신청이 잠시 몰렸습니다. 1~2분 뒤 다시 눌러 주세요." },
      { status: 429 },
    );
  }

  const body = (await request.json().catch(() => null)) as LeadBody | null;
  if (!body) {
    return NextResponse.json({ ok: false, message: "신청 내용을 읽지 못했습니다." }, { status: 400 });
  }

  if (body.privacyConsent !== true) {
    return NextResponse.json(
      { ok: false, message: "개인정보 수집·이용에 동의해 주세요." },
      { status: 400 },
    );
  }

  const result = await saveSalesman365Lead({
    name: typeof body.name === "string" ? body.name : "",
    email: typeof body.email === "string" ? body.email : "",
    phone: typeof body.phone === "string" ? body.phone : undefined,
    industry: typeof body.industry === "string" ? body.industry : undefined,
    buildPlan: typeof body.buildPlan === "string" ? body.buildPlan : undefined,
    blogPlan: typeof body.blogPlan === "string" ? body.blogPlan : undefined,
    shortsPlan: typeof body.shortsPlan === "string" ? body.shortsPlan : undefined,
    estimateBuildKrw: typeof body.estimateBuildKrw === "number" ? body.estimateBuildKrw : undefined,
    estimateMonthlyKrw: typeof body.estimateMonthlyKrw === "number" ? body.estimateMonthlyKrw : undefined,
    locale: typeof body.locale === "string" ? body.locale : undefined,
    memo: typeof body.memo === "string" ? body.memo : undefined,
    marketingConsent: body.marketingConsent === true,
    referrer: typeof body.referrer === "string" ? body.referrer : undefined,
  });

  if (!result.ok) {
    const message =
      result.error === "invalid_name"
        ? "이름을 확인해 주세요."
        : result.error === "invalid_email"
          ? "이메일 주소를 확인해 주세요."
          : "신청을 저장하지 못했습니다. 아래 이메일이나 문자로 보내 주시면 바로 접수합니다.";
    return NextResponse.json({ ok: false, message }, { status: 400 });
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
    {
      ok: true,
      lead: {
        id: result.lead.id,
        name: result.lead.name,
        email: result.lead.email,
        createdAt: result.lead.createdAt,
      },
    },
    { status: 201 },
  );
}
