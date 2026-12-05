import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import {
  PIXEL_CONSENT_COOKIE,
  PIXEL_VISITOR_COOKIE,
  deniedPixelConsent,
  evaluatePixelEligibility,
  parsePixelConsent,
  serializePixelConsent,
} from "../src/lib/pixel/consent.ts";
import {
  normalizePixelEvent,
  normalizePixelPath,
  sanitizePixelMetadata,
} from "../src/lib/pixel/events.ts";
import { SITE_GA4_MEASUREMENT_ID, externalPixelConfig, resolvedExternalPixelConfig } from "../src/lib/pixel/external.ts";
import {
  handlePixelConsentRequest,
  handlePixelEventRequest,
  pixelStatus,
  resetPixelRateLimits,
} from "../src/lib/pixel/server.ts";
import { pixelStats, resetPixelStore } from "../src/lib/pixel/sink.ts";

const ENDPOINT = "https://bizaito.com/api/pixel/event";

function request(init = {}) {
  return new Request(init.url ?? ENDPOINT, {
    method: init.method ?? "POST",
    headers: { "content-type": "application/json", ...(init.headers ?? {}) },
    body: init.body === undefined ? undefined : typeof init.body === "string" ? init.body : JSON.stringify(init.body),
  });
}

function cookieHeader(state) {
  return { cookie: `${PIXEL_CONSENT_COOKIE}=${serializePixelConsent(state)}` };
}

const granted = { analytics: true, advertising: true, marketing: true };

test("동의 쿠키가 없거나 깨졌으면 전부 거부다(공개 메커니즘 Fail-Closed)", () => {
  assert.deepEqual(parsePixelConsent(undefined), deniedPixelConsent);
  assert.deepEqual(parsePixelConsent(""), deniedPixelConsent);
  assert.deepEqual(parsePixelConsent("not-json"), deniedPixelConsent);
  assert.deepEqual(parsePixelConsent(encodeURIComponent("[]")), deniedPixelConsent);
  assert.deepEqual(parsePixelConsent(encodeURIComponent('{"analytics":"yes","advertising":1}')), deniedPixelConsent);
  assert.deepEqual(parsePixelConsent("%E0%A4%A"), deniedPixelConsent);
});

test("동의 직렬화는 true 만 보존하고 재해석된다", () => {
  const raw = serializePixelConsent({ analytics: true, advertising: false, marketing: "yes" });
  assert.deepEqual(parsePixelConsent(raw), { analytics: true, advertising: false, marketing: false });
});

test("동의가 없으면 식별·리타게팅·발송 대상이 아니다", () => {
  const denied = evaluatePixelEligibility(deniedPixelConsent);
  assert.equal(denied.identified, false);
  assert.equal(denied.retargetingEligible, false);
  assert.equal(denied.messagingEligible, false);

  const analyticsOnly = evaluatePixelEligibility({ analytics: true, advertising: false, marketing: false });
  assert.equal(analyticsOnly.identified, true);
  assert.equal(analyticsOnly.retargetingEligible, false);

  const all = evaluatePixelEligibility(granted);
  assert.equal(all.retargetingEligible, true);
  assert.equal(all.messagingEligible, true);
});

test("이벤트 이름은 공통 이름과 저장소 별칭만 허용한다", () => {
  for (const name of ["page_view", "signup_start", "signup_complete", "cta_click", "retargeting_eligible"]) {
    assert.equal(normalizePixelEvent(name), name);
  }
  assert.equal(normalizePixelEvent("SIGNUP_COMPLETED"), "signup_complete");
  assert.equal(normalizePixelEvent("view_landing"), "page_view");
  assert.equal(normalizePixelEvent("purchase"), null);
  assert.equal(normalizePixelEvent(""), null);
  assert.equal(normalizePixelEvent(42), null);
});

