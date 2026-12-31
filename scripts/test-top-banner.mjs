import assert from "node:assert/strict";
import test from "node:test";

import { defaultRotation, defaultSlot, topBannerLabels } from "../src/lib/top-banner/defaults.ts";
import {
  contrastRatio,
  isBannerInSchedule,
  kstDayIndex,
  localizeBanner,
  normalizeLang,
  resolveBanner,
  rotationIndexFor,
  validateBannerInput,
} from "../src/lib/top-banner/resolve.ts";

/**
 * 전 사이트 통합 상단 배너 규칙 테스트.
 *
 * DB·네트워크 없이 계산만 검사한다. 화면(패밀리 사이트)이 기대하는 계약,
 * 게시 기간, 로테이션, 저장 입력 검증, 영어 문구를 확인한다.
 */

test("슬롯이 꺼져 있으면 어떤 배너도 내보내지 않는다", () => {
  const resolved = resolveBanner({ ...defaultSlot, enabled: false }, defaultRotation);
  assert.equal(resolved.active, null);
  assert.equal(resolved.rotationIndex, null);
});

test("게시 기간 안이면 직접 지정 배너를 그대로 쓴다", () => {
  const now = new Date("2026-12-09T09:00:00+09:00");
  const active = resolveBanner(defaultSlot, defaultRotation, now);
  assert.equal(active.active?.title, defaultSlot.banner.title);
  assert.equal(active.active?.active, true);
  assert.equal(active.rotationIndex, null);
});

test("기간 전·기간 후에는 로테이션으로 넘어간다", () => {
  const slot = {
    ...defaultSlot,
    banner: {
      ...defaultSlot.banner,
      startsAt: "2026-12-20T00:00:00.000Z",
      endsAt: "2026-12-21T00:00:00.000Z",
    },
  };
  const before = resolveBanner(slot, defaultRotation, new Date("2026-12-19T23:59:59Z"));
  assert.ok(before.active);
  assert.equal(before.rotationIndex !== null, true);
  assert.ok(defaultRotation.some((item) => item.id === before.active?.id));

  const after = resolveBanner(slot, defaultRotation, new Date("2026-12-21T00:00:00Z"));
  assert.ok(after.active);
  assert.equal(after.rotationIndex !== null, true);
  assert.ok(defaultRotation.some((item) => item.id === after.active?.id));
});

test("기간 경계: 시작 시각은 포함, 종료 시각은 제외", () => {
  const banner = { startsAt: "2026-12-09T00:00:00.000Z", endsAt: "2026-12-10T00:00:00.000Z" };
  assert.equal(isBannerInSchedule(banner, new Date("2026-12-09T00:00:00.000Z")), true);
  assert.equal(isBannerInSchedule(banner, new Date("2026-12-09T23:59:59.000Z")), true);
  assert.equal(isBannerInSchedule(banner, new Date("2026-12-10T00:00:00.000Z")), false);
  assert.equal(isBannerInSchedule({ startsAt: null, endsAt: null }, new Date()), true);
});

test("로테이션을 끄고 기간도 아니면 배너를 띄우지 않는다", () => {
  const slot = {
    ...defaultSlot,
    rotationEnabled: false,
    banner: { ...defaultSlot.banner, startsAt: "2027-01-01T00:00:00.000Z", endsAt: null },
  };
  assert.equal(resolveBanner(slot, defaultRotation, new Date("2026-12-09T00:00:00Z")).active, null);
});

test("로테이션 순번은 한국 시간 하루 단위로만 바뀐다", () => {
  const morning = new Date("2026-12-09T00:30:00+09:00");
  const evening = new Date("2026-12-09T23:30:00+09:00");
  const nextMorning = new Date("2026-12-10T00:30:00+09:00");
  assert.equal(kstDayIndex(morning), kstDayIndex(evening));
  assert.notEqual(kstDayIndex(morning), kstDayIndex(nextMorning));
  assert.equal(rotationIndexFor(morning, 5), kstDayIndex(morning) % 5);
  assert.equal(rotationIndexFor(morning, 0), 0);
});

test("기본 로테이션은 대표님 주력 서비스 5곳을 모두 담는다", () => {
  const hrefs = defaultRotation.map((item) => item.href);
  for (const expected of [
    "https://dolpini.com",
    "https://autoaction.site",
    "https://sajumaster.club",
    "https://play.bizaito.com",
    "https://fund.bizaito.com",
    "https://rental.bizaito.com",
  ]) {
    assert.ok(hrefs.includes(expected), `${expected} 누락`);
  }
  for (const item of defaultRotation) {
    assert.equal(item.sponsorType, "self");
    assert.ok(item.translations?.en?.title, `${item.id} 영어 문구 누락`);
  }
});

