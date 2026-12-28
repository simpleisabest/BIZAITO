import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { COMMAND_CENTER_PATHS } from "@/lib/command-center/paths";
import { guardCommandCenterRequest } from "@/lib/command-center/proxy-gate";
import { updateSession } from "@/lib/supabase/proxy";

/**
 * 공통 응답 머리글.
 *
 * 2026-12-10: `/seo-audit` 100점 감사에서 두 가지가 빠져 있었다.
 *  1. `Strict-Transport-Security`(HSTS) — 한 번 https로 들어온 손님이 이후에는
 *     안전하지 않은 http 길로는 접속할 수 없게 잠그는 표준 머리글.
 *  2. HTML 문서의 `Cache-Control` — Next가 동적 문서에 `private, no-store`를 붙여
 *     재방문마다 처음부터 다시 그렸다.
 * 로그인 쿠키가 없는(비회원) 문서만 아주 짧게 공유 캐시를 허용하고,
 * 로그인한 손님의 문서는 그대로 `no-store`로 둔다(남의 화면이 섞이면 안 된다).
 */
const HSTS_HEADER = "max-age=31536000; includeSubDomains";
const PUBLIC_PAGE_CACHE = "public, max-age=0, s-maxage=60, stale-while-revalidate=300";
const PRIVATE_PAGE_CACHE = "private, max-age=0, no-store";

function hasSessionCookie(request: NextRequest): boolean {
  return request.cookies.getAll().some((cookie) => cookie.name.startsWith("sb-") && cookie.name.endsWith("-auth-token"));
}

function isHtmlNavigation(request: NextRequest): boolean {
  if (request.method !== "GET" && request.method !== "HEAD") return false;
  const accept = request.headers.get("accept") ?? "";
  return accept.includes("text/html");
}

function applyCommonHeaders(request: NextRequest, response: NextResponse): NextResponse {
  response.headers.set("Strict-Transport-Security", HSTS_HEADER);
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "SAMEORIGIN");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("Permissions-Policy", "geolocation=(), camera=(), microphone=()");
  if (isHtmlNavigation(request)) {
    response.headers.set(
      "Cache-Control",
      hasSessionCookie(request) ? PRIVATE_PAGE_CACHE : PUBLIC_PAGE_CACHE,
    );
  }
  return response;
}

export async function proxy(request: NextRequest) {
  const commandCenter = await guardCommandCenterRequest(request, COMMAND_CENTER_PATHS);
  if (commandCenter) return applyCommonHeaders(request, commandCenter);

  const requestHeaders = new Headers(request.headers);
  requestHeaders.delete("x-bizaito-local-admin-preview");
  // 2026-12-10: 모든 페이지가 자기 주소를 스스로 표준 주소(canonical)로 밝히도록
  // 현재 경로를 레이아웃에 넘긴다. 예전에는 루트 레이아웃이 모든 페이지에
  // canonical="/"을 붙여, 검색엔진이 하위 페이지를 홈페이지의 중복으로 보았다.
  requestHeaders.set("x-bizaito-path", request.nextUrl.pathname);
  request.headers.set("x-bizaito-path", request.nextUrl.pathname);

  /**
   * 2026-12-10 대표님 확정 — `seo.bizaito.com` 은 무료 진단 도구의 독립 주소다.
   * 같은 Worker(bizaito)가 이 주소도 받으므로, 루트("/")로 들어오면 /seo-audit 화면을 그대로 보여 준다.
   * 주소창은 seo.bizaito.com 으로 남고(rewrite), www.bizaito.com/seo-audit 도 예전 그대로 동작한다.
   */
  const host = (request.headers.get("host") ?? "").split(":")[0]?.toLowerCase() ?? "";
  requestHeaders.set("x-bizaito-host", host);
  request.headers.set("x-bizaito-host", host);
  if (host === "seo.bizaito.com" && (request.nextUrl.pathname === "/" || request.nextUrl.pathname === "")) {
    const rewritten = request.nextUrl.clone();
    rewritten.pathname = "/seo-audit";
    return applyCommonHeaders(request, NextResponse.rewrite(rewritten, { request: { headers: requestHeaders } }));
  }

  /**
   * 2026-12-10 대표님 지시 — `seo.bizaito.com/favicon.ico` 도 전용 3D 돋보기 아이콘이어야 한다.
   * 앱 루트의 `src/app/favicon.ico`(BIZAITO 기본 로고)가 먼저 잡혀서 이 호스트만 바꿔 준다.
   * 정적 자산 계층이 favicon.ico 를 먼저 삼키므로 `wrangler.jsonc` 의 `run_worker_first` 로
   * 이 경로만 워커(미들웨어)를 먼저 타게 하고, 여기서 전용 PNG 바이트를 그대로 돌려준다.
   */
  if (host === "seo.bizaito.com" && request.nextUrl.pathname === "/favicon.ico") {
    const assetUrl = new URL("/seo-audit/icon-32.png", request.url);
    try {
      const asset = await fetch(assetUrl);
      if (asset.ok && asset.body) {
        return new NextResponse(asset.body, {
          status: 200,
          headers: {
            "Content-Type": "image/png",
            "Cache-Control": "public, max-age=86400",
            "Strict-Transport-Security": HSTS_HEADER,
            "X-Content-Type-Options": "nosniff",
          },
        });
      }
    } catch {
      // 자산을 못 가져오면 아래 리라이트로 넘긴다.
    }
    const rewritten = request.nextUrl.clone();
    rewritten.pathname = "/seo-audit/icon-32.png";
    return applyCommonHeaders(request, NextResponse.rewrite(rewritten, { request: { headers: requestHeaders } }));
  }

  if (
    request.nextUrl.pathname === "/admin-preview" ||
    request.nextUrl.pathname.startsWith("/admin-preview/") ||
    request.nextUrl.pathname === "/center-preview" ||
    request.nextUrl.pathname.startsWith("/center-preview/")
  ) {
    requestHeaders.set("x-bizaito-local-admin-preview", "1");
    return applyCommonHeaders(request, NextResponse.next({ request: { headers: requestHeaders } }));
  }

  return applyCommonHeaders(request, await updateSession(request));
}

export const config = {
  matcher: [
    "/favicon.ico",
    "/((?!_next/static|_next/image|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
