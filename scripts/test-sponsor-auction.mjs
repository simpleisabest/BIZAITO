import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

/**
 * 월간 스폰서 입찰 규칙 테스트.
 *
 * 순수 엔진(src/lib/sponsor/engine.ts)을 CommonJS 로 컴파일해 그대로 검사한다.
 * DB·네트워크 없이 마감·순위·승계·게재 규칙만 확인한다.
 */

const outDir = mkdtempSync(join(tmpdir(), "bizaito-sponsor-"));
process.on("exit", () => rmSync(outDir, { force: true, recursive: true }));

execFileSync(
  process.platform === "win32" ? "npx.cmd" : "npx",
  [
    "tsc",
    "src/lib/sponsor/contracts.ts",
    "src/lib/sponsor/engine.ts",
    "--module",
    "commonjs",
    "--target",
    "es2022",
    "--moduleResolution",
    "node",
    "--esModuleInterop",
    "--skipLibCheck",
    "--outDir",
    outDir,
  ],
  { stdio: "inherit" },
);

const require = createRequire(import.meta.url);
const engine = require(join(outDir, "engine.js"));

const slot = {
  id: "home-hero",
  site: "BIZAITO",
  name: "홈 상단 스폰서 배너",
  placement: "홈",
  description: "테스트",
  reservePriceKrw: 100000,
  estimatedMonthlyViews: 1000,
  houseAd: { affiliate: false, body: "자체 광고", href: "https://bizaito.com", label: "자체 광고", serviceName: "오토디비", title: "자체 광고" },
  enabled: true,
};

function bid(overrides = {}) {
  return {
    amountKrw: 120000,
    bidderKey: "11111111-1111-4111-8111-111111111111",
    businessName: "테스트상사",
    createdAt: "2026-12-05T01:00:00.000Z",
    email: "bidder@example.com",
    id: "bid-1",
    industry: "마케팅 대행",
    landingUrl: "https://example.com",
    managerName: "김담당",
    month: "2027-01",
    phone: "010-0000-0000",
    screening: { matchedKeywords: [], reason: null, result: "PASS" },
    site: "BIZAITO",
    slotId: "home-hero",
    status: "ACTIVE",
    termsVersion: "sponsor-terms-2026-12-05",
    ...overrides,
  };
}

test("회차 일정은 한국 시각 기준 전월 1일 시작 · 20일 마감 · 25일 결제 · 다음 달 1일 게재", () => {
  const round = engine.auctionRoundForMonth("2027-01");
  assert.equal(round.opensAt, "2026-12-01T00:00:00+09:00");
  assert.equal(round.closesAt, "2026-12-20T23:59:59+09:00");
  assert.equal(round.paymentDueAt, "2026-12-25T23:59:59+09:00");
  assert.equal(round.publishAt, "2027-01-01T00:00:00+09:00");
});

test("지금 화면에 보여 줄 회차는 마감 전이면 다음 달, 마감 뒤면 그다음 달", () => {
  assert.equal(engine.currentRound(new Date("2026-12-05T10:00:00+09:00")).month, "2027-01");
  assert.equal(engine.currentRound(new Date("2026-12-20T23:59:59+09:00")).month, "2027-01");
  assert.equal(engine.currentRound(new Date("2026-12-21T00:00:00+09:00")).month, "2027-02");
  // 2월 회차는 1월 1일에 열린다. 그전에는 "시작 전" 상태로 보인다.
  assert.equal(engine.currentRound(new Date("2026-12-31T23:00:00+09:00")).opensAt, "2027-01-01T00:00:00+09:00");
});

test("입찰서 검사: 최저가·필수값·약관·랜딩 주소", () => {
  const context = { minimumBidKrw: 110000, slot };
  assert.equal(engine.validateBidInput({ amountKrw: 105000, businessName: "테스트상사", email: "a@b.co", industry: "마케팅", landingUrl: "https://a.com", managerName: "김담당", phone: "01012345678", termsAccepted: true }, context).ok, false);
  const good = engine.validateBidInput({ amountKrw: 120000, businessName: "테스트상사", email: "a@b.co", industry: "마케팅", landingUrl: "https://a.com", managerName: "김담당", phone: "01012345678", termsAccepted: true }, context);
  assert.equal(good.ok, true);
  assert.equal(good.value.landingUrl, "https://a.com/");
  assert.equal(engine.validateBidInput({ amountKrw: 120000, businessName: "테스트상사", email: "a@b.co", industry: "마케팅", landingUrl: "http://localhost:3000", managerName: "김담당", phone: "01012345678", termsAccepted: true }, context).ok, false);
  assert.equal(engine.validateBidInput({ amountKrw: 120000, businessName: "테스트상사", email: "a@b.co", industry: "마케팅", landingUrl: "https://a.com", managerName: "김담당", phone: "01012345678", termsAccepted: false }, context).ok, false);
});

