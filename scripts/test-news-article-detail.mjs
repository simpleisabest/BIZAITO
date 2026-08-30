import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const route = fs.readFileSync("src/app/[locale]/news/[slug]/page.tsx", "utf8");
const fixture = fs.readFileSync("src/lib/news/article-detail-fixture.ts", "utf8");

test("canonical article route and publication guard exist", () => {
  assert.match(route, /approvedNewsTranslations/);
  assert.match(route, /contentStatus: "PUBLISHED"/);
  assert.match(route, /notFound\(\)/);
});
test("article detail includes transparent source, answer, CTA and ad foundations", () => {
  for (const term of ["출처 및 검증", "핵심 요약", "BizaitoContextBanner", "ARTICLE_30", "ARTICLE_70", "ARTICLE_END"]) assert.match(route, new RegExp(term));
  assert.match(fixture, /disclosureLabels/);
});
test("video and attribution safety remain external/foundation only", () => {
  assert.doesNotMatch(route, /video\s*(upload|binary|stream|proxy)/i);
  assert.doesNotMatch(route, /reporter[_-]?id|user[_-]?id|anonymous[_-]?visitor/i);
});
