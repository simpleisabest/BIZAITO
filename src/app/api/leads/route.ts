import { NextResponse } from "next/server";

import { saveSalesman365Lead } from "@/lib/salesman365/leads";
import { scheduleGoogleContactSync } from "@/lib/contacts/google-contacts";

/**
 * POST /api/leads — DB 수집 공통 접수구.
 *
 * 2026-12-10 대표님 지시로 `/seo-audit` 무료 진단 퍼널이 이 주소로 신청을 남긴다.
 * 저장소는 온라인 세일즈맨 365와 같은 D1 표(`salesman365_leads`)를 그대로 쓰고,
 * `source`(어느 화면), `siteUrl`(진단한 홈페이지), `inquiryType`(무료 HTML·SEO 진단),
 * `auditScore`를 함께 남겨 커맨드 센터·아침 브리핑이 유입 경로를 구분할 수 있게 한다.
 *
 * 개인정보
 * - 받는 항목: 이름·연락처·이메일·진단 주소·요청 내용. IP는 저장하지 않는다.
 * - 개인정보 수집·이용 동의는 필수다. 동의 없이는 저장하지 않는다.
 * - 저장에 실패하면 성공했다고 답하지 않는다(신청이 사라지는 것이 가장 나쁘다).
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type LeadBody = {
  name?: unknown;
  email?: unknown;
  phone?: unknown;
  siteUrl?: unknown;
  inquiryType?: unknown;
  source?: unknown;
  auditScore?: unknown;
  industry?: unknown;
  memo?: unknown;
  locale?: unknown;
  referrer?: unknown;
  privacyConsent?: unknown;
  marketingConsent?: unknown;
  /** `/apply-1218` 같은 화면이 보내는 세부 항목(문자열 값만). */
  details?: unknown;
};

const recent = new Map<string, number[]>();

function clientKey(request: Request): string {
  const forwarded = request.headers.get("cf-connecting-ip") ?? request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || "anonymous";
}

function rateLimited(key: string): boolean {
  const now = Date.now();
  const windowMs = 10 * 60_000;
  const hits = (recent.get(key) ?? []).filter((time) => now - time < windowMs);
  if (hits.length >= 8) {
    recent.set(key, hits);
    return true;
  }
  hits.push(now);
  recent.set(key, hits);
  if (recent.size > 2000) recent.clear();
  return false;
}

function text(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

/**
 * 화면이 보낸 세부 항목을 문자열 맵으로만 받는다(2026-12-12).
 * - 객체·배열을 그대로 저장하면 관리 화면에서 읽기 어렵고, 이상한 값이 쌓이면 지우기도 번거롭다.
 * - 키 40자·값 300자·키 40개로 제한해 한 건이 표를 부풀리지 않게 한다.
 */
function detailMap(value: unknown): Record<string, string> | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
  const entries: [string, string][] = [];
  for (const [key, raw] of Object.entries(value as Record<string, unknown>)) {
    const cleanKey = key.trim().slice(0, 40);
    const cleanValue =
      typeof raw === "string"
        ? raw.trim().slice(0, 300)
        : typeof raw === "number" || typeof raw === "boolean"
          ? String(raw).slice(0, 300)
          : "";
    if (!cleanKey || !cleanValue) continue;
    entries.push([cleanKey, cleanValue]);
    if (entries.length >= 40) break;
  }
  return entries.length ? Object.fromEntries(entries) : undefined;
}

