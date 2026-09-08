import assert from "node:assert/strict";
import test from "node:test";
import { contextHelpSlug, helpArticles, helpCategories, helpCategoryLabel, searchHelp } from "../src/lib/help/catalog.ts";
import { readFileSync } from "node:fs";

const naturalQueries = new Map([
  ["로그인이 안돼요", "login-troubleshooting"],
  ["엑셀 올리기", "data-start"],
  ["기사 쓰기", "reporter-workflow"],
  ["센터 정산", "center-operations"],
  ["강사 등록", "instructor-registration"],
  ["추천 수익", "referral-program"],
]);

test("natural-language help search resolves the intended article", () => {
  for (const [query, slug] of naturalQueries) assert.ok(searchHelp(query).some(article => article.slug === slug), query);
});

test("legacy instructor taxonomy remains searchable while user-facing copy uses the official role", () => {
  const article = helpArticles.find(item => item.slug === "instructor-registration");
  assert.equal(article?.category, "강사");
  assert.deepEqual(article?.audience, ["member", "instructor"]);
  assert.equal(helpCategoryLabel("강사"), "Consultant");
  assert.ok(searchHelp("강사 등록").some(item => item.slug === "instructor-registration"));
  assert.match(article?.title ?? "", /Consultant/);
  assert.doesNotMatch(`${article?.title} ${article?.summary} ${Object.values(article?.sections ?? {}).join(" ")}`, /강사/);
});

test("help taxonomy is complete and published", () => {
  assert.equal(helpCategories.length, 15);
  for (const article of helpArticles) {
    assert.ok(article.helpId && article.slug && article.title && article.summary);
    assert.ok(article.category && article.subcategory && article.updatedAt);
    assert.ok(article.keywords.length && article.aliases.length && article.relatedRoutes.length);
    assert.ok(article.relatedFeatures.length && article.audience.length);
    assert.equal(article.locale, "ko");
    assert.equal(article.status, "published");
    assert.equal(article.sections.how.length > 0, true);
  }
});

test("context help selects the nearest task-specific article", () => {
  assert.equal(contextHelpSlug("/ko/news/write"), "reporter-workflow");
  assert.equal(contextHelpSlug("/ko/news/example"), "using-news");
  assert.equal(contextHelpSlug("/login"), "login-troubleshooting");
  assert.equal(contextHelpSlug("/ko/data"), "data-start");
  assert.equal(contextHelpSlug("/ko/center"), "center-operations");
  assert.equal(contextHelpSlug("/admin/news"), "admin-operations");
  assert.equal(contextHelpSlug("/ko/organizations"), "organization-registration");
  assert.equal(contextHelpSlug("/payment"), "payment-and-refunds");
  assert.equal(contextHelpSlug("/settlement"), "settlement-guide");
});

test("Help hero keeps search visually primary across breakpoints", () => {
  const page = readFileSync(new URL("../src/app/[locale]/help/page.tsx", import.meta.url), "utf8");
  assert.match(page, /text-\[11px\][\s\S]*sm:text-xs/);
  assert.match(page, /text-\[30px\][\s\S]*sm:text-\[36px\][\s\S]*lg:text-\[42px\]/);
  assert.match(page, /py-9[\s\S]*sm:py-12[\s\S]*lg:py-14/);
  assert.match(page, /mt-5"><HelpSearch/);
  assert.doesNotMatch(page, /text-5xl|sm:py-20/);
});
