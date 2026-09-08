import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import { pathToFileURL } from "node:url";
import { supportedLocales, defaultLocale, fallbackLocale, normalizeLocale, availableTranslationLocales } from "../src/lib/i18n/config.ts";
import { canPublishTranslation, translationState, translationHreflang } from "../src/lib/i18n/contracts.ts";

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) return { url: pathToFileURL(`src/${specifier.slice(2)}.ts`).href, shortCircuit: true };
    return nextResolve(specifier, context);
  },
});
const { localizedArticleSchema, localizedMetadata } = await import("../src/lib/i18n/seo.ts");

test("supported locales and normalization are explicit", () => {
  assert.equal(supportedLocales.length, 8); assert.equal(defaultLocale, "ko"); assert.equal(fallbackLocale, "en"); assert.equal(normalizeLocale("zh-cn"), "zh-CN"); assert.equal(normalizeLocale("xx"), null);
});

test("translation source version prevents stale publication", () => {
  const translation = { contentId: "t", translationGroupId: "g", originalContentId: "o", originalLocale: "ko", locale: "en", translationStatus: "APPROVED", translationMethod: "HUMAN", translatorReference: "r", reviewerReference: "e", sourceVersion: 1, translationVersion: 1, translatedAt: "now", reviewedAt: "now", publishedAt: "now" };
  assert.equal(translationState(2, translation), "OUTDATED"); assert.equal(canPublishTranslation(2, translation), false); assert.equal(canPublishTranslation(1, translation), true);
});

test("hreflang and localized structured data only use approved translations", () => {
  assert.deepEqual(availableTranslationLocales("physical-ai-foundation"), ["ko", "en"]);
  assert.deepEqual(translationHreflang("physical-ai-foundation", "https://bizaito.com", ["ko", "en"]).map((item) => item.locale), ["ko", "en"]);
  assert.equal(localizedArticleSchema({ locale: "en", headline: "A", description: "D", canonicalUrl: "https://bizaito.com/en/news/a", author: "E", originalLanguage: "ko", translationStatus: "PUBLISHED" }).inLanguage, "en");
  assert.equal(localizedMetadata({ locale: "ko", title: "T", description: "D", canonicalPath: "/ko/news/a" }).openGraph.locale, "ko");
});

test("locale routes and admin preview are isolated", async () => {
  const route = await readFile("src/app/[locale]/news/[slug]/page.tsx", "utf8"); const admin = await readFile("src/app/admin-preview/global-content/page.tsx", "utf8");
  assert.match(route, /approvedNewsTranslations/); assert.match(route, /notFound/); assert.match(admin, /FOUNDATION · PREVIEW/); assert.match(admin, /8/);
});