test("불법·사행성·유사투자자문은 접수 단계에서 막고, 규제 업종은 검수 표시", () => {
  assert.equal(engine.screenAdvertiser({ businessName: "행운카지노", industry: "오락", landingUrl: "https://a.com" }).result, "BLOCK");
  assert.equal(engine.screenAdvertiser({ businessName: "정직한상사", industry: "주식 리딩방", landingUrl: "https://a.com" }).result, "BLOCK");
  assert.equal(engine.screenAdvertiser({ businessName: "한빛대부", industry: "대출", landingUrl: "https://a.com" }).result, "REVIEW");
  assert.equal(engine.screenAdvertiser({ businessName: "비자이토", industry: "마케팅 대행", landingUrl: "https://a.com" }).result, "PASS");
});

test("순위: 금액 우선, 같으면 먼저 접수, 같은 입찰자는 가장 높은 한 건만", () => {
  const bids = [
    bid({ amountKrw: 130000, bidderKey: "a", createdAt: "2026-12-05T02:00:00.000Z", id: "1" }),
    bid({ amountKrw: 150000, bidderKey: "b", createdAt: "2026-12-05T03:00:00.000Z", id: "2" }),
    bid({ amountKrw: 150000, bidderKey: "c", createdAt: "2026-12-05T01:00:00.000Z", id: "3" }),
    bid({ amountKrw: 120000, bidderKey: "a", createdAt: "2026-12-05T04:00:00.000Z", id: "4" }),
  ];
  const ranked = engine.rankBids(bids, slot.reservePriceKrw);
  assert.deepEqual(ranked.map((entry) => entry.bid.id), ["3", "2", "1"]);
  assert.equal(engine.minimumBidKrw(slot.reservePriceKrw, ranked), 160000);
});

test("마감 뒤에는 1위가 결제 대기로 확정되고 낙찰 안내가 만들어진다", () => {
  const round = engine.auctionRoundForMonth("2027-01");
  const now = new Date("2026-12-21T09:00:00+09:00");
  const result = engine.settleAuction({ award: null, bids: [bid({ amountKrw: 200000 })], now, round, slot });
  assert.equal(result.phase, "AWAITING_PAYMENT");
  assert.equal(result.award?.rank, 1);
  assert.equal(result.award?.status, "PENDING_PAYMENT");
  assert.equal(result.notices[0].kind, "WIN");
});

test("1위가 미결제면 차순위가 승계되고, 다음 실행에서 수상 기록이 만들어진다", () => {
  const round = engine.auctionRoundForMonth("2027-01");
  const bids = [bid({ amountKrw: 200000, bidderKey: "a", id: "leader" }), bid({ amountKrw: 150000, bidderKey: "b", id: "second", createdAt: "2026-12-06T01:00:00.000Z" })];
  const first = engine.settleAuction({ award: null, bids, now: new Date("2026-12-21T09:00:00+09:00"), round, slot });
  const forfeited = engine.settleAuction({ award: first.award, bids, now: new Date("2026-12-26T09:00:00+09:00"), round, slot });
  assert.equal(forfeited.award?.status, "FORFEITED");
  const successor = engine.settleAuction({ award: forfeited.award, bids, now: new Date("2026-12-26T09:05:00+09:00"), round, slot });
  assert.equal(successor.award?.rank, 2);
  assert.equal(successor.award?.bidId, "second");
  assert.equal(successor.notices[0].kind, "SUCCESSION");
});

test("입찰이 없으면 자체 광고가 채우고, 결제·게재일이 지나면 광고주가 확정된다", () => {
  const round = engine.auctionRoundForMonth("2027-01");
  assert.equal(engine.settleAuction({ award: null, bids: [], now: new Date("2026-12-21T09:00:00+09:00"), round, slot }).phase, "HOUSE");

  const published = engine.settleAuction({
    award: { bidId: "bid-1", createdAt: "2026-12-21T00:00:00.000Z", id: "home-hero:2027-01:1", month: "2027-01", note: "", paymentDueAt: "2026-12-25T23:59:59+09:00", rank: 1, slotId: "home-hero", status: "APPROVED", updatedAt: "2026-12-21T00:00:00.000Z" },
    bids: [bid({ amountKrw: 200000 })],
    now: new Date("2027-01-01T00:00:01+09:00"),
    round,
    slot,
  });
  assert.equal(published.phase, "PUBLISHED");
  assert.deepEqual(published.bidStatusChanges, [{ bidId: "bid-1", status: "WON" }]);
});

test("공개 현황은 금액·순위만 내보내고 업체명은 감춘다", () => {
  const round = engine.auctionRoundForMonth("2027-01");
  const board = engine.buildBoard({
    award: null,
    bids: [bid({ amountKrw: 200000, businessName: "비밀상사" })],
    now: new Date("2026-12-10T09:00:00+09:00"),
    round,
    slot,
  });
  assert.equal(JSON.stringify(board).includes("비밀상사"), false);
  assert.equal(board.highestBidKrw, 200000);
  assert.equal(board.phase, "OPEN");
  assert.equal(board.publishedSponsor, null);
});
