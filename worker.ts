/**
 * Cloudflare Workers 진입점 (wrangler.jsonc의 `main`).
 *
 * HTML 문서의 `Cache-Control` 정책 — 한 곳에서만 정한다.
 *
 * 2026-12-14 감리단: `seo.bizaito.com`(무료 SEO 진단 도구)의 HTML 응답이
 * `private, no-cache, no-store`로 나와 재방문마다 처음부터 다시 그렸다.
 * 2026-12-16 감리단: 같은 이유로 `www.bizaito.com`(`BIZAITO`) 홈·매거진이 96점이었다.
 *
 * 왜 앱 안에서 못 고치나 — 루트 레이아웃이 `headers()`로 현재 경로를 읽어 canonical을
 * 정하고(`x-bizaito-path`), 로그인 상태도 읽으므로 모든 문서가 동적 렌더링이다.
 * Next는 동적 문서에 `private, no-cache, no-store, max-age=0, must-revalidate`를
 * 마지막에 덮어쓰기 때문에, proxy에서 붙인 Cache-Control은 사라진다(실측: HSTS·
 * X-Content-Type-Options는 남고 Cache-Control만 Next 값으로 되돌아감).
 * 그래서 렌더링 결과가 나온 **뒤**인 워커에서 문서 머리글만 정리한다.
 *
 * 캐시를 허용하는 조건(모두 만족할 때만):
 *   - host가 `www.bizaito.com`·`bizaito.com`·`seo.bizaito.com`
 *   - GET/HEAD, 200, `text/html`, `Set-Cookie` 없음
 *   - 요청에 로그인·개인 상태 쿠키(`sb-*`, `bank_*`, `cc_session`)가 없음
 *   - 주소가 개인·관리 화면이 아님(`/api`, `/admin`, `/my`, `/bank`, `/auth` …)
 * 그 밖(로그인 손님, API, 관리자·개인 화면)은 OpenNext가 준 헤더를 그대로 둔다.
 *
 * 기간 — 브라우저는 `max-age=0`(배포 직후 옛 HTML이 옛 디자인 파일을 가리켜
 * 화면이 깨지지 않도록), 공유 캐시(CDN)만 `s-maxage`로 짧게 담는다.
 */
// @ts-ignore -- `opennextjs-cloudflare build`가 만드는 산출물
import openNextWorker from "./.open-next/worker.js";

// @ts-ignore -- 산출물의 이름 있는 내보내기(큐·DO 핸들러 등)를 그대로 넘긴다
export * from "./.open-next/worker.js";

const HSTS = "max-age=31536000; includeSubDomains";

const SEO_HOST = "seo.bizaito.com";
/** 진단 도구는 숫자 배지·측정값이 자주 바뀌므로 짧게(60초)만 담는다. */
const SEO_HTML_CACHE = "public, max-age=0, s-maxage=60, stale-while-revalidate=300";

const PUBLIC_HOSTS = new Set(["www.bizaito.com", "bizaito.com"]);
/** 2026-12-22: 어깨(apex) 주소는 정본 www로 항상 301 이동한다(GSC '중복 페이지' 정리). */
const APEX_HOST = "bizaito.com";
const WWW_HOST = "www.bizaito.com";
/** 홈·매거진·스토어는 10분에 한 번만 새로 그리면 충분하다. */
const PUBLIC_HTML_CACHE = "public, max-age=0, s-maxage=600, stale-while-revalidate=600";

/**
 * 로그인·관리·개인 화면의 첫 경로. 이 아래는 어떤 경우에도 공유 캐시에 담지 않는다.
 * (`/news`, `/store`, `/tools`, `/faq` 같은 공개 화면은 여기에 없다.)
 */
const PRIVATE_PREFIXES = [
  "/api",
  "/admin",
  "/admin-preview",
  "/center-preview",
  "/challenge-preview",
  "/command",
  "/command-center",
  "/my",
  "/bank",
  "/auth",
  "/login",
  "/signup",
  "/seller",
  "/sponsor-admin",
  "/studio",
  "/store/download",
  "/r",
];

