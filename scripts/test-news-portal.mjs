import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const page = fs.readFileSync("src/components/news/news-portal.tsx", "utf8");
test("public portal replaces development roadmap copy", () => { assert.doesNotMatch(page, /LESSON|서비스 준비 중|향후 구현 예정/); assert.match(page, /BIZAITO NEWS/); });
test("portal sections and categories exist", () => { for (const value of ["검색", "주요 뉴스", "최신 뉴스", "실시간 헤드라인", "인기 키워드", "DEEP INSIGHT", "PHYSICAL AI"]) assert.match(page, new RegExp(value)); });
test("demo content is labeled and safe", () => { assert.match(page, /DEMO DATA/); assert.match(page, /실제 검색량 미연결/); });
test("responsive overflow intent is explicit", () => { assert.match(page, /overflow-x-auto/); assert.match(page, /min-w-0/); });