test("경로는 쿼리·해시·호스트를 버리고 메타데이터는 PII 를 통과시키지 않는다", () => {
  assert.equal(normalizePixelPath("https://bizaito.com/signup?email=a@b.com#step"), "/signup");
  assert.equal(normalizePixelPath("/store?utm=x"), "/store");
  assert.equal(normalizePixelPath(""), "/");
  assert.equal(normalizePixelPath("signup/"), "/signup");

  const metadata = sanitizePixelMetadata({
    surface: "hero",
    position: 2,
    path: "/pricing?email=a@b.com",
    email: "a@b.com",
    phone: "010-0000-0000",
    name: "홍길동",
    userId: "u_1",
    ip: "1.2.3.4",
  });
  assert.deepEqual(metadata, { surface: "hero", position: 2, path: "/pricing" });
});

test("동의 없는 이벤트는 익명 집계만 남고 방문자 쿠키를 만들지 않는다", async () => {
  resetPixelStore();
  resetPixelRateLimits();
  const spec = await handlePixelEventRequest(request({ body: { event: "page_view", path: "/?email=a@b.com" } }));
  assert.equal(spec.status, 200);
  assert.equal(spec.body.recorded, true);
  assert.equal(spec.body.identified, false);
  assert.equal(spec.body.retargetingEligible, false);
  assert.equal(spec.cookies.length, 0);
  assert.equal(pixelStats().total, 1);
});

test("동의가 있으면 불투명 방문자 ID를 발급하고 재방문을 이어 센다", async () => {
  resetPixelStore();
  resetPixelRateLimits();
  const first = await handlePixelEventRequest(
    request({ headers: cookieHeader(granted), body: { event: "signup_complete", path: "/signup" } }),
  );
  assert.equal(first.body.identified, true);
  assert.equal(first.body.retargetingEligible, true);
  const issued = first.cookies.find((cookie) => cookie.name === PIXEL_VISITOR_COOKIE);
  assert.ok(issued);
  assert.match(issued.value, /^pxv_[a-zA-Z0-9]{8,64}$/);

  const second = await handlePixelEventRequest(
    request({
      headers: { ...cookieHeader(granted), cookie: `${PIXEL_CONSENT_COOKIE}=${serializePixelConsent(granted)}; ${PIXEL_VISITOR_COOKIE}=${issued.value}` },
      body: { event: "page_view", path: "/dashboard" },
    }),
  );
  assert.equal(second.body.returning, true);
  assert.equal(pixelStats().byEvent.revisit, 1, "재방문 이벤트가 별도로 남는다");
});

test("동의가 철회되면 방문자 쿠키를 즉시 지운다", async () => {
  resetPixelStore();
  resetPixelRateLimits();
  const spec = await handlePixelEventRequest(
    request({
      headers: { cookie: `${PIXEL_VISITOR_COOKIE}=pxv_abcdefgh12345678` },
      body: { event: "page_view", path: "/" },
    }),
  );
  assert.equal(spec.body.identified, false);
  const cleared = spec.cookies.find((cookie) => cookie.name === PIXEL_VISITOR_COOKIE);
  assert.ok(cleared);
  assert.equal(cleared.maxAge, 0);
});

test("동의 기록 API 는 명시된 목적만 남기고 식별 불가면 방문자 쿠키를 지운다", async () => {
  const cleared = await handlePixelConsentRequest(
    request({
      url: "https://bizaito.com/api/pixel/consent",
      headers: { cookie: `${PIXEL_VISITOR_COOKIE}=pxv_abcdefgh12345678` },
      body: { analytics: false, advertising: false, marketing: false },
    }),
  );
  assert.equal(cleared.body.identified, false);
  assert.equal(cleared.cookies.find((cookie) => cookie.name === PIXEL_VISITOR_COOKIE)?.maxAge, 0);
  const consentCookie = cleared.cookies.find((cookie) => cookie.name === PIXEL_CONSENT_COOKIE);
  assert.ok(consentCookie);
  assert.deepEqual(parsePixelConsent(consentCookie.value), deniedPixelConsent);

  const grantedSpec = await handlePixelConsentRequest(
    request({ url: "https://bizaito.com/api/pixel/consent", body: granted }),
  );
  const stored = grantedSpec.cookies.find((cookie) => cookie.name === PIXEL_CONSENT_COOKIE);
  assert.deepEqual(parsePixelConsent(stored?.value), granted);
});

