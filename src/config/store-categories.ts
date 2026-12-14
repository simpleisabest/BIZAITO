/**
 * BIZAITO 스토어 카테고리 정본.
 *
 * `/store`는 구글 플레이스토어처럼 상품이 스스로 카테고리에 진열되는 오픈 쇼핑몰이다.
 * 상품(전자책·SaaS·PWA·강의)은 각자의 `category` 값만 정하면 되고, 화면의 카테고리
 * 섹션·필터·개수는 이 파일의 순서와 라벨에서 자동으로 만들어진다.
 *
 * 카테고리를 늘리거나 이름을 바꿀 때는 이 배열만 고친다. 화면 코드에는 카테고리
 * 이름을 직접 쓰지 않는다.
 */

export type StoreCategoryId =
  | "ebook"
  | "agent"
  | "saas"
  | "pwa"
  | "automation"
  | "education";

export type StoreCategory = {
  id: StoreCategoryId;
  label: string;
  description: string;
};

/** 진열 순서 = 이 배열의 순서. */
export const storeCategories: readonly StoreCategory[] = [
  {
    id: "ebook",
    label: "전자책·템플릿",
    description: "결제하면 바로 받는 실전 자료·세팅 키트",
  },
  {
    id: "agent",
    label: "AI 자동화 툴",
    description: "광고·DB·커머스의 반복 업무를 대신하는 AI",
  },
  {
    id: "saas",
    label: "SaaS·웹앱",
    description: "설치 없이 브라우저에서 쓰는 웹 서비스",
  },
  {
    id: "pwa",
    label: "PWA·앱",
    description: "홈 화면에 설치해 쓰는 웹앱과 무료 도구",
  },
  {
    id: "automation",
    label: "수익형 블로그·자동화",
    description: "퍼널·SEO·발송·블로그 수익화를 자동으로 잇는 상품",
  },
  {
    id: "education",
    label: "강의·컨설팅",
    description: "AI 바이브 코딩과 자동화 창업 과정",
  },
];

/**
 * 유료 상품 최저 판매가(원). 대표님 확정(2026-12-05).
 *
 * 판매자는 `0원(무료)`으로 올리거나 `9,900원 이상`으로만 유료 판매할 수 있다.
 * 9,900원 미만 유료 상품은 입점 심사에서 반려한다. 무료 상품은 결제 없이
 * 바로 체험·다운로드 흐름으로 연결한다.
 */
export const STORE_MIN_PAID_PRICE_KRW = 9900;

export function isStoreCategory(value: string | undefined): value is StoreCategoryId {
  return storeCategories.some((category) => category.id === value);
}

export function storeCategoryLabel(id: StoreCategoryId) {
  return storeCategories.find((category) => category.id === id)?.label ?? id;
}

/** 가격 규칙 검사 — 무료(0원) 또는 9,900원 이상만 통과한다. */
export function isValidStorePrice(priceKrw: number) {
  if (!Number.isFinite(priceKrw) || priceKrw < 0) return false;
  return priceKrw === 0 || priceKrw >= STORE_MIN_PAID_PRICE_KRW;
}
