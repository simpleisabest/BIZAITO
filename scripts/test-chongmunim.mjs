import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

import {
  CM_DISCLAIMER,
  CM_GROUPROOM_URL,
  CM_PRIVACY_PROMISE,
  COMPARE_COLUMNS,
  COMPARE_ROWS,
  CRM_ERP_SECTION,
  HONEST_COMPARE_ROWS,
  HOME_FAQ,
  PRICING_FAQ,
  PRICING_PLANS,
  SERIES_FAQ,
  SERIES_GLANCE_SECTION,
  SERIES_ITEMS,
  SETUP_OPTION,
  WHY_TOGETHER_SECTION,
} from "../src/components/chongmunim/content.ts";
import {
  TENANTS,
  buildLedgerCsv,
  cloneEntries,
  cloneMembers,
  csvRowCount,
  ledgerCsvFileName,
  summarize,
} from "../src/components/chongmunim/data.ts";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const sources = [
  "src/app/chongmunim/layout.tsx",
  "src/app/chongmunim/page.tsx",
  "src/app/chongmunim/series/page.tsx",
  "src/app/chongmunim/pricing/page.tsx",
  "src/components/chongmunim/content.ts",
  "src/components/chongmunim/data.ts",
  "src/components/chongmunim/demo.tsx",
  "src/components/chongmunim/dolpini-cta.tsx",
  "src/components/chongmunim/footer.tsx",
  "src/components/chongmunim/header.tsx",
  "src/components/chongmunim/language-button.tsx",
  "src/components/chongmunim/share-button.tsx",
  "src/components/chongmunim/share-link-button.tsx",
  "src/components/chongmunim/series-comparison.tsx",
];

async function readSource(file) {
  return readFile(path.join(root, file), "utf8");
}

test("홈·비교 앞단에는 가격 숫자가 없다", () => {
  const homeStrings = [
    HOME_FAQ.map((f) => `${f.q} ${f.a}`).join(" "),
    SERIES_FAQ.map((f) => `${f.q} ${f.a}`).join(" "),
    SERIES_ITEMS.map((s) => `${s.name} ${s.line} ${s.detail}`).join(" "),
    JSON.stringify(CRM_ERP_SECTION),
    JSON.stringify(WHY_TOGETHER_SECTION),
    JSON.stringify(SERIES_GLANCE_SECTION),
    JSON.stringify(HONEST_COMPARE_ROWS),
    JSON.stringify(COMPARE_ROWS),
  ].join(" ");
  assert.equal(/33,000|22,000|330,000|220,000|660,000|550,000/.test(homeStrings), false);
});

test("가격 안내 문구에는 부가세·세금·VAT 표기가 없다", () => {
  const pricingStrings = [JSON.stringify(PRICING_PLANS), JSON.stringify(PRICING_FAQ), JSON.stringify(SETUP_OPTION)].join(" ");
  assert.equal(/부가세|세금|VAT/i.test(pricingStrings), false);
});

test("가격표 값은 대표님 확정 그대로다", () => {
  const all = JSON.stringify(PRICING_PLANS);
  for (const value of ["월 33,000원", "연 330,000원", "월 22,000원", "연 220,000원", "맞춤 견적", "무료"]) {
    assert.ok(all.includes(value), value);
  }
  const setup = JSON.stringify(SETUP_OPTION);
  for (const value of ["660,000원", "550,000원", "330,000원", "50% 할인"]) {
    assert.ok(setup.includes(value), value);
  }
});

test("경쟁사 실명·카카오톡 언급이 없다", () => {
  const banned = /자비스|이카운트|경리나라|얼마에요|스팬딧|비즈플레이|캐시노트|총무의가계부|페이마인드|더존|세일즈포스|카카오|카톡/;
  return Promise.all(sources.map(readSource)).then((texts) => {
    for (const text of texts) assert.equal(banned.test(text), false);
  });
});

