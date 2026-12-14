import assert from "node:assert/strict";
import test from "node:test";

import {
  SeoAuditError,
  auditWebsite,
  httpFailureMessage,
  isBlockedHostname,
  normalizeAuditUrl,
  parseHtmlSignals,
  redirectBlockedGuide,
  scoreAudit,
} from "../src/lib/seo/audit.ts";
import { looksLikeAddress, spokenAddress } from "../src/lib/seo/voice.ts";

/* ── 주소 검사(SSRF 방어) ───────────────────────────────────────────── */

test("공개 주소는 그대로 통과한다", () => {
  assert.equal(normalizeAuditUrl("https://www.example.co.kr").toString(), "https://www.example.co.kr/");
  assert.equal(normalizeAuditUrl("example.co.kr").toString(), "https://example.co.kr/");
  assert.equal(normalizeAuditUrl("  www.neorakr.com  ").toString(), "https://www.neorakr.com/");
});

test("내부망·로컬 주소는 거부한다", () => {
  const blocked = [
    "http://localhost/",
    "http://localhost:3000/",
    "http://127.0.0.1/",
    "http://127.1/",
    "http://10.0.0.5/",
    "http://172.16.3.4/",
    "http://192.168.0.10/",
    "http://169.254.169.254/latest/meta-data/",
    "http://0.0.0.0/",
    "http://2130706433/",
    "http://0x7f000001/",
    "http://[::1]/",
    "http://[fd00::1]/",
    "http://intranet/",
    "http://nas.local/",
    "http://service.internal/",
  ];
  for (const url of blocked) {
    assert.throws(() => normalizeAuditUrl(url), SeoAuditError, url);
  }
});

test("http/https 외 프로토콜과 이상한 포트는 거부한다", () => {
  assert.throws(() => normalizeAuditUrl("ftp://example.com/"), SeoAuditError);
  assert.throws(() => normalizeAuditUrl("file:///etc/passwd"), SeoAuditError);
  assert.throws(() => normalizeAuditUrl("http://example.com:8080/"), SeoAuditError);
  assert.throws(() => normalizeAuditUrl("http://user:pass@example.com/"), SeoAuditError);
});

test("hostname 판정", () => {
  assert.equal(isBlockedHostname("example.com"), false);
  assert.equal(isBlockedHostname("www.neorakr.com"), false);
  assert.equal(isBlockedHostname("localhost"), true);
  assert.equal(isBlockedHostname("printer"), true);
  assert.equal(isBlockedHostname("192.168.1.1"), true);
});

/* ── HTML 파싱 ─────────────────────────────────────────────────────── */

const LEGACY_HTML = `<!DOCTYPE html>
<html lang="ko"><head>
<meta charset="EUC-KR">
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
<meta property="og:title" content="니오라코리아">
<meta property="og:description" content="">
<meta property="og:image" content="https://www.neorakr.com/img/ogimage_neora.png">
<title>니오라코리아</title>
<link rel="stylesheet" href="/css/reset.css?2026-12-10 오후 12:17:51">
<link rel="stylesheet" href="/css/style.css">
<script src="/js/custom.js?v=1699999999"></script>
</head><body><a href="/member/privacy.html">개인정보처리방침</a></body></html>`;

test("구형 사이트 신호를 잡아낸다", () => {
  const signals = parseHtmlSignals(LEGACY_HTML);
  assert.equal(signals.declaredCharset, "EUC-KR");
  assert.equal(signals.title, "니오라코리아");
  assert.equal(signals.ogTitle, "니오라코리아");
  assert.equal(signals.ogDescription, "");
  assert.equal(signals.ogImage, "https://www.neorakr.com/img/ogimage_neora.png");
  assert.match(signals.viewport, /user-scalable=no/);
  assert.equal(signals.hasJsonLd, false);
  assert.equal(signals.hasManifest, false);
  assert.equal(signals.hasLegalLinks, true);
  assert.equal(signals.cacheBustingRefs.length, 2);
  assert.match(signals.cacheBustingRefs[0] ?? "", /reset\.css\?/);
});

test("정상 사이트 신호를 읽는다", () => {
  const html = `<html lang="ko"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="${"가".repeat(60)}">
<meta property="og:title" content="비자이토">
<meta property="og:description" content="${"나".repeat(40)}">
<meta property="og:image" content="https://www.bizaito.com/og.png">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="stylesheet" href="/style.css?v=3">
<script type="application/ld+json">{"@type":"Organization"}</script>
<title>비자이토</title></head><body>
<a href="/legal#terms">이용약관</a></body></html>`;
  const signals = parseHtmlSignals(html);
  assert.equal(signals.declaredCharset, "utf-8");
  assert.equal(signals.hasManifest, true);
  assert.equal(signals.hasJsonLd, true);
  assert.equal(signals.cacheBustingRefs.length, 0);
  assert.equal(signals.hasLegalLinks, true);
});

/* ── 채점 ──────────────────────────────────────────────────────────── */

