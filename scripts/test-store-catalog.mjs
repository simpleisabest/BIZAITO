import assert from "node:assert/strict";
import test from "node:test";

import {
  countStoreListings,
  filterStoreListings,
  findStoreListing,
  formatListingPrice,
  groupStoreListingsByCategory,
  localizeStoreListing,
  matchesPriceFilter,
  searchStoreListings,
  sortStoreListings,
  storeListHref,
  storeListings,
  STORE_MIN_PAID_PRICE_KRW,
  storeCategories,
} from "../src/config/store-catalog.ts";
import { storeProducts } from "../src/config/store.ts";
import { marketplaceProducts } from "../src/config/marketplace.ts";
import { isValidStorePrice } from "../src/config/store-categories.ts";

test("카테고리는 정해진 순서로 중복 없이 존재한다", () => {
  const ids = storeCategories.map((category) => category.id);
  assert.deepEqual(ids, ["ebook", "agent", "saas", "pwa", "automation", "education"]);
  assert.equal(new Set(ids).size, ids.length);
  for (const category of storeCategories) {
    assert.ok(category.label.length > 0, `${category.id} 라벨 누락`);
    assert.ok(category.description.length > 0, `${category.id} 설명 누락`);
  }
});

test("진열 상품은 slug가 겹치지 않고 모두 실제 카테고리에 속한다", () => {
  const slugs = storeListings.map((listing) => listing.slug);
  assert.equal(new Set(slugs).size, slugs.length, "slug 중복");
  const categoryIds = new Set(storeCategories.map((category) => category.id));
  for (const listing of storeListings) {
    assert.ok(categoryIds.has(listing.category), `${listing.slug} 카테고리 오류`);
    assert.ok(listing.summary.length > 5, `${listing.slug} 요약 누락`);
    assert.ok(listing.highlights.length > 0, `${listing.slug} 태그 누락`);
    assert.ok(Number.isInteger(listing.popularity), `${listing.slug} 인기 점수 오류`);
    assert.match(listing.publishedAt, /^\d{4}-\d{2}-\d{2}$/);
  }
});

test("가격 규칙: 무료는 0원, 유료는 9,900원 이상만 진열한다", () => {
  assert.equal(STORE_MIN_PAID_PRICE_KRW, 9900);
  assert.equal(isValidStorePrice(0), true);
  assert.equal(isValidStorePrice(9899), false);
  assert.equal(isValidStorePrice(9900), true);
  assert.equal(isValidStorePrice(-1), false);

  for (const listing of storeListings) {
    if (listing.price.kind === "paid") {
      assert.ok(
        listing.price.priceKrw >= STORE_MIN_PAID_PRICE_KRW,
        `${listing.slug} 유료 최저가 미만`,
      );
    }
  }
  assert.equal(formatListingPrice({ kind: "free", label: "무료" }), "무료");
  assert.equal(formatListingPrice({ kind: "paid", priceKrw: 39000, label: "39,000원" }), "39,000원");
  assert.equal(formatListingPrice({ kind: "quote", label: "별도 견적" }), "별도 견적");
});

