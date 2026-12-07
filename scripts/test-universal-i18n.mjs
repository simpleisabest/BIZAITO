import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { LOCALE_COUNT, LOCALES, RTL_LOCALES, normalizeLocale } from "../packages/global-i18n-70/src/locales.ts";
import { defaultLocale, normalizeLocale as normalizeSiteLocale, supportedLocales } from "../src/lib/i18n/config.ts";
import {
  LANGUAGE_PREFERENCE_KEY,
  hasLocalizedPage,
  isPublishedLanguage,
  languageTarget,
  localeFromPath,
  pathWithoutLocale,
  publishedLanguageCodes,
  readStoredLanguage,
  storeLanguage,
} from "../src/lib/i18n/language-targets.ts";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("공통 엔진 레지스트리는 표준 30개 언어·RTL 2개다", () => {
  assert.equal(LOCALE_COUNT, 30);
  assert.equal(LOCALES.length, 30);
  const codes = LOCALES.map((locale) => locale.code);
  assert.equal(new Set(codes).size, 30, "언어 코드 중복");
  assert.deepEqual(
    LOCALES.filter((locale) => locale.dir === "rtl").map((locale) => locale.code).sort(),
    [...RTL_LOCALES].sort(),
  );
  assert.deepEqual([...RTL_LOCALES].sort(), ["ar", "he"]);
  for (const locale of LOCALES) {
    assert.ok(locale.nativeName.length > 0, `${locale.code} 자국명 없음`);
    assert.ok(locale.englishName.length > 0, `${locale.code} 영어명 없음`);
  }
});

test("실제 번역 페이지가 있는 8개 언어는 모두 엔진 레지스트리에 있다", () => {
  assert.equal(supportedLocales.length, 8);
  assert.equal(defaultLocale, "ko");
  assert.equal(publishedLanguageCodes, supportedLocales);
  const engineCodes = new Set(LOCALES.map((locale) => locale.code));
  for (const code of supportedLocales) {
    assert.ok(engineCodes.has(code), `${code}가 엔진 레지스트리에 없다`);
    assert.ok(isPublishedLanguage(code));
  }
  assert.equal(isPublishedLanguage("ar"), false);
  assert.equal(isPublishedLanguage("xx"), false);
  assert.equal(isPublishedLanguage(null), false);
});

test("언어 코드 정규화는 별칭·지역 변형을 받아들인다", () => {
  assert.equal(normalizeLocale("en-US"), "en");
  assert.equal(normalizeLocale("zh-Hant"), "zh-TW");
  assert.equal(normalizeLocale("iw"), "he");
  assert.equal(normalizeLocale("in"), "id");
  assert.equal(normalizeLocale("fil"), null);
  assert.equal(normalizeLocale("fa"), null, "30개 목록에서 뺀 언어");
  assert.equal(normalizeLocale("xx-YY"), null);
  assert.equal(normalizeSiteLocale("zh-cn"), "zh-CN");
  assert.equal(normalizeSiteLocale("ar"), null, "번역 페이지가 없는 언어는 BIZAITO 로케일이 아니다");
});

test("주소에서 로케일을 떼고 다시 붙인다", () => {
  assert.equal(localeFromPath("/"), "ko");
  assert.equal(localeFromPath("/store"), "ko");
  assert.equal(localeFromPath("/en"), "en");
  assert.equal(localeFromPath("/ja/news"), "ja");
  assert.equal(pathWithoutLocale("/"), "/");
  assert.equal(pathWithoutLocale("/ko"), "/");
  assert.equal(pathWithoutLocale("/en/news"), "/news");
  assert.equal(pathWithoutLocale("/store"), "/store");
  assert.equal(pathWithoutLocale("/en/news/hello"), "/news/hello");
});