/** 남의 화면이 섞이면 안 되는 쿠키: Supabase 로그인(sb-*), 비밀 프롬프트 뱅크, 커맨드센터. */
const PRIVATE_COOKIE = /(?:^|;\s*)(?:sb-|bank_|cc_session)/;

type Ctx = { waitUntil: (promise: Promise<unknown>) => void };
type Worker = { fetch: (request: Request, env: unknown, ctx: Ctx) => Promise<Response> };
type Assets = { fetch: (request: Request) => Promise<Response> };
type Env = { ASSETS?: Assets };

/**
 * 정적 글로벌 파트너 페이지 (`/partner/` · `/partner/en/`, 2026-12-21).
 *
 * Workers Assets를 `html_handling: "none"`으로 쓰는 탓에 Cloudflare 정적 자산은
 * 폴더 경로(`/partner/`)를 `index.html`로 자동 연결하지 않는다(404 → 워커로 넘어옴).
 * Next도 이 경로를 모르므로, 여기서 두 폴더 경로만 각 `index.html`을 직접 내려준다.
 * PDF(`/partner/agreement/*.pdf`)와 `index.html` 직접 주소는 정적 자산이 그대로 서빙한다.
 */
const PARTNER_INDEX: Record<string, string> = {
  "/partner": "/partner/index.html",
  "/partner/": "/partner/index.html",
  "/partner/en": "/partner/en/index.html",
  "/partner/en/": "/partner/en/index.html",
};

async function partnerIndexResponse(request: Request, env: Env): Promise<Response | null> {
  if (request.method !== "GET" && request.method !== "HEAD") return null;
  const url = new URL(request.url);
  const assetPath = PARTNER_INDEX[url.pathname];
  if (!assetPath || !env.ASSETS) return null;
  const assetUrl = new URL(url);
  assetUrl.pathname = assetPath;
  assetUrl.search = "";
  const assetRequest = new Request(assetUrl.toString(), {
    method: request.method,
    headers: request.headers,
  });
  const response = await env.ASSETS.fetch(assetRequest);
  return response.status === 404 ? null : response;
}

function hostOf(request: Request): string {
  return (request.headers.get("host") ?? "").split(":")[0]?.toLowerCase() ?? "";
}

function hasPrivateCookie(request: Request): boolean {
  return PRIVATE_COOKIE.test(request.headers.get("cookie") ?? "");
}

function isPrivatePath(pathname: string): boolean {
  const path = pathname.toLowerCase();
  return PRIVATE_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}

/** 이 요청의 HTML 문서에 붙일 Cache-Control 값. null이면 손대지 않는다. */
function publicHtmlCacheFor(request: Request, host: string): string | null {
  if (host === SEO_HOST) return SEO_HTML_CACHE;
  if (!PUBLIC_HOSTS.has(host)) return null;
  if (isPrivatePath(new URL(request.url).pathname)) return null;
  return PUBLIC_HTML_CACHE;
}

function apexToWwwRedirect(request: Request): Response {
  const target = new URL(request.url);
  target.protocol = "https:";
  target.host = WWW_HOST;
  return new Response(null, { status: 301, headers: { location: target.toString() } });
}

export default {
  async fetch(request: Request, env: unknown, ctx: Ctx): Promise<Response> {
    const host = hostOf(request);
    if (host === APEX_HOST) return apexToWwwRedirect(request);

    const partnerResponse = await partnerIndexResponse(request, env as Env);
    const response = partnerResponse ?? (await (openNextWorker as Worker).fetch(request, env, ctx));

    if (host !== SEO_HOST && !PUBLIC_HOSTS.has(host)) return response;

    const headers = new Headers(response.headers);
    headers.set("strict-transport-security", HSTS);

    const cache = publicHtmlCacheFor(request, host);
    if (
      cache &&
      (request.method === "GET" || request.method === "HEAD") &&
      response.status === 200 &&
      (headers.get("content-type") ?? "").includes("text/html") &&
      !headers.has("set-cookie") &&
      !hasPrivateCookie(request)
    ) {
      headers.set("cache-control", cache);
    }

    return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
  },
};
