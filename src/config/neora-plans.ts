/**
 * 니오라 사업자 전용몰 — 블로그 자동 포스팅·숏폼 요금제의 유일한 숫자 출처.
 * 랜딩(`/neora`)·신청 폼(`neora-signup-cta`)이 모두 이 파일을 읽으므로,
 * 가격·편수가 바뀌면 여기 한 곳만 고치면 화면과 합계 계산이 함께 움직인다.
 *
 * 2026-12-10 대표님 최종 확정 (전부 부가세 포함 표기)
 *   블로그 자동 포스팅: 기본 30편 33,000 · 부스터 90편 66,000 · 파워 150편 99,000 · 맥스 300편 176,000
 *     네 요금제 모두 [내 쇼핑몰 자동 발행 + 티스토리 원고 + 네이버 원고] 3종을 똑같이 제공하고,
 *     차이는 월 편수뿐이다. 맥스(300편)는 하루 10편.
 *   숏폼 콘텐츠 생산(선택): 없음 0 · 10편 33,000 · 20편 66,000 · 30편 99,000 · 60편 176,000
 *     두 상품이 33,000 · 66,000 · 99,000 · 176,000원으로 같은 계단을 쓴다. 60편은 하루 2편.
 */

export interface NeoraPlan {
  /** 신청 폼 select 값. */
  id: string;
  /** 요금제 이름 (블로그만 쓴다: 기본·부스터·파워·맥스) */
  name?: string;
  /** 한 달 발행 편수 */
  postsPerMonth: number;
  /** 하루 평균 편수 — 화면에 하루 편수를 안내하는 요금제만 적는다. */
  postsPerDay?: number;
  /** 월 이용료 (원, 부가세 포함) */
  price: number;
  /** 공급가 (원, 부가세 별도 — 세금계산서용) */
  supplyPrice: number;
}

/* ───────── 블로그 자동 포스팅 (기본 포함 유지비) ───────── */

export const NEORA_BLOG_PLANS: readonly NeoraPlan[] = [
  { id: "30", name: "기본", postsPerMonth: 30, postsPerDay: 1, price: 33_000, supplyPrice: 30_000 },
  { id: "90", name: "부스터", postsPerMonth: 90, postsPerDay: 3, price: 66_000, supplyPrice: 60_000 },
  { id: "150", name: "파워", postsPerMonth: 150, postsPerDay: 5, price: 99_000, supplyPrice: 90_000 },
  { id: "300", name: "맥스", postsPerMonth: 300, postsPerDay: 10, price: 176_000, supplyPrice: 160_000 },
];

/** 기본 포함 요금제(월 30편) — 유지비 카드의 기준 금액. */
export const DEFAULT_NEORA_BLOG_PLAN_ID = "30";

/* ───────── 숏폼 (선택) ───────── */

export const NEORA_SHORTS_PLANS: readonly NeoraPlan[] = [
  { id: "10", postsPerMonth: 10, price: 33_000, supplyPrice: 30_000 },
  { id: "20", postsPerMonth: 20, price: 66_000, supplyPrice: 60_000 },
  { id: "30", postsPerMonth: 30, price: 99_000, supplyPrice: 90_000 },
  { id: "60", postsPerMonth: 60, postsPerDay: 2, price: 176_000, supplyPrice: 160_000 },
];

/** '숏폼 없음' — 폼 기본값. */
export const NEORA_SHORTS_NONE_ID = "none";

/** 가장 높은 단계 — 화면 안내 문구에 쓴다. */
export const TOP_NEORA_BLOG_PLAN = NEORA_BLOG_PLANS[NEORA_BLOG_PLANS.length - 1];
export const TOP_NEORA_SHORTS_PLAN = NEORA_SHORTS_PLANS[NEORA_SHORTS_PLANS.length - 1];

/* ───────── 조회·표기 도우미 ───────── */

export function findNeoraBlogPlan(id: string | null | undefined): NeoraPlan {
  return (
    NEORA_BLOG_PLANS.find((plan) => plan.id === id) ??
    NEORA_BLOG_PLANS.find((plan) => plan.id === DEFAULT_NEORA_BLOG_PLAN_ID) ??
    NEORA_BLOG_PLANS[0]
  );
}

export function findNeoraShortsPlan(id: string | null | undefined): NeoraPlan | null {
  return NEORA_SHORTS_PLANS.find((plan) => plan.id === id) ?? null;
}

/** 원 단위 금액을 화면 표기(33,000원)로 바꾼다. */
export function neoraWon(value: number): string {
  return `${value.toLocaleString("ko-KR")}원`;
}

/** 편수 목록을 '30·90·150·300편' 형태로 만든다. */
export function neoraEditionList(): string {
  return `${NEORA_BLOG_PLANS.map((plan) => plan.postsPerMonth).join("·")}편`;
}