test("번역 페이지가 없는 화면은 그 언어의 홈으로 보낸다(404 금지)", () => {
  // 번역 페이지가 있는 경로: 홈·뉴스
  assert.equal(hasLocalizedPage("/"), true);
  assert.equal(hasLocalizedPage("/ko/news"), true);
  assert.equal(hasLocalizedPage("/news/hello"), true);
  assert.equal(hasLocalizedPage("/store"), false);
  assert.equal(hasLocalizedPage("/en/store"), false);

  assert.equal(languageTarget("/", "en"), "/en");
  assert.equal(languageTarget("/ko", "ja"), "/ja");
  assert.equal(languageTarget("/news", "vi"), "/vi/news");
  assert.equal(languageTarget("/en/news/hello", "ja"), "/ja/news/hello");

  // 기존 한국어 전용 라우트는 번역본이 없으므로 언어 홈으로 보낸다.
  assert.equal(languageTarget("/store", "en"), "/en");
  assert.equal(languageTarget("/ko/store", "ja"), "/ja");
  assert.equal(languageTarget("/sponsor", "zh-CN"), "/zh-CN");
  assert.equal(languageTarget("/cloudtem/thanks", "fr"), "/fr");
});

test("언어 선택은 저장되고, 깨진 값은 무시한다", () => {
  const memory = new Map();
  const storage = {
    getItem: (key) => (memory.has(key) ? memory.get(key) : null),
    setItem: (key, value) => memory.set(key, value),
  };
  assert.equal(LANGUAGE_PREFERENCE_KEY, "bizaito.language");
  assert.equal(readStoredLanguage(storage), null);
  storeLanguage(storage, "ar");
  assert.equal(readStoredLanguage(storage), "ar");
  assert.equal(readStoredLanguage({ getItem: () => "x".repeat(40) }), null);
  assert.equal(readStoredLanguage({ getItem: () => "  " }), null);
  assert.equal(
    readStoredLanguage({
      getItem: () => {
        throw new Error("blocked");
      },
    }),
    null,
  );
  assert.doesNotThrow(() =>
    storeLanguage(
      {
        setItem: () => {
          throw new Error("quota");
        },
      },
      "ar",
    ),
  );
});

test("헤더·푸터가 같은 30개 언어 선택기를 쓰고, 엔진은 file: 의존성으로 연결된다", () => {
  const header = read("src/components/layout/language-selector.tsx");
  const footer = read("src/components/layout/footer.tsx");
  const picker = read("src/components/layout/global-language-picker.tsx");
  const nextConfig = read("next.config.ts");
  const globals = read("src/app/globals.css");
  const pkg = JSON.parse(read("package.json"));

  assert.match(header, /GlobalLanguagePicker/);
  assert.match(footer, /GlobalLanguagePicker/);
  assert.match(picker, /global-i18n-70\/picker/);
  assert.match(picker, /persistKey="bizaito.language"/);
  assert.match(picker, /isPublishedLanguage/);
  assert.match(nextConfig, /transpilePackages: \["global-i18n-70"\]/);
  assert.match(globals, /@source "\.\.\/\.\.\/packages\/global-i18n-70\/src"/);
  assert.equal(pkg.dependencies["global-i18n-70"], "file:packages/global-i18n-70");
  assert.equal(pkg.scripts["test:universal-i18n"], "node --experimental-strip-types --import ./scripts/test-loader.mjs --test scripts/test-universal-i18n.mjs");
});

test("신뢰 원칙(무단 수집·불법 스팸 0%)은 랜딩과 푸터에 함께 보인다", () => {
  const trust = read("src/config/trust.ts");
  const home = read("src/app/page.tsx");
  const footer = read("src/components/layout/footer.tsx");

  assert.match(trust, /무단 수집·불법 스팸 0%/);
  assert.match(trust, /광고 수신 동의 없는 전화번호·개인정보 수집 및 무단 발송을 일절 하지 않습니다/);
  assert.match(home, /trustPrinciple\.badge/);
  assert.match(home, /trustPrinciple\.statement/);
  assert.match(footer, /trustPrinciple\.badge/);
});

test("기존 한국어 기본 라우트는 그대로 남아 있다", () => {
  const routes = [
    "src/app/store/page.tsx",
    "src/app/cloudtem/page.tsx",
    "src/app/news/page.tsx",
    "src/app/sponsor/page.tsx",
    "src/app/faq/page.tsx",
    "src/app/studio/ebook/page.tsx",
  ];
  for (const route of routes) {
    assert.doesNotThrow(() => read(route), `${route} 없음`);
  }
  const config = read("src/lib/i18n/config.ts");
  assert.match(config, /supportedLocales = \["ko", "en", "ja", "zh-CN", "es", "de", "fr", "vi"\]/);
});
