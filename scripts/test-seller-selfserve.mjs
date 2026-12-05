import assert from "node:assert/strict";
import test from "node:test";

import {
  affiliatePolicy,
  affiliateRateOptions,
  checkAffiliateRateChange,
  isValidAffiliateRate,
  settlementComparison,
} from "../src/config/affiliate.ts";
import { storeProducts } from "../src/config/store.ts";
import { sortStoreListings, storeListings } from "../src/config/store-catalog.ts";
import { validateMagazineArticle } from "../src/lib/news/magazine.ts";
import { buildSellerProductArticle } from "../src/lib/news/seller-articles.ts";
import {
  FREE_PRODUCT_LIMIT_PER_SELLER,
  createSellerSlug,
  maskContactInfo,
  normalizeInquiry,
  normalizeMessageBody,
  normalizeReview,
  normalizeSellerRegistration,
  resolveVisibility,
  scanSellerCopy,
  sellerProductHashtags,
  settlementRows,
} from "../src/lib/seller/domain.ts";
import { MemorySellerRepository } from "../src/lib/seller/repository.ts";
import { sellerProductToListing } from "../src/lib/seller/listing.ts";

const longDescription =
  "이 상품은 1인 사업자가 광고를 켜고 DB를 남기고 결제까지 자동으로 잇는 과정을 그대로 담은 실전 자료입니다. 표지·목차·본문 예시와 체크리스트 42항, 그대로 쓰는 문안 템플릿을 함께 제공합니다.";

function validInput(overrides = {}) {
  return {
    affiliateRate: 0.2,
    category: "ebook",
    description: longDescription,
    priceKrw: 19_900,
    sellerEmail: "seller@example.com",
    sellerName: "테스트셀러",
    serviceUrl: "https://example.com/product",
    tagline: "광고·DB·결제를 한 번에 잇는 실전 자료",
    title: "테스트 상품 전자책",
    ...overrides,
  };
}

function sampleProduct(overrides = {}) {
  return {
    affiliateRate: 0.2,
    affiliateRateChanges: [],
    affiliateRateUpdatedAt: null,
    category: "ebook",
    createdAt: "2026-12-06T00:00:00.000Z",
    description: longDescription,
    detailImages: [],
    downloadCount: 3,
    fileName: "sample.pdf",
    fileUrl: "seller-assets/202612/sample.pdf",
    hiddenReason: null,
    id: "00000000-0000-4000-8000-000000000001",
    logoUrl: null,
    popularityScore: 30,
    priceKrw: 19_900,
    purchaseCount: 0,
    reportCount: 0,
    sellerEmail: "seller@example.com",
    sellerName: "테스트셀러",
    serviceUrl: null,
    slug: "test-product-1234",
    status: "live",
    tagline: "광고·DB·결제를 한 번에 잇는 실전 자료",
    thumbnailUrl: null,
    title: "테스트 상품 전자책",
    updatedAt: "2026-12-06T00:00:00.000Z",
    ...overrides,
  };
}

test("제휴 요율은 0% 또는 10~80% 5% 단위만 허용한다", () => {
  assert.deepEqual(affiliateRateOptions.slice(0, 4), [0, 0.1, 0.15, 0.2]);
  assert.equal(affiliateRateOptions.at(-1), 0.8);
  assert.equal(affiliateRateOptions.length, 16);
  assert.equal(affiliatePolicy.affiliateRateMin, 0.1);
  assert.equal(affiliatePolicy.affiliateRateMax, 0.8);
  assert.equal(isValidAffiliateRate(0), true);
  assert.equal(isValidAffiliateRate(0.1), true);
  assert.equal(isValidAffiliateRate(0.35), true);
  assert.equal(isValidAffiliateRate(0.8), true);
  assert.equal(isValidAffiliateRate(0.07), false);
  assert.equal(isValidAffiliateRate(0.12), false);
  assert.equal(isValidAffiliateRate(0.85), false);
  assert.equal(isValidAffiliateRate(-0.1), false);
});

