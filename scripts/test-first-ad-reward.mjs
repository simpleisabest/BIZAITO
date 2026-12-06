import assert from "node:assert/strict";
import test from "node:test";

/**
 * 첫광고 리워드 규칙 테스트.
 *
 * 순수 계산(src/lib/sponsor/reward.ts)과 입찰서의 리워드 선택값(src/lib/sponsor/engine.ts)만 확인한다.
 * DB·메일·네트워크는 쓰지 않는다.
 */

const reward = await import("../src/lib/sponsor/reward.ts");
const engine = await import("../src/lib/sponsor/engine.ts");

const validApplication = {
  businessName: "테스트상사",
  businessNumber: "123-45-67890",
  email: "owner@test.co.kr",
  industry: "마케팅 대행",
  landingUrl: "https://test.co.kr",
  managerName: "김담당",
  phone: "010-1234-5678",
  plannedMonth: "next-month",
  plannedSpendKrw: 100_000,
  privacyAccepted: true,
  termsAccepted: true,
};

test("10만 원 미만은 리워드 대상이 아니다", () => {
  const quote = reward.quoteFirstAdReward(99_999);
  assert.equal(quote.eligible, false);
  assert.equal(quote.totalPoints, 0);
  assert.equal(quote.usableTotalKrw, 99_999);
});

test("10만 원 이용 시 40만 포인트가 추가로 쌓인다(1+1 + 보너스)", () => {
  const quote = reward.quoteFirstAdReward(100_000);
  assert.equal(quote.eligible, true);
  assert.equal(quote.basePoints, 100_000);
  assert.equal(quote.bonusPoints, 300_000);
  assert.equal(quote.totalPoints, 400_000);
  // 결제 원금 10만 원 + 추가 포인트 40만 = 총 50만 원 규모
  assert.equal(quote.usableTotalKrw, 500_000);
  assert.match(quote.message, /400,000P/);
  assert.match(quote.message, /500,000원/);
});

test("100만 원 이용 시 130만 포인트가 추가로 쌓인다(상한 없음)", () => {
  const quote = reward.quoteFirstAdReward(1_000_000);
  assert.equal(quote.basePoints, 1_000_000);
  assert.equal(quote.bonusPoints, 300_000);
  assert.equal(quote.totalPoints, 1_300_000);
  assert.equal(quote.usableTotalKrw, 2_300_000);
});

test("100% 리워드는 결제 금액과 같은 금액이다(1+1 구조)", () => {
  for (const spend of [100_000, 250_000, 770_000]) {
    const quote = reward.quoteFirstAdReward(spend);
    assert.equal(quote.basePoints, spend);
    assert.equal(quote.totalPoints, spend + reward.BONUS_POINTS);
  }
});

test("숫자가 아닌 입력·음수는 0으로 다룬다", () => {
  assert.equal(reward.quoteFirstAdReward(Number.NaN).eligible, false);
  assert.equal(reward.quoteFirstAdReward(-50_000).totalPoints, 0);
  assert.equal(reward.quoteFirstAdReward(100_000.9).basePoints, 100_000);
});

test("화면 예시 카드는 모두 조건을 넘는다", () => {
  for (const example of reward.REWARD_EXAMPLES) {
    const quote = reward.quoteFirstAdReward(example.firstSpendKrw);
    assert.equal(quote.eligible, true, example.label);
    assert.ok(quote.totalPoints > quote.firstSpendKrw);
  }
});

test("포인트 표기와 금액 표기", () => {
  assert.equal(reward.formatPoints(400_000), "400,000P");
  assert.equal(reward.won(1_300_000), "1,300,000원");
  assert.equal(reward.formatBusinessNumber("1234567890"), "123-45-67890");
});

test("신청서 정상 입력은 숫자만 남겨 정규화한다", () => {
  const result = reward.validateRewardApplication({
    ...validApplication,
    businessNumber: "123 45 67890",
    email: "Owner@Test.co.kr ",
    plannedSpendKrw: "100000",
    website: "",
  });
  assert.equal(result.ok, true);
  assert.equal(result.value.businessNumber, "1234567890");
  assert.equal(result.value.email, "owner@test.co.kr");
  assert.equal(result.value.plannedSpendKrw, 100_000);
  assert.equal(result.value.termsVersion, reward.REWARD_TERMS_VERSION);
});

test("동의가 없으면 접수하지 않는다", () => {
  const result = reward.validateRewardApplication({ ...validApplication, privacyAccepted: false, termsAccepted: false });
  assert.equal(result.ok, false);
  const fields = result.errors.map((error) => error.field).sort();
  assert.deepEqual(fields, ["privacyAccepted", "termsAccepted"]);
});

test("사업자등록번호는 숫자 10자리여야 한다", () => {
  const result = reward.validateRewardApplication({ ...validApplication, businessNumber: "123456789" });
  assert.equal(result.ok, false);
  assert.equal(result.errors[0].field, "businessNumber");
});

test("랜딩 주소는 비었거나 공개 http(s) 주소여야 한다", () => {
  assert.equal(reward.validateRewardApplication({ ...validApplication, landingUrl: "" }).value.landingUrl, null);
  assert.equal(reward.validateRewardApplication({ ...validApplication, landingUrl: "test.co.kr" }).value.landingUrl, "https://test.co.kr/");
  assert.equal(reward.validateRewardApplication({ ...validApplication, landingUrl: "http://localhost:3000" }).ok, false);
  assert.equal(reward.validateRewardApplication({ ...validApplication, landingUrl: "javascript:alert(1)" }).ok, false);
});

test("예정 금액이 없어도 신청할 수 있고, 시기는 정해진 값만 받는다", () => {
  const result = reward.validateRewardApplication({ ...validApplication, plannedMonth: "someday", plannedSpendKrw: "" });
  assert.equal(result.ok, true);
  assert.equal(result.value.plannedMonth, null);
  assert.equal(result.value.plannedSpendKrw, null);
});

test("입찰서의 첫광고 리워드 선택값이 입찰 레코드까지 전달된다", () => {
  const context = {
    minimumBidKrw: 100_000,
    slot: {
      description: "테스트 자리",
      enabled: true,
      estimatedMonthlyViews: 1,
      houseAd: { affiliate: false, body: "", href: "https://a.com", label: "", serviceName: "", title: "" },
      id: "home-hero",
      name: "홈 상단",
      placement: "홈",
      reservePriceKrw: 100_000,
      site: "BIZAITO",
    },
  };
  const base = {
    amountKrw: 120_000,
    businessName: "테스트상사",
    email: "a@b.co",
    industry: "마케팅",
    landingUrl: "https://a.com",
    managerName: "김담당",
    phone: "01012345678",
    termsAccepted: true,
  };
  const withoutOptIn = engine.validateBidInput({ ...base }, context);
  assert.equal(withoutOptIn.ok, true);
  assert.equal(withoutOptIn.value.firstAdReward, false);

  const withOptIn = engine.validateBidInput({ ...base, firstAdReward: true }, context);
  assert.equal(withOptIn.ok, true);
  assert.equal(withOptIn.value.firstAdReward, true);
});

test("약관 버전은 화면·메일·저장 레코드가 같은 값을 쓴다", () => {
  assert.match(reward.REWARD_TERMS_VERSION, /^first-ad-reward-\d{4}-\d{2}-\d{2}$/);
  assert.equal(reward.POINTS_VALID_DAYS, 90);
  assert.equal(reward.MIN_QUALIFYING_SPEND_KRW, 100_000);
  assert.equal(reward.BONUS_POINTS, 300_000);
});
