import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import {
  PUBLIC_BUILD_PRICE_LABEL,
  PUBLIC_BUILD_PRICE_LIMIT_KRW,
  agencyComparisonCore,
  prohibitedIndustryNotice,
  publicBuildPriceLabel,
  revenueBlogVolumeRow,
} from "../src/config/sales-policy.ts";

/**
 * 공개 화면 가격 정책 검증 — 2026-12-15 대표님 지시(#90336·#90337·#90368·#90376·#90377·#90383).
 *
 * ① `publicBuildPriceLabel`이 500만 원 이상을 `별도 상담 문의`로 바꾸는지.
 * ② 비로그인 공개 퍼널 화면(`/salesman365`·`/enterprise`·`/autorevenue`) 소스에
 *    고액 구축비 숫자(550만·1,000만·1,100만·1,500만)가 다시 들어오지 않았는지.
 * ③ 비교표 4줄과 불법·편법·허위과대광고 고지가 그대로 있는지.
 *
 * `/store`는 KICC 카드 심사 대상이라 검사에서 제외한다(가격 구조 보호).
 */

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("500만 원 미만 구축비는 금액 그대로 적는다", () => {
  assert.equal(publicBuildPriceLabel(550_000), "550,000원");
  assert.equal(publicBuildPriceLabel(1_100_000), "1,100,000원");
  assert.equal(publicBuildPriceLabel(3_300_000), "3,300,000원");
  assert.equal(publicBuildPriceLabel(PUBLIC_BUILD_PRICE_LIMIT_KRW - 1), "4,999,999원");
});

test("500만 원 이상 구축비는 별도 상담 문의로 바꾼다", () => {
  assert.equal(publicBuildPriceLabel(5_000_000), PUBLIC_BUILD_PRICE_LABEL);
  assert.equal(publicBuildPriceLabel(5_500_000), PUBLIC_BUILD_PRICE_LABEL);
  assert.equal(publicBuildPriceLabel(11_000_000), PUBLIC_BUILD_PRICE_LABEL);
  assert.equal(publicBuildPriceLabel(15_000_000), PUBLIC_BUILD_PRICE_LABEL);
  assert.equal(publicBuildPriceLabel(0), PUBLIC_BUILD_PRICE_LABEL);
});

test("공개 퍼널 화면 소스에 고액 구축비 숫자가 없다", () => {
  const pages = [
    "src/app/salesman365/page.tsx",
    "src/app/enterprise/page.tsx",
    "src/app/autorevenue/page.tsx",
    "src/components/salesman365/lead-form.tsx",
    "src/components/salesman365/estimate-calculator.tsx",
    "src/components/salesman365/demo-stage.tsx",
    "src/components/enterprise/lead-form.tsx",
  ];
  // 550만·1,000만·1,100만·1,500만 원을 화면에 적는 모든 표기.
  const forbidden = [
    "5,500,000원",
    "11,000,000원",
    "15,000,000원",
    "10,000,000원",
    "550만 원",
    "1,000만 원",
    "1,100만 원",
    "1,500만 원",
  ];
  for (const path of pages) {
    const source = read(path);
    for (const needle of forbidden) {
      assert.equal(source.includes(needle), false, `${path}에 ${needle} 노출`);
    }
  }
});

test("비교표 핵심 4줄이 대표님 지시 항목을 담는다", () => {
  assert.deepEqual(
    agencyComparisonCore.map((row) => row.id),
    ["volume", "quality", "visual", "format"],
  );
  const joined = agencyComparisonCore.map((row) => `${row.label} ${row.bad} ${row.good}`).join(" ");
  for (const needle of ["발행량", "2,500자", "1,200단어", "3D 포스터", "인포그래픽", "JSON-LD", "Query Fan-Out", "백링크"]) {
    assert.ok(joined.includes(needle), `비교표에 ${needle} 없음`);
  }
});

test("수익형 블로그는 '저품질 예방 · 하루 1~20편 유동 발행'을 앞세운다(#132933·#132936)", () => {
  assert.equal(revenueBlogVolumeRow.good, "저품질 예방 · 하루 1~20편 유동 발행");
  assert.ok(revenueBlogVolumeRow.bad.includes("연 180~360편"));
  const page = read("src/app/autorevenue/page.tsx");
  assert.ok(page.includes("revenueBlogVolumeRow"), "비교표에 유동 발행 행이 없다");
  assert.ok(page.includes("ar-stat-num") && page.includes("1~20편"), "수치 밴드가 없다");
  assert.equal(page.includes("7,000편 이상"), false, "고정 대량 발행 문구가 남아 있다");
});

test("불법·편법·허위과대광고 고지가 두 랜딩에 들어간다", () => {
  assert.equal(prohibitedIndustryNotice, "단, 불법·편법·허위과대광고 업종은 절대 제작·홍보해 드리지 않습니다.");
  for (const path of ["src/app/salesman365/page.tsx", "src/app/autorevenue/page.tsx", "src/app/enterprise/page.tsx"]) {
    assert.ok(read(path).includes("prohibitedIndustryNotice"), `${path}에 고지 없음`);
  }
});