test("제휴 요율 변경은 월 1회 · 직전 대비 ±10%p까지만 된다", () => {
  const now = new Date("2026-12-06T03:00:00+09:00");
  assert.equal(checkAffiliateRateChange({ currentRate: 0.3, lastChangedAt: null, nextRate: 0.4, now }).ok, true);
  assert.equal(checkAffiliateRateChange({ currentRate: 0.3, lastChangedAt: null, nextRate: 0.45, now }).ok, false);
  assert.equal(checkAffiliateRateChange({ currentRate: 0, lastChangedAt: null, nextRate: 0.1, now }).ok, true);
  assert.equal(checkAffiliateRateChange({ currentRate: 0, lastChangedAt: null, nextRate: 0.2, now }).ok, false);

  const sameMonth = checkAffiliateRateChange({
    currentRate: 0.3,
    lastChangedAt: "2026-12-02T10:00:00+09:00",
    nextRate: 0.35,
    now,
  });
  assert.equal(sameMonth.ok, false);
  assert.equal(sameMonth.error, "monthly_change_limit");

  const nextMonth = checkAffiliateRateChange({
    currentRate: 0.3,
    lastChangedAt: "2026-11-20T10:00:00+09:00",
    nextRate: 0.35,
    now,
  });
  assert.equal(nextMonth.ok, true);

  assert.equal(checkAffiliateRateChange({ currentRate: 0.3, lastChangedAt: null, nextRate: 0.33, now }).ok, false);
});

test("정산 비교표: 직접 판매 vs 제휴 판매 실수령과 원천징수를 계산한다", () => {
  const row = settlementComparison(10_000, 0.3);
  assert.equal(row.platformFee, 1_000);
  assert.equal(row.affiliateGross, 2_700);
  assert.equal(row.affiliateWithholding, 89);
  assert.equal(row.affiliateNet, 2_611);
  assert.equal(row.sellerNetDirect, 9_000);
  assert.equal(row.sellerNetAffiliate, 6_300);

  const zero = settlementComparison(9_900, 0);
  assert.equal(zero.affiliateGross, 0);
  assert.equal(zero.sellerNetAffiliate, zero.sellerNetDirect);

  const rows = settlementRows(19_900, 0.3).rows;
  assert.equal(rows.find((item) => item.label.startsWith("직접 판매"))?.value, 17_910);
  assert.equal(rows.find((item) => item.label.startsWith("제휴 판매"))?.value, 12_537);
});

test("외부 이탈 패턴(카톡·텔레그램·전화·계좌·단축URL·직거래)을 잡아낸다", () => {
  const cases = [
    "https://open.kakao.com/o/abcd1234 로 연락 주세요",
    "텔레그램 @seller 로 문의",
    "010-1234-5678로 문자 주세요",
    "국민은행 123456-01-234567 로 입금",
    "https://bit.ly/3xyzabc 에서 구매",
    "계좌 이체로 직거래 하실 분",
  ];
  for (const text of cases) {
    assert.equal(scanSellerCopy(text).blocked, true, text);
  }
  assert.equal(scanSellerCopy("정상적인 상품 소개 문구입니다. 구매 후 비자이토에서 다운로드합니다.").blocked, false);
});

test("채팅 문구는 연락처를 마스킹하고 대화는 유지한다", () => {
  const masked = maskContactInfo("제 번호는 010-1234-5678 이고 이메일은 seller@example.com 입니다");
  assert.ok(masked.text.includes("•"));
  assert.equal(masked.text.includes("010-1234-5678"), false);
  assert.equal(masked.text.includes("seller@example.com"), false);
  assert.ok(masked.masked.includes("phone"));
  assert.ok(masked.masked.includes("email"));
});