test("비교표는 A사·B사·C사 익명으로만 적는다", () => {
  assert.deepEqual(
    COMPARE_COLUMNS.map((c) => `${c.label}(${c.note})`),
    ["A사(동호회 회비 앱)", "B사(소기업 경리·ERP)", "C사(영수증 정산 앱)", "최고예요 시리즈(BIZAITO · 5가지를 한 번에)"],
  );
  assert.deepEqual(
    HONEST_COMPARE_ROWS.map((r) => r.label),
    ["영수증 사진 자동 정리", "회원·고객 관리 (CRM)", "다중 지회·지사 통합", "전자계약서·단체방·자동 블로그 3편"],
  );
});

test("최고예요 시리즈 5종·한눈에 보기 3종", () => {
  assert.deepEqual(
    SERIES_ITEMS.map((s) => s.name),
    ["오토액션", "돌피니", "모모씨싸인", "최고예요 총무님", "블로그 자동 발행"],
  );
  assert.ok(SERIES_ITEMS[4].line.includes("하루 3편"));
  assert.deepEqual(
    SERIES_GLANCE_SECTION.items.map((s) => s.name),
    ["최고예요 총무님", "최고예요 CRM", "최고예요 ERP"],
  );
});

test("면책 고지·보안 약속·돌피니 단체방 주소", () => {
  assert.ok(CM_DISCLAIMER.includes("세무 신고 대행·법률 자문을 제공하지 않습니다"));
  assert.ok(CM_PRIVACY_PROMISE.includes("운영진은 장부·영수증 내용을 열람하지 않습니다"));
  assert.equal(CM_GROUPROOM_URL, "https://dolpini.com/grouproom/");
});

test("세 지회 통합 집계와 1탭 납부 토글 계산", () => {
  const tenant = TENANTS[0];
  const members = cloneMembers();
  const entries = cloneEntries();
  let s = summarize(tenant, "ALL", members, entries);
  assert.equal(s.income, 255000);
  assert.equal(s.expense, 170000);
  assert.equal(s.balance, 85000);
  assert.equal(s.duesUnpaid, 80000);
  assert.equal(s.paidCount, 10);
  assert.equal(s.unpaidCount, 5);

  // 미납 1명(이정민, 20,000원)을 납부로 바꾸면 수입·잔액이 오르고 미납이 내려간다.
  const toggled = members.map((m) => (m.id === "m-103" ? { ...m, paid: true } : m));
  s = summarize(tenant, "ALL", toggled, entries);
  assert.equal(s.income, 275000);
  assert.equal(s.balance, 105000);
  assert.equal(s.duesUnpaid, 60000);

  // 개별 지회(청년부)만 보면 그 지회 숫자만 나온다.
  const youth = summarize(tenant, "B-102", members, entries);
  assert.equal(youth.income, 45000);
  assert.equal(youth.expense, 70000);
  assert.equal(youth.duesUnpaid, 30000);
});

test("CSV는 머리글·회비·지출 줄을 담고 파일 이름이 정해진 형식이다", () => {
  const tenant = TENANTS[0];
  const s = summarize(tenant, "ALL", cloneMembers(), cloneEntries());
  const csv = buildLedgerCsv(s);
  const lines = csv.split("\r\n");
  assert.equal(lines[0], "날짜,구분,지회,항목,거래처·사용처,누구와·왜,결제수단,금액(원),증빙");
  assert.ok(csv.includes("회비 수입"));
  assert.ok(csv.includes("회비 미납"));
  assert.ok(csv.includes("누구와·왜") || csv.includes("예배 후 친교, 전 성도"));
  assert.equal(lines.length, 1 + csvRowCount(s));
  // 쉼표가 든 메모는 따옴표로 감싼다.
  assert.ok(lines.some((line) => line.includes('"') && line.includes(",")));
  assert.equal(ledgerCsvFileName("한빛교회", "본사 통합"), "최고예요총무님_장부_한빛교회_본사통합_2027-01.csv");
});

test("모든 화면 파일이 존재한다", async () => {
  const dirs = ["src/app/chongmunim", "src/components/chongmunim"];
  for (const dir of dirs) {
    const files = await readdir(path.join(root, dir), { recursive: true });
    assert.ok(files.length > 0, dir);
  }
});
