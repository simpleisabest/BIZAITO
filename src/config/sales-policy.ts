/**
 * 공개 화면 판매 정책 — 가격 노출 기준 · 일반 대행 비교 · 게재 불가 업종.
 *
 * 2026-12-15 대표님 지시(#90336 · #90337 · #90368 · #90376 · #90377 · #90383).
 *
 * 1) 비로그인 공개 화면에는 고액 구축비(500만 원 이상)를 숫자로 쓰지 않는다.
 *    `별도 상담 문의`로 적고, 실제 금액은 상담에서 범위를 확인한 뒤 전자계약서에 적어 보낸다.
 *    소액 월 사용료(월 33,000원 ~ 33만 원대)는 진입 후크이므로 공개 화면에도 그대로 쓴다.
 * 2) `/store`의 카드 결제 상품 가격은 PG(KICC) 카드 심사 기준이라 이 정책에서 제외한다.
 *    `src/config/store.ts` · `src/config/store-catalog.ts` 값을 그대로 둔다.
 * 3) 비교는 경쟁사 실명 없이 `일반 블로그 대행` 기준으로만 쓴다(표시광고법 리스크 0).
 */

/** 공개 화면에 숫자로 적지 않는 구축비 기준선(원). 이 금액 이상은 상담 문의로 적는다. */
export const PUBLIC_BUILD_PRICE_LIMIT_KRW = 5_000_000;

/** 기준선 이상일 때 화면에 쓰는 말. */
export const PUBLIC_BUILD_PRICE_LABEL = "별도 상담 문의";

/**
 * 구축비 표기 — 기준선 미만은 금액 그대로, 이상은 `별도 상담 문의`.
 *
 * `/store` 상품 가격에는 쓰지 않는다(PG 심사 대상).
 */
export function publicBuildPriceLabel(priceKrw: number): string {
  if (!Number.isFinite(priceKrw) || priceKrw <= 0) return PUBLIC_BUILD_PRICE_LABEL;
  if (priceKrw >= PUBLIC_BUILD_PRICE_LIMIT_KRW) return PUBLIC_BUILD_PRICE_LABEL;
  return `${new Intl.NumberFormat("ko-KR").format(priceKrw)}원`;
}

/** 공개 화면 가격 자리에 함께 쓰는 설명. */
export const publicPriceGateNote =
  "구축비와 월 운영비는 업종·지점 수·범위에 따라 달라서 공개 화면에는 숫자를 적지 않습니다. 상담 신청서를 받은 뒤 범위에 맞춰 한 번에 안내드리고, 확정 금액은 전자계약서에 적어 보내드립니다.";

/**
 * 일반 블로그 대행 vs 비자이토 — 비교표.
 *
 * 경쟁사 이름은 쓰지 않는다. 왼쪽은 업종에서 흔한 일반 대행 기준, 오른쪽은 우리가 실제로 하는 일.
 * `core` 4줄은 대표님이 지시한 항목(발행량·글 퀄리티·비주얼·검색엔진 포맷)이고,
 * `extra` 2줄은 그 뒤에 붙는 차이(언어·자산)다.
 */
export type AgencyComparisonRow = {
  id: string;
  label: string;
  /** 일반 블로그 대행 */
  bad: string;
  /** 비자이토 */
  good: string;
};

export const agencyComparisonCore: readonly AgencyComparisonRow[] = [
  {
    id: "volume",
    label: "발행량",
    bad: "월 10~20건, 사람이 손으로 씁니다",
    good: "매일 자동 발행, 월 30~300편",
  },
  {
    id: "quality",
    label: "글 퀄리티",
    bad: "500자 안팎 단문",
    good: "2,500자 이상(영문 1,200단어 이상) 심층 글",
  },
  {
    id: "visual",
    label: "비주얼",
    bad: "글자와 사진 몇 장",
    good: "3D 포스터 · 인포그래픽 · 체류 도구(챌린지아·네오스툴즈)",
  },
  {
    id: "format",
    label: "검색엔진 포맷",
    bad: "일반 글 한 편",
    good: "구조화 데이터(JSON-LD · Discover · Query Fan-Out) + 글로벌 백링크",
  },
] as const;

export const agencyComparisonExtra: readonly AgencyComparisonRow[] = [
  {
    id: "language",
    label: "언어",
    bad: "한국어 한 가지",
    good: "전 세계 언어 자동 번역",
  },
  {
    id: "asset",
    label: "계약이 끝나면",
    bad: "남는 자산이 없습니다",
    good: "내 도메인·내 사이트로 남습니다",
  },
] as const;

/** 비교표 전체 6줄. */
export const agencyComparisonRows: readonly AgencyComparisonRow[] = [
  ...agencyComparisonCore,
  ...agencyComparisonExtra,
];

/** 비교표 아래에 붙는 기준 문구. */
export const agencyComparisonNote =
  "왼쪽은 일반 블로그 대행에서 흔한 조건이고, 업체와 작업 범위에 따라 다를 수 있습니다.";

/**
 * 수익형 블로그(`/autorevenue`) 전용 발행량 문구 — 2026-12-20 대표님 지시(`[#132933]`·`[#132936]`).
 * "무조건 20편"·"하루 20편"·"월 600편" 같은 고정 대량 발행 약속 대신,
 * "저품질 예방과 검색 환경에 맞춰 하루 1편에서 20편까지 유동적으로 발행"으로 통일한다.
 */
export const revenueBlogVolumeRow: AgencyComparisonRow = {
  id: "volume",
  label: "발행량",
  bad: "월 15~30편 = 연 180~360편, 손으로 씀",
  good: "저품질 예방 · 하루 1~20편 유동 발행",
};

/** 그 수치를 화면에 크게 적을 때 쓰는 문구. */
export const revenueBlogVolumeHeadline = "저품질 예방 · 하루 1~20편 유동 발행";
export const revenueBlogVolumeNote =
  "저품질 예방과 검색 환경에 맞춰 하루 1편에서 20편까지 유동적으로 발행합니다. 시중 대행사가 월 15~30편(연 180~360편)에서 끝날 때, 여러 사이트와 전 세계 언어판을 합쳐 쌓아 갑니다.";

/** 게재·홍보하지 않는 업종 — 대표님 확정 원칙(#90383). */
export const prohibitedIndustryNotice =
  "단, 불법·편법·허위과대광고 업종은 절대 제작·홍보해 드리지 않습니다.";

/** 위 원칙에 걸리는 업종 예시(광고 심의 기준과 같은 목록). */
export const prohibitedIndustries = [
  "도박·사행성",
  "불법 리딩·유사투자자문",
  "성인·유흥",
  "마약·총기 등 불법 상품",
  "다단계·피라미드",
  "허위·과대광고",
] as const;