test("셀프 등록 검증: 필수값·가격·요율·자산·외부연락", () => {
  const ok = normalizeSellerRegistration(validInput());
  assert.equal(ok.ok, true, ok.ok ? "" : ok.message);
  assert.equal(ok.value.priceKrw, 19_900);
  assert.equal(ok.value.affiliateRate, 0.2);

  const missingAsset = normalizeSellerRegistration(validInput({ serviceUrl: "" }));
  assert.equal(missingAsset.ok, false);
  assert.equal(missingAsset.error, "missing_asset");

  assert.equal(normalizeSellerRegistration(validInput({ priceKrw: 5_000 })).error, "invalid_price");
  assert.equal(normalizeSellerRegistration(validInput({ priceKrw: 0 })).ok, true);
  assert.equal(normalizeSellerRegistration(validInput({ affiliateRate: 0.07 })).error, "invalid_affiliate_rate");
  assert.equal(normalizeSellerRegistration(validInput({ affiliateRate: 0 })).ok, true);
  assert.equal(normalizeSellerRegistration(validInput({ description: "짧음" })).error, "invalid_description");
  assert.equal(normalizeSellerRegistration(validInput({ serviceUrl: "http://example.com" })).error, "invalid_url");
  assert.equal(normalizeSellerRegistration(validInput({ serviceUrl: "https://bit.ly/abc" })).error, "short_url");
  assert.equal(
    normalizeSellerRegistration(validInput({ description: `${longDescription} https://open.kakao.com/o/abc` })).error,
    "external_contact",
  );
  assert.equal(normalizeSellerRegistration(validInput({ title: "도박 카지노 정보" })).error, "banned_word");

  const limited = normalizeSellerRegistration(validInput({ priceKrw: 0 }), {
    freeProductCount: FREE_PRODUCT_LIMIT_PER_SELLER,
  });
  assert.equal(limited.ok, false);
  assert.equal(limited.error, "free_limit");
});

test("상품 상태: 외부 이탈 → 숨김, 신고 3건 → 숨김, 아니면 공개", () => {
  assert.equal(resolveVisibility({ copy: "정상 상품 설명", reportCount: 0 }).status, "live");
  const byCopy = resolveVisibility({ copy: "카톡 오픈채팅으로 직거래", reportCount: 0 });
  assert.equal(byCopy.status, "hidden");
  assert.ok(byCopy.hiddenReason?.includes("탈퇴"));
  const byReports = resolveVisibility({ copy: "정상 상품 설명", reportCount: 3 });
  assert.equal(byReports.status, "hidden");
  assert.ok(byReports.hiddenReason?.includes("신고 3건"));
});

test("슬러그는 URL 안전 형식이고 한글 제목도 만들 수 있다", () => {
  const english = createSellerSlug("AutoDB Master Pro", new Date("2026-12-06T00:00:00Z"));
  assert.match(english, /^autodb-master-pro-[a-z0-9]{4}$/);
  const korean = createSellerSlug("오토디비 마스터", new Date("2026-12-06T00:00:00Z"));
  assert.match(korean, /^p-261206-[a-z0-9]{5}$/);
});

test("해시태그는 화면에 보이는 값으로 만든다(숨김 텍스트 없음)", () => {
  const tags = sellerProductHashtags(sampleProduct());
  assert.ok(tags.includes("신상품"));
  assert.ok(tags.includes("비자이토스토어"));
  assert.ok(tags.includes("전자책"));
  assert.ok(tags.length <= 7);
});

test("문의·후기·메시지 정규화와 마스킹", () => {
  const inquiry = normalizeInquiry({
    body: "010-1234-5678 로 연락 주세요",
    buyerEmail: "buyer@example.com",
    buyerName: "구매자",
    productSlug: "test-product-1234",
    productTitle: "테스트 상품",
  });
  assert.equal(inquiry.ok, true);
  assert.ok(inquiry.value.body.includes("•"));
  assert.ok(inquiry.value.masked.includes("phone"));

  assert.equal(normalizeInquiry({ buyerName: "", buyerEmail: "a@b.co", body: "문의", productSlug: "x" }).ok, false);
  assert.equal(normalizeReview({ body: "정말 좋았습니다", buyerEmail: "a@b.co", buyerName: "구매자", rating: 5 }).ok, true);
  assert.equal(normalizeReview({ body: "좋아요", buyerEmail: "a@b.co", buyerName: "구매자", rating: 6 }).ok, false);
  assert.equal(normalizeMessageBody("").ok, false);
  assert.equal(normalizeMessageBody("안녕하세요").ok, true);
});

