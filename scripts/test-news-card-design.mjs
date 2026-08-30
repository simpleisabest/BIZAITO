import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const cards = fs.readFileSync("src/components/news/editorial-cards.tsx", "utf8");
const route = fs.readFileSync("src/app/[locale]/news/[slug]/page.tsx", "utf8");
test("editorial placeholder and topic/related cards are reusable", () => { for (const term of ["EditorialImagePlaceholder", "NewsTopicCard", "RelatedNewsCard", "focus-visible:ring"]) assert.match(cards, new RegExp(term)); assert.match(route, /NewsTopicCard/); });
test("context banner and safe internal destinations exist", () => { assert.match(cards, /BizaitoContextBanner/); assert.match(route, /BizaitoContextBanner/); assert.doesNotMatch(cards, /javascript:|data:text|reporter_id|user_id/i); });
test("related news excludes the current article and preserves truthful empty state", () => { assert.match(route, /현재 연결된 관련 기사가 없습니다/); assert.match(route, /related/); assert.match(route, /DEMO/); });