function goodSignals() {
  return {
    lang: "ko",
    title: "비자이토",
    declaredCharset: "utf-8",
    metaDescription: "가".repeat(80),
    ogTitle: "비자이토",
    ogDescription: "나".repeat(40),
    ogImage: "https://www.bizaito.com/og.png",
    hasJsonLd: true,
    viewport: "width=device-width, initial-scale=1",
    hasManifest: true,
    hasCanonical: true,
    hasLegalLinks: true,
    assetUrlCount: 4,
    cacheBustingRefs: [],
  };
}

test("모든 항목이 좋으면 100점", () => {
  const result = scoreAudit({
    inputUrl: "https://example.com/",
    finalUrl: "https://example.com/",
    httpStatus: 200,
    responseMs: 400,
    headers: new Headers({
      "cache-control": "public, max-age=600",
      "strict-transport-security": "max-age=31536000",
      server: "cloudflare",
    }),
    signals: goodSignals(),
    encoding: { validUtf8: true, used: "utf-8" },
    robots: { status: 200, text: "User-agent: *\nAllow: /\nSitemap: https://example.com/sitemap.xml" },
    sitemap: { status: 200, text: '<?xml version="1.0"?><urlset></urlset>' },
  });
  assert.equal(result.score, 100);
  assert.equal(result.categories.reduce((sum, category) => sum + category.max, 0), 100);
  assert.equal(result.priorities.length, 0);
});

test("구형 사이트는 항목별로 정확히 감점된다", () => {
  const result = scoreAudit({
    inputUrl: "https://www.neorakr.com/",
    finalUrl: "https://www.neorakr.com/",
    httpStatus: 200,
    responseMs: 900,
    headers: new Headers({
      "cache-control": "private",
      "content-type": "text/html; Charset=euc-kr",
      server: "Microsoft-IIS/10.0",
      "x-powered-by": "ASP.NET",
    }),
    signals: parseHtmlSignals(LEGACY_HTML),
    encoding: { validUtf8: false, used: "euc-kr" },
    robots: { status: 404, text: "" },
    sitemap: { status: 404, text: "" },
  });

  const byId = new Map(result.items.map((item) => [item.id, item]));
  assert.equal(byId.get("charset")?.status, "fail");
  assert.equal(byId.get("charset")?.earned, 0);
  assert.equal(byId.get("robots")?.status, "fail");
  assert.equal(byId.get("sitemap")?.status, "fail");
  assert.equal(byId.get("zoom")?.status, "fail");
  assert.equal(byId.get("cache-busting")?.status, "fail");
  assert.equal(byId.get("manifest")?.status, "fail");
  assert.equal(byId.get("og-description")?.status, "fail");
  assert.equal(byId.get("https")?.status, "pass");
  assert.ok(result.score < 45, `score=${result.score}`);
  // 가장 크게 잃은 항목부터 보여 준다.
  assert.ok((result.priorities[0]?.gain ?? 0) >= (result.priorities[1]?.gain ?? 0));
  assert.ok(result.grade === "심각" || result.grade === "주의");
});

test("robots.txt가 전체를 막으면 통과가 아니라 주의", () => {
  const result = scoreAudit({
    inputUrl: "https://example.com/",
    finalUrl: "https://example.com/",
    httpStatus: 200,
    responseMs: 400,
    headers: new Headers({ "cache-control": "public, max-age=600", "strict-transport-security": "max-age=1" }),
    signals: goodSignals(),
    encoding: { validUtf8: true, used: "utf-8" },
    robots: { status: 200, text: "User-agent: *\nDisallow: /" },
    sitemap: { status: 200, text: "<urlset></urlset>" },
  });
  const robots = result.items.find((item) => item.id === "robots");
  assert.equal(robots?.status, "warn");
  assert.equal(robots?.earned, 4);
});

test("robots.txt 자리에 HTML 오류 페이지가 오면 실패로 본다", () => {
  const result = scoreAudit({
    inputUrl: "https://example.com/",
    finalUrl: "https://example.com/",
    httpStatus: 200,
    responseMs: 400,
    headers: new Headers({ "cache-control": "public, max-age=600" }),
    signals: goodSignals(),
    encoding: { validUtf8: true, used: "utf-8" },
    robots: { status: 200, text: "<html><body>Not found</body></html>" },
    sitemap: { status: 200, text: "<html>error</html>" },
  });
  assert.equal(result.items.find((item) => item.id === "robots")?.status, "fail");
  assert.equal(result.items.find((item) => item.id === "sitemap")?.status, "warn");
});

/* ── 음성으로 말한 주소(마이크) ─────────────────────────────────────── */

