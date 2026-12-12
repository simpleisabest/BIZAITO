/**
 * 제휴 연동 검사 (2026-12-12)
 *
 * 1) 확보된 제휴 링크의 추적 ID 가 그대로 남아 있는지
 * 2) 제휴 고지가 확정형("받습니다")인지 — 조건부("받을 수 있습니다") 금지
 * 3) 고단가 B2B CPA·결제 랜딩에는 제휴 위젯을 붙이지 않았는지
 * 4) 외부 링크 rel 에 sponsored·nofollow 가 있는지
 *
 * 실행: node --experimental-strip-types --test scripts/test-affiliate-integration.mjs
 */
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const ROOT = path.resolve(import.meta.dirname, "..");
const read = (relative) => readFile(path.join(ROOT, relative), "utf8");

test("Gumroad Discover 링크에 제휴 ID(497731939)가 있다", async () => {
  const config = await read("src/config/affiliate-partners.ts");
  assert.match(config, /https:\/\/gumroad\.com\/discover\?a=497731939/);
});

test("Systeme.io 제휴 링크가 sa 파라미터를 그대로 담는다", async () => {
  const config = await read("src/config/affiliate-partners.ts");
  assert.match(
    config,
    /https:\/\/systeme\.io\/\?sa=sa022529705300d9c4fe068fc4de4a4562c384b279/,
  );
});

test("제휴 고지는 확정형이고, 조건부 표현을 쓰지 않는다", async () => {
  const config = await read("src/config/affiliate-partners.ts");
  assert.match(config, /일정액의 수수료를 받습니다/);
  assert.doesNotMatch(config, /받을 수 있습니다/);
});

test("제휴 카드는 sponsored·nofollow 로 내보내고 새 창에서 연다", async () => {
  const component = await read("src/components/affiliate/affiliate-recommendation.tsx");
  assert.match(component, /rel="sponsored nofollow noopener noreferrer"/);
  assert.match(component, /target="_blank"/);
});

test("고단가 B2B·결제 랜딩에는 제휴 위젯을 붙이지 않는다", async () => {
  const blocked = [
    "src/app/salesman365/page.tsx",
    "src/app/enterprise/page.tsx",
    "src/app/p/[slug]/page.tsx",
  ];
  for (const file of blocked) {
    let source = "";
    try {
      source = await read(file);
    } catch {
      continue; // 라우트가 없으면 검사 대상도 아니다
    }
    assert.doesNotMatch(source, /AffiliateRecommendation|AffiliwireRadar/, file);
  }
});

test("퍼널·스토어 화면 트리에도 제휴 위젯 import 가 없다", async () => {
  const roots = ["src/app/salesman365", "src/app/enterprise", "src/components/salesman365", "src/components/sales", "src/app/store"];
  const hits = [];
  for (const root of roots) {
    let entries = [];
    try {
      entries = await readdir(path.join(ROOT, root), { recursive: true, withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      if (!entry.isFile()) continue;
      if (!/\.(tsx?|mjs)$/.test(entry.name)) continue;
      const absolute = path.join(entry.parentPath ?? entry.path, entry.name);
      const source = await readFile(absolute, "utf8");
      if (/affiliate-recommendation|affiliwire-radar/.test(source)) hits.push(absolute);
    }
  }
  assert.deepEqual(hits, []);
});

test("매거진 글·매거진 목록·무료 도구 화면에 추천 영역이 연결돼 있다", async () => {
  const articleView = await read("src/components/news/magazine/magazine-article-view.tsx");
  assert.match(articleView, /<AffiliateRecommendation category=\{article\.category\} variant="magazine" \/>/);

  const newsPage = await read("src/app/news/page.tsx");
  assert.match(newsPage, /<AffiliateRecommendation/);
  assert.match(newsPage, /<AffiliwireRadar/);

  const toolsPage = await read("src/app/tools/page.tsx");
  assert.match(toolsPage, /<AffiliateRecommendation/);
});

test("Affiliwire 피드는 키 없이 읽고, 실패하면 빈 목록을 돌려준다", async () => {
  const route = await read("src/app/api/affiliate/affiliwire/route.ts");
  assert.match(route, /https:\/\/affiliwire\.com\/api\/v1\/releases/);
  assert.match(route, /items: \[\]/);
  assert.doesNotMatch(route, /api[_-]?key/i);
});
