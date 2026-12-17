import assert from "node:assert/strict";
import test from "node:test";

import { curatedTools, curatedToolSlugs, findCuratedTool } from "../src/config/store-curated.ts";
import { storeProducts } from "../src/config/store.ts";

/** 허용된 제휴 프로그램(실제 발급 완료)의 호스트. 새 네트워크를 붙이면 여기에 먼저 추가한다. */
const ALLOWED_AFFILIATE_HOSTS = ["systeme.io", "gumroad.com", "untools.gumroad.com", "byhuy.gumroad.com"];

test("해외 도구 큐레이션은 3~5종이고 slug가 겹치지 않는다", () => {
  assert.ok(curatedTools.length >= 3 && curatedTools.length <= 5, `큐레이션 ${curatedTools.length}종`);
  const slugs = curatedTools.map((tool) => tool.slug);
  assert.equal(new Set(slugs).size, slugs.length, "큐레이션 slug 중복");
  assert.deepEqual(curatedToolSlugs, slugs);
});

test("해외 도구 slug는 자체 판매 상품 slug와 겹치지 않는다", () => {
  const ownSlugs = new Set(storeProducts.map((product) => product.slug));
  for (const tool of curatedTools) {
    assert.ok(!ownSlugs.has(tool.slug), `${tool.slug} 자체 상품과 slug 충돌`);
    assert.equal(findCuratedTool(tool.slug)?.slug, tool.slug);
  }
  assert.equal(findCuratedTool("없는-도구"), undefined);
});

test("제휴 링크는 실제 발급된 호스트의 https 주소만 쓴다", () => {
  for (const tool of curatedTools) {
    const url = new URL(tool.affiliateUrl);
    assert.equal(url.protocol, "https:", `${tool.slug} https 아님`);
    assert.ok(
      ALLOWED_AFFILIATE_HOSTS.includes(url.hostname),
      `${tool.slug} 확인되지 않은 제휴 호스트: ${url.hostname}`,
    );
    assert.match(tool.affiliateUrl, /(\?|&)(sa|a)=/, `${tool.slug} 추적 파라미터 누락`);
  }
});

test("가격·확인일·필수 블록이 모두 채워져 있다", () => {
  for (const tool of curatedTools) {
    assert.match(tool.verifiedAt, /^\d{4}-\d{2}-\d{2}$/, `${tool.slug} 확인일 형식`);
    assert.match(tool.publishedAt, /^\d{4}-\d{2}-\d{2}$/, `${tool.slug} 발행일 형식`);
    assert.ok(tool.priceLabel.length > 0, `${tool.slug} 가격 표기 누락`);
    assert.ok(tool.pricing.rows.length > 0, `${tool.slug} 요금표 누락`);
    assert.ok(tool.pricing.notes.length > 0, `${tool.slug} 가격 주의사항 누락`);
    assert.ok(tool.highlights.length >= 3, `${tool.slug} 상단 칩 3개 미만`);
    assert.ok(tool.facts.length >= 3, `${tool.slug} 핵심 사실 3개 미만`);
    assert.ok(tool.pains.length >= 3, `${tool.slug} 문제 공감 3개 미만`);
    assert.ok(tool.features.length >= 3, `${tool.slug} 기능 3개 미만`);
    assert.ok(tool.flow.length >= 3, `${tool.slug} 사용 흐름 3개 미만`);
    assert.ok(tool.audience.forWhom.length > 0, `${tool.slug} 추천 대상 누락`);
    assert.ok(tool.audience.notForWhom.length > 0, `${tool.slug} 비추천 대상 누락`);
    assert.ok(tool.faqs.length >= 3, `${tool.slug} FAQ 3개 미만`);
    assert.ok(tool.hook.length > 10, `${tool.slug} 후킹 문장 누락`);
  }
});

test("수익·매출 보장 문구를 쓰지 않는다", () => {
  const banned = ["수익 보장", "매출 보장", "무조건", "월 천만원", "부자 되", "100% 수익"];
  for (const tool of curatedTools) {
    const haystack = JSON.stringify(tool);
    for (const phrase of banned) {
      assert.ok(!haystack.includes(phrase), `${tool.slug} 금지 문구: ${phrase}`);
    }
  }
});