test("음성으로 말한 주소를 도메인 주소로 바꾼다", () => {
  const cases = [
    ["www 점 네오라 점 씨오 점 케이알", "www.네오라.co.kr"],
    ["더블유더블유더블유 비자이토 닷컴", "www.비자이토.com"],
    ["네이버 다컴", "네이버.com"],
    ["홈페이지는 example 점 com 입니다", "example.com"],
    ["www.bizaito.com", "www.bizaito.com"],
    ["시오케이알", "co.kr"],
    ["우리회사 점 케이알", "우리회사.kr"],
    ["shop 닷넷", "shop.net"],
    ["https://www점비자이토점컴", "https://www.비자이토.com"],
    ["", ""],
  ];
  for (const [spoken, expected] of cases) {
    assert.equal(spokenAddress(spoken), expected, spoken);
  }
});

test("음성 결과가 주소 모양인지 구분한다", () => {
  assert.equal(looksLikeAddress("www.bizaito.com"), true);
  assert.equal(looksLikeAddress("www.네오라.co.kr"), true);
  assert.equal(looksLikeAddress("비자이토닷컴"), false);
  assert.equal(looksLikeAddress("그냥 말한 문장"), false);
});

/* ── 오류 안내(상태 코드를 그대로 보여 주지 않는다) ─────────────── */

test("HTTP 상태 코드를 사장님이 읽을 수 있는 말로 바꾼다", () => {
  for (const status of [400, 404, 410, 429, 500, 502, 521, 522, 530]) {
    const message = httpFailureMessage(status);
    assert.ok(message.length > 10, String(status));
    assert.ok(!/\b\d{3}\b/.test(message), `${status}: ${message}`);
    assert.ok(!/HTTP|응답을 돌려줬|status/i.test(message), `${status}: ${message}`);
  }
  assert.match(httpFailureMessage(530), /찾을 수 없거나/);
  assert.match(httpFailureMessage(403), /막고 있습니다/);
  assert.match(httpFailureMessage(404), /홈페이지가 없습니다/);
});

/* ── 같은 주소를 반복 이동하는 사이트(2026-12-12 대표님 지시) ─────────── */

function stubFetch(handler) {
  const original = globalThis.fetch;
  globalThis.fetch = handler;
  return () => {
    globalThis.fetch = original;
  };
}

test("같은 주소로 되돌아가는 무한 이동은 쉬운 말 오류로 알린다", async () => {
  const restore = stubFetch(async (input) => new Response(null, { status: 302, headers: { location: String(input) } }));
  try {
    await assert.rejects(
      () => auditWebsite("https://www.oson5.com"),
      (error) => {
        assert.ok(error instanceof SeoAuditError);
        assert.equal(error.code, "redirect_loop");
        assert.equal(error.detail, "loop");
        assert.match(error.message, /이 사이트가 같은 주소를 반복 이동해 검색 로봇이 못 들어가고 있습니다/);
        assert.match(error.message, /치명적 오류/);
        assert.ok(!/리다이렉트|HTTP|302/.test(error.message), error.message);
        return true;
      },
    );
  } finally {
    restore();
  }
});

test("정상적인 주소 정리(다른 주소로 넘기기)는 실패로 보지 않는다", async () => {
  const html = `<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><title>정상 사이트</title></head><body>안녕하세요</body></html>`;
  const restore = stubFetch(async (input) => {
    const url = String(input);
    if (url === "http://example.co.kr/") {
      return new Response(null, { status: 301, headers: { location: "https://example.co.kr/" } });
    }
    if (url === "https://example.co.kr/") {
      return new Response(null, { status: 302, headers: { location: "https://www.example.co.kr/" } });
    }
    if (url.endsWith("/robots.txt")) {
      return new Response("User-agent: *\nAllow: /", { status: 200, headers: { "content-type": "text/plain" } });
    }
    if (url.endsWith("/sitemap.xml")) {
      return new Response("<urlset><url><loc>https://www.example.co.kr/</loc></url></urlset>", {
        status: 200,
        headers: { "content-type": "application/xml" },
      });
    }
    return new Response(html, { status: 200, headers: { "content-type": "text/html; charset=utf-8" } });
  });
  try {
    const result = await auditWebsite("http://example.co.kr");
    assert.equal(result.finalUrl, "https://www.example.co.kr/");
    assert.equal(result.httpStatus, 200);
    assert.ok(result.score > 0);
  } finally {
    restore();
  }
});

test("접속 불가 안내는 개발자 용어 없이 원인·해결을 함께 준다", () => {
  const loop = redirectBlockedGuide("www.oson5.com", "loop");
  assert.match(loop.headline, /같은 주소를 반복 이동/);
  assert.match(loop.reason, /쿠키 없는 검색 로봇/);
  assert.match(loop.reason, /서버와 호스팅 설정을 점검/);
  assert.equal(loop.flow.length, 3);
  assert.ok(loop.fixes.length >= 2);
  assert.match(loop.requestText, /www\.oson5\.com/);
  const chain = redirectBlockedGuide("www.example.com", "chain");
  assert.match(chain.headline, /주소를 계속 바꿔/);
  for (const guide of [loop, chain]) {
    const text = [guide.headline, guide.reason, ...guide.flow, ...guide.fixes, guide.requestText].join(" ");
    assert.ok(!/리다이렉트|HTTP 상태|302|301/i.test(text), text);
  }
});
