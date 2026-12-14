/**
 * Cloudflare Workers 진입점 (wrangler.jsonc의 `main`).
 *
 * 2026-12-14 감리단: `seo.bizaito.com`(무료 SEO 진단 도구)의 HTML 응답이
 * `private, no-cache, no-store`로 나와 재방문마다 처음부터 다시 그렸다.
 * 진단 화면은 누구에게나 같은 공개 화면이므로, **이 호스트의 비회원 HTML 문서만**
 * 아주 짧게 공유 캐시를 허용한다.
 *
 * - 대상: host가 `seo.bizaito.com`이고, GET/HEAD, 200, HTML, Set-Cookie 없음,
 *   요청에 인증 쿠키(sb-*-auth-token)가 없는 경우.
 * - 그 밖(www.bizaito.com 전부, 로그인 손님, API, 관리자 화면)은 OpenNext가 준
 *   헤더를 그대로 둔다. 기존 동작을 바꾸지 않는다.
 */
// @ts-ignore -- `opennextjs-cloudflare build`가 만드는 산출물
import openNextWorker from "./.open-next/worker.js";

// @ts-ignore -- 산출물의 이름 있는 내보내기(큐·DO 핸들러 등)를 그대로 넘긴다
export * from "./.open-next/worker.js";

const SEO_HOST = "seo.bizaito.com";
const HSTS = "max-age=31536000; includeSubDomains";
const SEO_HTML_CACHE = "public, max-age=0, s-maxage=60, stale-while-revalidate=300";

type Ctx = { waitUntil: (promise: Promise<unknown>) => void };
type Worker = { fetch: (request: Request, env: unknown, ctx: Ctx) => Promise<Response> };

function isSeoHost(request: Request) {
  const host = (request.headers.get("host") ?? "").split(":")[0]?.toLowerCase() ?? "";
  return host === SEO_HOST;
}

function hasSessionCookie(request: Request) {
  const cookie = request.headers.get("cookie") ?? "";
  return /(?:^|;\s*)sb-[^=;]*-auth-token=/.test(cookie);
}

export default {
  async fetch(request: Request, env: unknown, ctx: Ctx): Promise<Response> {
    const response = await (openNextWorker as Worker).fetch(request, env, ctx);
    if (!isSeoHost(request)) return response;

    const headers = new Headers(response.headers);
    headers.set("strict-transport-security", HSTS);

    const contentType = headers.get("content-type") ?? "";
    const method = request.method;
    if (
      (method === "GET" || method === "HEAD") &&
      response.status === 200 &&
      contentType.includes("text/html") &&
      !response.headers.has("set-cookie") &&
      !hasSessionCookie(request)
    ) {
      headers.set("cache-control", SEO_HTML_CACHE);
    }
    return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
  },
};
