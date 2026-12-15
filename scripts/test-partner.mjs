import assert from "node:assert/strict";
import test from "node:test";

import {
  buildPartnerLink,
  DEFAULT_PARTNER_RATE,
  formatPartnerRate,
  isPartnerRate,
  isValidMonthKey,
  kstMonthOf,
  monthKey,
  normalizePartnerCode,
  partnerProductRates,
  partnerProducts,
  partnerProgram,
  partnerSettlement,
  partnerRateFor,
  recentMonthKeys,
  suggestPartnerCode,
} from "../src/config/partner.ts";
import {
  formatBusinessNumber,
  formatPhone,
  isValidBusinessNumber,
  isValidEmail,
  isValidKoreanPhone,
  summarizePartnerMonth,
  sumPartnerMonths,
  validatePartnerApplication,
} from "../src/lib/partner/domain.ts";

test("보상률은 20~50% 5% 단위만 허용한다", () => {
  assert.equal(isPartnerRate(0.2), true);
  assert.equal(isPartnerRate(0.5), true);
  assert.equal(isPartnerRate(0.45), true);
  assert.equal(isPartnerRate(0.19), false, "20% 미만은 거부");
  assert.equal(isPartnerRate(0.55), false, "50% 초과는 거부");
  assert.equal(isPartnerRate(0.22), false, "5% 단위가 아니면 거부");
  assert.equal(isPartnerRate(Number.NaN), false);
});

test("상품별 보상률 표는 모두 20~50% 안에 있다", () => {
  for (const [slug, rate] of Object.entries(partnerProductRates)) {
    assert.equal(isPartnerRate(rate), true, `${slug} 보상률 ${rate}가 범위를 벗어났다`);
  }
});

test("파트너 진열 상품은 결제가 열린 유료 내부 상품이고 보상률이 범위 안이다", () => {
  assert.ok(partnerProducts.length >= 6, "파트너 상품이 너무 적다");
  for (const product of partnerProducts) {
    assert.ok(product.priceKrw > 0, `${product.slug} 유료 상품이 아니다`);
    assert.equal(isPartnerRate(product.rate), true, `${product.slug} 보상률 범위 오류`);
    assert.ok(product.rewardNetKrw > 0 && product.rewardNetKrw < product.priceKrw);
    assert.ok(product.href.startsWith("/store/"), `${product.slug} 상세 경로 오류`);
  }
  const slugs = new Set(partnerProducts.map((product) => product.slug));
  assert.ok(slugs.has("autodb-master"));
  assert.ok(slugs.has("prime-coding-lab-ai"));
});

test("보상률이 없는 상품은 기본 20%를 쓰고, 20% 미만 요율은 파트너 진열에서 제외한다", () => {
  assert.equal(partnerRateFor("new-product"), DEFAULT_PARTNER_RATE);
  assert.equal(partnerRateFor("seller-product", 0.15), null, "판매자가 15%만 정한 상품은 붙이지 않는다");
  assert.equal(partnerRateFor("seller-product", 0.3), 0.3);
});

test("1단계 단일 보상만 허용한다", () => {
  assert.equal(partnerProgram.tierCount, 1);
  assert.equal(partnerProgram.rateMin, 0.2);
  assert.equal(partnerProgram.rateMax, 0.5);
});

test("3자 분배 계산 — 39,000원 · 보상 40%", () => {
  const settlement = partnerSettlement(39000, 0.4);
  assert.equal(settlement.supplyKrw, 35455);
  assert.equal(settlement.vatKrw, 3545);
  assert.equal(settlement.platformFeeKrw, 3900);
  assert.equal(settlement.distributableKrw, 35100);
  assert.equal(settlement.rewardGrossKrw, 14040);
  assert.equal(settlement.withholdingKrw, 463);
  assert.equal(settlement.rewardNetKrw, 13577);
  assert.equal(settlement.sellerNetKrw, 21060);
  // 판매자 + 마케터 + 플랫폼 = 결제액
  assert.equal(settlement.sellerNetKrw + settlement.rewardGrossKrw + settlement.platformFeeKrw, 39000);
});

test("범위를 벗어난 요율은 0으로 계산해 과지급을 막는다", () => {
  assert.equal(partnerSettlement(10000, 0.9).rewardGrossKrw, 0);
  assert.equal(partnerSettlement(10000, 0.05).rewardGrossKrw, 0);
});

test("제휴 링크는 항상 루트 도메인의 상품 주소 + ref로 만든다", () => {
  assert.equal(
    buildPartnerLink("autodb-master", "mado2026"),
    "https://www.bizaito.com/store/autodb-master?ref=MADO2026",
  );
  assert.equal(buildPartnerLink("autodb-master", "!!"), "");
  assert.equal(normalizePartnerCode("ab-cd 12"), "ABCD12");
  assert.equal(normalizePartnerCode(undefined), "");
});

test("파트너 코드 제안은 4~12자 영문·숫자다", () => {
  for (const seed of ["mado@naver.com", "김대표", "a"]) {
    const code = suggestPartnerCode(seed);
    assert.match(code, /^[A-Z0-9]{4,12}$/);
  }
});

test("화면 표기 퍼센트", () => {
  assert.equal(formatPartnerRate(0.2), "20%");
  assert.equal(formatPartnerRate(0.375), "38%");
});