test("영어 화면은 영어 문구를, 번역이 없으면 원문을 쓴다", () => {
  assert.equal(normalizeLang("en-US"), "en");
  assert.equal(normalizeLang("ko"), "ko");
  assert.equal(normalizeLang(null), "ko");
  const english = localizeBanner(defaultRotation[0], "en");
  assert.match(english.title, /[A-Za-z]/);
  assert.notEqual(english.title, defaultRotation[0].title);
  const noTranslation = localizeBanner({ ...defaultRotation[0], translations: undefined }, "en");
  assert.equal(noTranslation.title, defaultRotation[0].title);
  assert.equal(localizeBanner(defaultRotation[0], "ko").title, defaultRotation[0].title);
  assert.ok(topBannerLabels.en.close && topBannerLabels.ko.close);
});

test("저장 입력: https 주소만 허용하고 위험한 링크는 막는다", () => {
  const base = {
    enabled: true,
    rotationEnabled: true,
    badge: "NEW",
    title: "테스트 배너",
    subtitle: "부제",
    ctaLabel: "보기",
    href: "https://www.bizaito.com/neora",
    bgColor: "#101B3C",
    textColor: "#FFFFFF",
    sponsorType: "self",
    startsAt: null,
    endsAt: null,
  };
  const ok = validateBannerInput(base);
  assert.equal(ok.ok, true);

  for (const href of ["javascript:alert(1)", "http://example.com", "https://user:pw@example.com", "not-a-url", "https://localhost"]) {
    const result = validateBannerInput({ ...base, href });
    assert.equal(result.ok, false, `${href} 가 통과하면 안 된다`);
  }
});

test("저장 입력: 제목·색·기간을 검증한다", () => {
  const base = {
    enabled: true,
    rotationEnabled: true,
    badge: "AD",
    title: "제목",
    subtitle: "",
    ctaLabel: "",
    href: "https://example.com",
    bgColor: "#101B3C",
    textColor: "#FFFFFF",
    sponsorType: "external",
    startsAt: null,
    endsAt: null,
  };
  assert.equal(validateBannerInput({ ...base, title: "   " }).ok, false);
  assert.equal(validateBannerInput({ ...base, bgColor: "navy" }).ok, false);
  assert.equal(validateBannerInput({ ...base, textColor: "#12" }).ok, false);
  assert.equal(
    validateBannerInput({ ...base, startsAt: "2026-12-10T00:00:00Z", endsAt: "2026-12-09T00:00:00Z" }).ok,
    false,
  );

  const long = validateBannerInput({ ...base, title: "가".repeat(120) });
  assert.equal(long.ok, true);
  assert.equal(long.ok && long.value.title.length, 70);

  const lowContrast = validateBannerInput({ ...base, bgColor: "#FFFFFF", textColor: "#FFFFFE" });
  assert.equal(lowContrast.ok, true);
  assert.equal(lowContrast.ok && lowContrast.warnings.length > 0, true);
});

test("명암 대비를 계산한다", () => {
  assert.equal(Math.round(contrastRatio("#FFFFFF", "#000000") ?? 0), 21);
  assert.equal(Math.round(contrastRatio("#101B3C", "#FFFFFF") ?? 0) >= 15, true);
  assert.equal(contrastRatio("navy", "#FFFFFF"), null);
});

test("기본 슬롯은 켜져 있고 돌피니(dolpini.com)를 가리킨다", () => {
  assert.equal(defaultSlot.enabled, true);
  assert.equal(defaultSlot.rotationEnabled, true);
  assert.equal(defaultSlot.banner.href, "https://dolpini.com");
});

test("기본 슬롯도 영어 화면에서는 영어 문구로 내려간다", () => {
  const en = resolveBanner(defaultSlot, defaultRotation, new Date("2026-12-09T12:00:00+09:00"), "en");
  assert.ok(en.active);
  assert.match(en.active.title, /[A-Za-z]/);
  assert.notEqual(en.active.title, defaultSlot.banner.title);
  const ko = resolveBanner(defaultSlot, defaultRotation, new Date("2026-12-09T12:00:00+09:00"), "ko");
  assert.equal(ko.active?.title, defaultSlot.banner.title);
});