export async function POST(request: Request) {
  if (rateLimited(`leads:${clientKey(request)}`)) {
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
    name: text(body.name) ?? "",
    email: text(body.email) ?? "",
    phone: text(body.phone),
    siteUrl: text(body.siteUrl),
    inquiryType: text(body.inquiryType),
    source: text(body.source) ?? "seo-audit",
    auditScore: typeof body.auditScore === "number" ? body.auditScore : undefined,
    industry: text(body.industry),
    memo: text(body.memo),
    locale: text(body.locale),
    referrer: text(body.referrer),
    marketingConsent: body.marketingConsent === true,
    details: detailMap(body.details),
  });

  if (!result.ok) {
    const message =
      result.error === "invalid_name"
        ? "성함을 확인해 주세요."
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

  /* 2027-01-01 대표님 확정 (#265393·#265674) — 접수 즉시 0초 알림:
   *  ① 오토액션 공통 퍼널(검증된 도메인 메일러) → 대표님 알림 메일 정본
   *  ② NEORA 관리센터 허브 → 대표님 폰 웹푸시($0). 실패해도 접수에는 영향 0. */
  const notify = await notifyOwnerLead({
    id: result.lead.id,
    name: result.lead.name,
    email: result.lead.email,
    phone: result.lead.phone,
    source: result.lead.source ?? "leads",
    inquiryType: result.lead.inquiryType,
    siteUrl: result.lead.siteUrl,
    memo: result.lead.memo,
  });

  return NextResponse.json(
    {
      ok: true,
      notify,
      lead: {
        id: result.lead.id,
        name: result.lead.name,
        email: result.lead.email,
        createdAt: result.lead.createdAt,
      },
    },
    { status: 201, headers: { "Cache-Control": "no-store" } },
  );
}

const SOURCE_LABEL: Record<string, string> = {
  enterprise: "기업 상담 신청",
  "seo-audit": "무료 SEO·GEO·AEO 진단 신청",
  "seo-audit-brochure": "브로슈어 신청",
  salesman365: "온라인 세일즈맨 365 도입 상담",
  "apply-1218": "사전 약정·접수서",
  "salesman365-lead": "온라인 세일즈맨 365 도입 상담",
};

async function notifyOwnerLead(input: {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  source: string;
  inquiryType?: string | null;
  siteUrl?: string | null;
  memo?: string | null;
}): Promise<{ mail: string; push: { ok: boolean; sent?: number; skipped?: string } }> {
  const key = String(process.env.LEADS_ADMIN_KEY ?? "").trim();
  if (!key) return { mail: "not-configured", push: { ok: false, skipped: "no-key" } };
  const label = SOURCE_LABEL[input.source] ?? input.inquiryType ?? input.source;
  const ticket = `BZ-${String(input.id).slice(0, 10).toUpperCase()}`;
  const summary = [input.inquiryType, input.siteUrl].filter(Boolean).join(" · ");

  const pushTask = (async () => {
    try {
      const res = await fetch("https://neora.ceoportal.net/api/push/admin/alert", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-admin-key": key },
        body: JSON.stringify({
          source: "bizaito",
          title: `📋 새 신청 — ${input.name} · ${label}`.slice(0, 90),
          body: [input.phone || input.email, summary].filter(Boolean).join(" · ").slice(0, 240),
          url: "https://neora.ceoportal.net/admin/?from=bizaito",
          tag: `bizaito-${ticket}`,
        }),
      });
      const data = (await res.json().catch(() => null)) as { ok?: boolean; sent?: number; skipped?: string } | null;
      return { ok: Boolean(data?.ok), sent: data?.sent, skipped: data?.skipped };
    } catch {
      return { ok: false, skipped: "network" };
    }
  })();

  const mailTask = (async () => {
    try {
      const res = await fetch("https://autoaction.site/api/funnel/ingest", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-admin-key": key },
        body: JSON.stringify({
          site: "bizaito",
          name: input.name,
          email: input.email,
          phone: input.phone ?? "",
          service: label,
          businessName: "",
          message: `[접수 번호 ${ticket}] ${summary ? summary + " · " : ""}${input.memo ?? ""}`.slice(0, 500),
          refCode: "",
          page: `/${input.source}`,
          locale: "ko",
          marketingConsent: false,
          privacyConsent: true,
          skipD0: true,
        }),
      });
      const data = (await res.json().catch(() => null)) as { ok?: boolean } | null;
      return res.ok && data?.ok ? "sent" : "failed";
    } catch {
      return "failed";
    }
  })();

  const [mail, push] = await Promise.all([mailTask, pushTask]);
  return { mail, push };
}