test("알 수 없는 이벤트·교차 출처·큰 본문은 거부한다", async () => {
  resetPixelRateLimits();
  const unknown = await handlePixelEventRequest(request({ body: { event: "purchase" } }));
  assert.equal(unknown.status, 400);

  const foreign = await handlePixelEventRequest(
    request({ headers: { origin: "https://evil.example" }, body: { event: "page_view" } }),
  );
  assert.equal(foreign.status, 403);

  const huge = await handlePixelEventRequest(request({ body: { event: "page_view", metadata: { surface: "x".repeat(5000) } } }));
  assert.equal(huge.status, 413);

  const wrongType = await handlePixelEventRequest(
    new Request(ENDPOINT, { method: "POST", headers: { "content-type": "text/plain" }, body: "page_view" }),
  );
  assert.equal(wrongType.status, 415);
});

test("상태 조회는 fail-closed 정책과 외부 슬롯 설정 여부를 노출한다", () => {
  const previousMeta = process.env.NEXT_PUBLIC_META_PIXEL_ID;
  const previousGa = process.env.NEXT_PUBLIC_GA_ID;
  delete process.env.NEXT_PUBLIC_META_PIXEL_ID;
  delete process.env.NEXT_PUBLIC_GA_ID;
  const status = pixelStatus(new Request(ENDPOINT));
  assert.equal(status.body.policy, "fail-closed");
  // GA4 ships as the site default (SITE_GA4_MEASUREMENT_ID) even without an env var;
  // the script is still withheld until the visitor consents to analytics.
  assert.deepEqual(status.body.externalPixels, { meta: false, ga4: true });
  assert.equal(status.body.consent.analytics, false);
  if (previousMeta !== undefined) process.env.NEXT_PUBLIC_META_PIXEL_ID = previousMeta;
  if (previousGa !== undefined) process.env.NEXT_PUBLIC_GA_ID = previousGa;
});

test("외부 픽셀은 유효한 ID 가 있을 때만 로드 대상이 된다", () => {
  assert.deepEqual(externalPixelConfig(undefined, undefined), { meta: null, ga4: null });
  assert.deepEqual(externalPixelConfig("", " "), { meta: null, ga4: null });
  assert.deepEqual(externalPixelConfig("not-a-pixel", "UA-1"), { meta: null, ga4: null });
  assert.deepEqual(externalPixelConfig("123456789012345", "G-ABCDE12345"), {
    meta: "123456789012345",
    ga4: "G-ABCDE12345",
  });
});

test("사이트 기본 GA4 속성은 환경변수가 없어도 적용되고, 환경변수가 있으면 그 값이 우선한다", () => {
  assert.equal(SITE_GA4_MEASUREMENT_ID, "G-PNS7S2W46P");
  assert.deepEqual(resolvedExternalPixelConfig(undefined, undefined), { meta: null, ga4: SITE_GA4_MEASUREMENT_ID });
  assert.deepEqual(resolvedExternalPixelConfig(undefined, "G-OVERRIDE1"), { meta: null, ga4: "G-OVERRIDE1" });
  assert.deepEqual(resolvedExternalPixelConfig("123456789012345", "not-a-property"), {
    meta: "123456789012345",
    ga4: SITE_GA4_MEASUREMENT_ID,
  });
});

test("레이아웃에 픽셀이 마운트되고 API 라우트·컴포넌트가 존재한다", () => {
  const layout = readFileSync("src/app/layout.tsx", "utf8");
  assert.match(layout, /<PixelTracker \/>/);
  const component = readFileSync("src/components/pixel/pixel-tracker.tsx", "utf8");
  assert.match(component, /startPixelTracking/);
  const route = readFileSync("src/app/api/pixel/event/route.ts", "utf8");
  assert.match(route, /handlePixelEventRequest/);
  const signupForm = readFileSync("src/components/auth/signup-form.tsx", "utf8");
  assert.match(signupForm, /signup_complete/);
  assert.match(signupForm, /setPixelConsent/);
});