test("개인 마케터 신청서 검증", () => {
  const base = {
    account: { bank: "국민은행", holder: "김대표", number: "123456-78-901234" },
    code: "MADO2026",
    consent: true,
    email: "mado@example.com",
    kind: "marketer",
    name: "김대표",
    phone: "010-1234-5678",
  };
  const ok = validatePartnerApplication(base);
  assert.equal(ok.ok, true);
  if (ok.ok) {
    assert.equal(ok.value.code, "MADO2026");
    assert.equal(ok.value.phone, "010-1234-5678");
    assert.equal(ok.value.account.number, "12345678901234");
  }

  assert.equal(validatePartnerApplication({ ...base, consent: false }).ok, false);
  assert.equal(validatePartnerApplication({ ...base, email: "nope" }).ok, false);
  assert.equal(validatePartnerApplication({ ...base, phone: "123" }).ok, false);
  assert.equal(validatePartnerApplication({ ...base, code: "AB" }).ok, false);
  assert.equal(validatePartnerApplication({ ...base, kind: "seller" }).ok, false, "사업자 필수 항목 누락");
  assert.equal(
    validatePartnerApplication({ ...base, account: { bank: "", holder: "", number: "" } }).ok,
    false,
  );
});

test("사업자 판매자 신청서 검증 — 사업자번호·통신판매업번호·세금계산서 이메일", () => {
  const seller = {
    account: { bank: "신한은행", holder: "주식회사 비자이토", number: "110-123-456789" },
    businessNumber: "496-11-03655",
    ceoName: "유광호",
    code: "SELLER01",
    consent: true,
    email: "seller@example.com",
    kind: "seller",
    mailOrderNumber: "제2026-서울강서-3410호",
    name: "주식회사 비자이토",
    phone: "010-8040-7997",
    taxEmail: "tax@example.com",
  };
  const result = validatePartnerApplication(seller);
  assert.equal(result.ok, true);
  if (result.ok) assert.equal(result.value.businessNumber, "496-11-03655");

  assert.equal(validatePartnerApplication({ ...seller, businessNumber: "123" }).ok, false);
  assert.equal(validatePartnerApplication({ ...seller, taxEmail: "bad" }).ok, false);
  assert.equal(validatePartnerApplication({ ...seller, mailOrderNumber: "" }).ok, false);
});

test("형식 검사 도우미", () => {
  assert.equal(isValidEmail("a@b.co"), true);
  assert.equal(isValidEmail("a@b"), false);
  assert.equal(isValidKoreanPhone("01080407997"), true);
  assert.equal(formatPhone("01080407997"), "010-8040-7997");
  assert.equal(isValidBusinessNumber("4961103655"), true);
  assert.equal(formatBusinessNumber("4961103655"), "496-11-03655");
});

test("월별 집계 — 결제 완료만 돈으로 세고 진행·취소는 따로 센다", () => {
  const rows = [
    { amountKrw: 39000, createdAt: "2026-12-01T03:00:00.000Z", orderNo: "A-1", paidAt: "2026-12-01T04:00:00.000Z", productSlug: "autodb-master", rewardRate: 0.4, status: "PAID" },
    { amountKrw: 99000, createdAt: "2026-12-02T03:00:00.000Z", orderNo: "A-2", paidAt: "2026-12-02T04:00:00.000Z", productSlug: "autodb-coach", rewardRate: 0.3, status: "PAID" },
    { amountKrw: 550000, createdAt: "2026-12-03T03:00:00.000Z", orderNo: "A-3", paidAt: null, productSlug: "neora-shop-full", rewardRate: 0.25, status: "PENDING" },
    { amountKrw: 39000, createdAt: "2026-12-04T03:00:00.000Z", orderNo: "A-4", paidAt: "2026-12-04T04:00:00.000Z", productSlug: "autodb-master", rewardRate: 0.4, status: "CANCELLED" },
  ];
  const summary = summarizePartnerMonth("2026-12", rows);
  assert.equal(summary.paidCount, 2);
  assert.equal(summary.pendingCount, 1);
  assert.equal(summary.cancelledCount, 1);
  assert.equal(summary.amountKrw, 138000);
  assert.equal(summary.rewardGrossKrw, 14040 + Math.round((99000 - 9900) * 0.3));
  assert.equal(summary.rows.length, 2);
  // 합계가 각 행의 합과 같다
  const rewardSum = summary.rows.reduce((total, row) => total + row.settlement.rewardGrossKrw, 0);
  assert.equal(summary.rewardGrossKrw, rewardSum);
});

test("여러 달 합계", () => {
  const first = summarizePartnerMonth("2026-11", [
    { amountKrw: 39000, createdAt: "2026-11-01T03:00:00.000Z", orderNo: "B-1", paidAt: "2026-11-01T04:00:00.000Z", productSlug: "autodb-master", rewardRate: 0.4, status: "PAID" },
  ]);
  const second = summarizePartnerMonth("2026-12", [
    { amountKrw: 99000, createdAt: "2026-12-01T03:00:00.000Z", orderNo: "B-2", paidAt: "2026-12-01T04:00:00.000Z", productSlug: "autodb-coach", rewardRate: 0.3, status: "PAID" },
  ]);
  const total = sumPartnerMonths([first, second]);
  assert.equal(total.paidCount, 2);
  assert.equal(total.amountKrw, 138000);
  assert.equal(total.rewardNetKrw, first.rewardNetKrw + second.rewardNetKrw);
});

test("월 키와 한국 시간 보정", () => {
  const now = new Date("2026-12-11T16:30:00.000Z"); // 한국 12-12 01:30
  assert.equal(monthKey(now), "2026-12");
  assert.equal(kstMonthOf("2026-11-30T15:30:00.000Z"), "2026-12", "UTC로는 11월이지만 한국은 12월");
  assert.equal(isValidMonthKey("2026-12"), true);
  assert.equal(isValidMonthKey("2026-13"), false);
  const months = recentMonthKeys(new Date("2026-12-12T03:00:00.000Z"), 3);
  assert.deepEqual(months, ["2026-12", "2026-11", "2026-10"]);
});