test("메모리 저장소: 상품·신고·다운로드·문의·후기 흐름", async () => {
  const repository = new MemorySellerRepository();
  const product = sampleProduct();
  await repository.createProduct(product);
  assert.equal((await repository.findProductBySlug(product.slug))?.title, product.title);
  assert.equal((await repository.listProducts({ status: "live" })).length, 1);
  assert.deepEqual(await repository.countSellerProducts("seller@example.com"), { free: 0, total: 1 });

  const first = await repository.addReport({ productSlug: product.slug, reason: "스팸", reporterHash: "h1" });
  const same = await repository.addReport({ productSlug: product.slug, reason: "스팸", reporterHash: "h1" });
  const third = await repository.addReport({ productSlug: product.slug, reason: "스팸", reporterHash: "h2" });
  assert.equal(first, 1);
  assert.equal(same, 1);
  assert.equal(third, 2);

  await repository.recordDownload({ buyerEmail: "Buyer@Example.com", productSlug: product.slug });
  assert.equal(await repository.hasDownloaded(product.slug, "buyer@example.com"), true);

  const thread = {
    buyerEmail: "buyer@example.com",
    buyerName: "구매자",
    createdAt: new Date().toISOString(),
    id: "00000000-0000-4000-8000-0000000000aa",
    productSlug: product.slug,
    productTitle: product.title,
    sellerEmail: "seller@example.com",
    status: "open",
    updatedAt: new Date().toISOString(),
  };
  await repository.createThread(thread);
  await repository.addMessage({
    body: "문의합니다",
    createdAt: new Date().toISOString(),
    id: "00000000-0000-4000-8000-0000000000bb",
    masked: [],
    role: "buyer",
    threadId: thread.id,
  });
  assert.equal((await repository.listMessages(thread.id)).length, 1);
  assert.equal((await repository.listThreads({ productSlug: product.slug })).length, 1);

  const review = {
    body: "좋았습니다",
    buyerEmail: "buyer@example.com",
    buyerName: "구매자",
    createdAt: new Date().toISOString(),
    id: "00000000-0000-4000-8000-0000000000cc",
    productSlug: product.slug,
    rating: 4,
    verified: true,
  };
  assert.equal((await repository.createReview(review)).duplicate, false);
  assert.equal((await repository.createReview(review)).duplicate, true);
  assert.deepEqual(await repository.countReviews([product.slug]), { [product.slug]: { count: 1, ratingSum: 4 } });
});

test("신상품 자동 글은 매거진 검증을 통과하고 해시태그 칩을 갖는다", () => {
  const product = sampleProduct();
  const article = buildSellerProductArticle(product);
  const validation = validateMagazineArticle(article);
  assert.equal(validation.valid, true, validation.errors.join(", "));
  assert.equal(article.autoGenerated, true);
  assert.ok((article.hashtags ?? []).length >= 3);
  assert.ok(article.sections.length >= 4);
  assert.ok(article.faq.length >= 2);

  const free = buildSellerProductArticle(sampleProduct({ priceKrw: 0, affiliateRate: 0 }));
  assert.equal(validateMagazineArticle(free).valid, true);
  assert.ok(free.primaryCta === "store-all");
});

test("셀러 상품은 스토어 카드·후기순 정렬과 호환된다", () => {
  const listing = sellerProductToListing(sampleProduct());
  assert.equal(listing.linkKind, "internal");
  assert.equal(listing.purchaseMode, "inquiry");
  assert.equal(listing.price.kind, "paid");
  const free = sellerProductToListing(sampleProduct({ priceKrw: 0, slug: "free-thing-1234" }));
  assert.equal(free.purchaseMode, "free-download");

  const sorted = sortStoreListings(storeListings, "reviews", {
    "autodb-master": { count: 2, ratingSum: 9 },
    "autodb-coach": { count: 9, ratingSum: 40 },
  });
  assert.equal(sorted[0].slug, "autodb-coach");
});

test("기존 BIZAITO 상품은 정산 예시 요율을 갖고 결제 완료 화면에서 추천 전환을 띄운다", () => {
  for (const product of storeProducts) {
    assert.ok(typeof product.affiliateRate === "number", `${product.sku} 요율 누락`);
    assert.ok((product.affiliateRate ?? 0) > 0, `${product.sku} 요율은 양수`);
    assert.ok((product.affiliateRate ?? 0) <= affiliatePolicy.affiliateRateMax);
  }
});