test("열린 상품만 링크를 갖고, 준비 중 상품은 링크가 없다", () => {
  for (const listing of storeListings) {
    if (listing.status === "preparing") {
      assert.equal(listing.href, null, `${listing.slug} 준비 중인데 링크가 있음`);
      assert.equal(listing.linkKind, "none");
      assert.ok(listing.releaseNote, `${listing.slug} 준비 중 안내 누락`);
      continue;
    }
    assert.ok(listing.href, `${listing.slug} 링크 누락`);
    if (listing.linkKind === "internal") {
      // 내부 링크는 상세(/store/...) 또는 대표 서비스 퍼널(/salesman365)이다.
      assert.ok(listing.href.startsWith("/"), `${listing.slug} 내부 링크 오류`);
    } else {
      assert.match(listing.href, /^https:\/\//, `${listing.slug} 외부 링크 오류`);
    }
  }
});

test("활성화 전(preparing) 상품은 스토어 진열에서 빠진다", () => {
  for (const listing of storeListings) {
    assert.equal(listing.status, "live", `${listing.slug} 가 활성화 전인데 진열됨`);
    assert.ok(listing.href, `${listing.slug} 활성 상품인데 링크 누락`);
  }
  const preparing = marketplaceProducts.filter((product) => product.status !== "live");
  for (const product of preparing) {
    assert.equal(findStoreListing(product.slug), null, `${product.slug} 미활성 상품이 진열됨`);
  }
  const live = marketplaceProducts.filter((product) => product.status === "live");
  for (const product of live) {
    assert.ok(findStoreListing(product.slug), `${product.slug} 활성 상품이 진열되지 않음`);
  }
});

test("전자책·세팅 상품은 상세 페이지와 같은 slug로 연결된다", () => {
  // 2026-12-11 대표님 지시 — 진열에서 숨긴 상품(hidden)은 스토어 목록에 올리지 않는다.
  // 상세·결제 링크는 그대로 살아 있다.
  for (const product of storeProducts.filter((item) => !item.hidden)) {
    const listing = findStoreListing(product.slug);
    assert.ok(listing, `${product.slug} 진열 누락`);
    assert.equal(listing.href, `/store/${product.slug}`);
    assert.equal(listing.category, product.category);
    assert.equal(listing.price.kind, product.priceKrw === 0 ? "free" : "paid");
  }
  for (const product of storeProducts.filter((item) => item.hidden)) {
    assert.ok(!findStoreListing(product.slug), `${product.slug} 숨긴 상품이 진열됨`);
  }
  // 대표님이 확정한 4단 사다리가 그대로 진열된다.
  assert.deepEqual(
    storeProducts.map((product) => product.priceKrw),
    [39000, 99000, 600000, 1900000, 550000, 275000, 33000, 330000, 770000, 1320000, 2970000, 11000000],
  );
});

test("검색은 이름·소개·태그를 모두 뒤지고 대소문자를 가리지 않는다", () => {
  assert.equal(searchStoreListings(storeListings, "").length, storeListings.length);
  const ebook = searchStoreListings(storeListings, "오토디비");
  assert.deepEqual(
    ebook.map((listing) => listing.slug).sort(),
    ["autodb-academy", "autodb-coach", "autodb-master"],
    "이름·요약 어디에 있든 잡힌다",
  );
  const coach = searchStoreListings(storeListings, "진단");
  assert.ok(
    coach.some((listing) => listing.slug === "autodb-coach"),
    "소개·태그에 있는 낱말도 검색된다",
  );
  const english = searchStoreListings(storeListings, "sound talk");
  // 2026-12-11 대표님 지시: 도메인 연결 전(preparing) 무료 앱은 진열하지 않는다(활성화 후 넣는다).
  assert.equal(english.length, 0, "활성화 전 무료 앱은 진열·검색되지 않는다");
  assert.equal(searchStoreListings(storeListings, "없는상품검색어").length, 0);
});

test("무료·유료 탭은 가격 종류로만 나뉜다", () => {
  const free = storeListings.filter((listing) => matchesPriceFilter(listing, "free"));
  const paid = storeListings.filter((listing) => matchesPriceFilter(listing, "paid"));
  assert.ok(free.length > 0 && paid.length > 0);
  for (const listing of free) assert.equal(listing.price.kind, "free");
  for (const listing of paid) {
    assert.equal(listing.price.kind, "paid");
    assert.ok(listing.price.priceKrw >= STORE_MIN_PAID_PRICE_KRW);
  }
  // 별도 견적 상품은 두 탭에 끼지 않고 전체에만 남는다.
  const quote = storeListings.filter((listing) => listing.price.kind === "quote");
  assert.ok(quote.length > 0);
  for (const listing of quote) {
    assert.equal(matchesPriceFilter(listing, "free"), false);
    assert.equal(matchesPriceFilter(listing, "paid"), false);
  }
});

test("카테고리 필터와 섹션은 카테고리 순서를 지킨다", () => {
  const sections = groupStoreListingsByCategory(storeListings);
  const order = sections.map((section) => section.category.id);
  assert.deepEqual(
    order,
    [...order].sort(
      (a, b) =>
        storeCategories.findIndex((category) => category.id === a) -
        storeCategories.findIndex((category) => category.id === b),
    ),
  );
  for (const section of sections) {
    assert.ok(section.listings.length > 0);
    for (const listing of section.listings) {
      assert.equal(listing.category, section.category.id);
    }
  }
  const ebook = filterStoreListings(storeListings, { category: "ebook" });
  assert.ok(ebook.length >= 2);
  assert.ok(ebook.every((listing) => listing.category === "ebook"));
});

test("정렬: 추천순·최신순·인기순이 서로 다른 기준으로 정렬된다", () => {
  const recommended = sortStoreListings(storeListings, "recommended");
  assert.equal(recommended[0]?.featured, true);

  const latest = sortStoreListings(storeListings, "latest");
  for (let index = 1; index < latest.length; index += 1) {
    assert.ok(latest[index - 1].publishedAt >= latest[index].publishedAt);
  }

  const popular = sortStoreListings(storeListings, "popular");
  for (let index = 1; index < popular.length; index += 1) {
    assert.ok(popular[index - 1].popularity >= popular[index].popularity);
  }

  // 원본 배열은 건드리지 않는다.
  assert.notEqual(recommended, storeListings);
});

test("개수 집계는 전체 = 무료 + 유료 + 별도 견적이다", () => {
  const counts = countStoreListings(storeListings);
  assert.equal(counts.total, storeListings.length);
  assert.equal(counts.free + counts.paid + counts.quote, counts.total);
  assert.equal(counts.paid, 9, "유료 9개 상품(숨김 처리한 니오라 4종 제외)");
});

test("스토어 링크는 빈 값을 빼고 필요한 값만 담는다", () => {
  assert.equal(storeListHref(), "/store");
  assert.equal(storeListHref({ price: "free" }), "/store?price=free");
  assert.equal(
    storeListHref({ query: "영어 회화", price: "free", category: "pwa", sort: "latest" }),
    `/store?q=${new URLSearchParams({ q: "영어 회화" }).toString().slice(2)}&price=free&category=pwa&sort=latest`,
  );
  assert.equal(storeListHref({ sort: "recommended" }), "/store");
});

test("30개 언어 대비: 사전 캐싱 문안이 있으면 쓰고 없으면 한국어로 폴백한다", () => {
  const master = findStoreListing("autodb-master");
  assert.ok(master);
  const en = localizeStoreListing(master, "en");
  assert.match(en.title, /AutoDB Master/);
  assert.notEqual(en.title, master.name);

  const ja = localizeStoreListing(master, "ja");
  assert.match(ja.title, /オートDBマスター/);

  const fr = localizeStoreListing(master, "fr");
  assert.equal(fr.title, master.name);
  assert.equal(fr.summary, master.summary);

  for (const product of storeProducts) {
    for (const locale of ["en", "ja"]) {
      const entry = product.translations?.[locale];
      assert.ok(entry, `${product.slug} ${locale} 번역 누락`);
      assert.ok(entry.title.length > 3 && entry.summary.length > 20, `${product.slug} ${locale} 문안 부족`);
    }
  }
});
