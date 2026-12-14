import { NextResponse } from "next/server";

import { SeoAuditError, auditWebsite, blockedGuideFor } from "@/lib/seo/audit";

/**
 * POST /api/seo-audit — 공개 홈페이지 실시간 무료 진단.
 *
 * 2026-12-10 대표님 지시: 신청 폼 없이 주소만 넣으면 5초 안에 100점 만점 점수와
 * 항목별 O/X 진단표를 돌려준다. 서버가 실제 HTML·robots.txt·sitemap.xml을 열어 본다.
 *
 * 안전
 * - 사설 IP·내부망·로컬호스트·특이 포트는 lib/seo/audit.ts에서 막는다(리다이렉트 홉마다 재검사).
 * - 한 IP당 10분에 10회로 제한한다. 진단은 1회에 최대 3요청만 나간다.
 * - 응답은 캐시하지 않는다(주소마다 결과가 다르다).
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const WINDOW_MS = 10 * 60_000;
const LIMIT = 10;
const recent = new Map<string, number[]>();

function clientKey(request: Request): string {
  const forwarded = request.headers.get("cf-connecting-ip") ?? request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || "anonymous";
}

function rateLimited(key: string): boolean {
  const now = Date.now();
  const hits = (recent.get(key) ?? []).filter((time) => now - time < WINDOW_MS);
  if (hits.length >= LIMIT) {
    recent.set(key, hits);
    return true;
  }
  hits.push(now);
  recent.set(key, hits);
  if (recent.size > 2000) recent.clear();
  return false;
}

export async function POST(request: Request) {
  if (rateLimited(`seo-audit:${clientKey(request)}`)) {
    return NextResponse.json(
      { ok: false, message: "진단 요청이 잠시 몰렸습니다. 1~2분 뒤 다시 눌러 주세요." },
      { status: 429 },
    );
  }

  const body = (await request.json().catch(() => null)) as { url?: unknown } | null;
  const url = typeof body?.url === "string" ? body.url : "";
  if (!url.trim()) {
    return NextResponse.json({ ok: false, message: "진단할 홈페이지 주소를 입력해 주세요." }, { status: 400 });
  }

  try {
    const audit = await auditWebsite(url);
    return NextResponse.json(
      { ok: true, audit },
      { headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } },
    );
  } catch (error) {
    if (error instanceof SeoAuditError) {
      // 사장님께는 상태 코드를 보여 주지 않는다. 실제 값은 운영 로그에만 남긴다(주소는 남기지 않는다).
      if (error.detail) console.warn("[seo-audit] failed", error.code, error.detail);

      /**
       * 2026-12-12 대표님 지시 — 같은 주소를 반복 이동하는 사이트는 "진단 실패"가 아니라
       * **접속 불가 진단 결과**로 돌려준다. 화면은 점수 0점 카드에 원인·해결 가이드를 그린다.
       */
      const guide = blockedGuideFor(error);
      if (guide) {
        return NextResponse.json(
          { ok: true, audit: null, blocked: { code: error.code, host: error.host ?? "", ...guide } },
          { headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } },
        );
      }

      const status =
        error.code === "invalid_url" || error.code === "blocked_url" || error.code === "not_html"
          ? 400
          : error.code === "timeout"
            ? 504
            : 502;
      return NextResponse.json({ ok: false, code: error.code, message: error.message }, { status });
    }
    return NextResponse.json(
      {
        ok: false,
        message: "진단하는 중 문제가 생겼습니다. 잠시 뒤 다시 시도해 주세요. 계속 안 되면 아래 연락처로 보내 주시면 직접 확인해 드립니다.",
      },
      { status: 500 },
    );
  }
}
