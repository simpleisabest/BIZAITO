import { NextResponse } from "next/server";

import { normalizeLang } from "@/lib/top-banner/resolve";
import { getTopBannerPayload } from "@/lib/top-banner/store";

export const dynamic = "force-dynamic";

/**
 * 전 사이트 통합 상단 배너 — 공개 JSON.
 *
 * 패밀리 사이트(니오라 사업자몰 제외)가 이 주소 하나를 읽어 상단 띠배너를 그린다.
 * - 인증 없이 GET, CORS 허용(어느 사이트에서든 읽기만 한다).
 * - 값은 커맨드 센터에서 저장하고, 여기서는 읽기만 한다.
 * - `?lang=en` 이면 영어 문구, 없으면 한국어.
 * - 캐시: 브라우저 60초 / 엣지 300초. 커맨드 센터 저장은 최대 5분 안에 반영된다.
 * - 광고가 섞이는 자리라 검색엔진에는 색인하지 않는다(X-Robots-Tag).
 */
const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "86400",
} as const;

export async function GET(request: Request) {
  const lang = normalizeLang(new URL(request.url).searchParams.get("lang"));
  const payload = await getTopBannerPayload({ lang });
  return NextResponse.json(payload, {
    headers: {
      ...CORS_HEADERS,
      "Cache-Control": "public, max-age=60, s-maxage=300, stale-while-revalidate=600",
      Vary: "Accept-Language",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}
