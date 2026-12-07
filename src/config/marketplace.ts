/**
 * BIZAITO STORE · SaaS 스토어 카탈로그.
 *
 * 원칙
 * - 등록된 솔루션은 실제로 운영 중인 사이트만 링크한다. (2026-12-05 HTTP 200 확인)
 * - 아직 열지 않은 솔루션은 `preparing`으로 표시하고 구매·주문이 되는 것처럼 쓰지 않는다.
 * - 가격·후기·평점처럼 확인되지 않은 값은 만들지 않는다.
 * - 판매 수수료는 정률 10%(PG 포함)로 확정되어 있다. (src/config/affiliate.ts)
 */
export type MarketplaceCategoryId =
  | "education"
  | "marketing"
  | "commerce"
  | "finance"
  | "utility";

export type MarketplaceCategory = {
  id: MarketplaceCategoryId;
  label: string;
  description: string;
};

export type MarketplaceProduct = {
  slug: string;
  name: string;
  nameEn: string;
  monogram: string;
  category: MarketplaceCategoryId;
  tagline: string;
  description: string;
  highlights: readonly string[];
  url: string;
  status: "live" | "preparing";
  statusLabel: string;
  featured?: boolean;
  accent: string;
  /**
   * 노출 금지(비공개) 솔루션. 스토어·홈·검색·제휴 목록에서 자동으로 빠진다.
   * 다시 열 때는 이 줄만 지우면 된다. (2026-12-07 대표님 "아직 노출금지")
   */
  hidden?: boolean;
};

export const marketplaceCategories: readonly MarketplaceCategory[] = [
  { id: "education", label: "AI 교육·제작", description: "AI 교육과 웹·앱·랜딩 제작" },
  { id: "marketing", label: "마케팅·SEO", description: "검색 유입과 퍼널·DB 자동화" },
  { id: "commerce", label: "커머스 자동화", description: "상품 등록·홍보·주문 자동화" },
  { id: "finance", label: "금융·데이터", description: "트레이딩 훈련과 경제 지표" },
  { id: "utility", label: "유틸리티", description: "무료 도구와 문제 해결 가이드" },
] as const;

const allMarketplaceProducts: readonly MarketplaceProduct[] = [
  {
    slug: "prime-coding-lab",
    name: "프라임코딩랩",
    nameEn: "PRIME CODING LAB",
    monogram: "PC",
    category: "education",
    tagline: "AI 바이브 코딩 교육 · 맞춤형 웹·앱·랜딩 제작",
    description:
      "기획부터 디자인·개발·운영까지 한 흐름으로 홈페이지·랜딩·앱·플랫폼을 제작하고, AI 바이브 코딩 교육과 기업·기관 출강을 진행합니다.",
    highlights: ["AI 바이브 코딩 실전 교육·출강", "홈페이지·랜딩·앱·플랫폼 제작", "오픈 후 유지보수·운영 지원"],
    url: "https://primecodinglab.com",
    status: "live",
    statusLabel: "운영 중",
    featured: true,
    accent: "from-[#315dff] to-[#7a42e8]",
  },
  {
    slug: "cloudtem",
    name: "클라우드템",
    nameEn: "CLOUDTEM",
    monogram: "CT",
    category: "commerce",
    tagline: "직원 월급 0원! 잠든 사이 상품등록·홍보까지 100% AI",
    description:
      "상품 수집부터 쇼핑몰 등록, 영상 제작과 SNS 마케팅까지 AI 브라우저가 반복 업무를 대신하는 커머스 자동화 솔루션입니다.",
    highlights: ["AI 브라우저 자동화", "상품 수집·쇼핑몰 등록", "영상·SNS 홍보 자동화"],
    url: "https://cloudtem.co.kr/r/sufPuxSA",
    status: "live",
    statusLabel: "운영 중",
    featured: true,
    accent: "from-[#0ea5e9] to-[#2563eb]",
  },
  {
    slug: "backlink-signal",
    name: "백링크 시그널",
    nameEn: "BACKLINK SIGNAL",
    monogram: "BS",
    category: "marketing",
    tagline: "SEO · 백링크 분석 · AI 검색 인용",
    description:
      "백링크 레이더로 사이트의 검색 신호를 진단하고, 검색엔진과 생성형 AI가 인용하기 좋은 콘텐츠 구조를 점검합니다.",
    highlights: ["백링크 레이더 진단", "SEO·콘텐츠 구조 점검", "AI 검색(GEO·AEO) 대비"],
    url: "https://backlinksignal.com",
    status: "live",
    statusLabel: "운영 중",
    featured: true,
    accent: "from-[#7c3aed] to-[#c026d3]",
  },
  {
    slug: "dbtalk",
    name: "디비톡",
    nameEn: "DB TALK",
    monogram: "DB",
    category: "marketing",
    tagline: "상품에서 상담으로, 상담에서 고객으로",
    description:
      "상품별 페이지로 관심을 모으고 상담·예약·견적을 고객 기록으로 연결하는 사업자용 AI 모객 관리 서비스입니다. 첫 캠페인은 14일 무료로 시작하며 자동 유료 전환은 없고, 캠페인 1건은 월 29,700원(부가세 포함)입니다.",
    highlights: ["14일 무료 체험", "캠페인 1건 월 29,700원", "상담·예약·계약 기록"],
    url: "https://www.dbtalk.biz",
    status: "live",
    statusLabel: "운영 중",
    featured: true,
    accent: "from-[#f97316] to-[#dc2626]",
  },
  {
    slug: "funding365",
    name: "지원금365",
    nameEn: "FUNDING365",
    monogram: "365",
    category: "finance",
    tagline: "회원가입 없이 찾는 지원금·지원사업 통합 검색",
    description:
      "지역·대상·분야로 지원금과 지원사업을 찾고, 마감 임박 공고와 공식 원문 링크를 한 화면에서 확인하는 서비스입니다. 현재 공개 준비 중입니다.",
    highlights: ["지역·대상·분야 검색", "마감 임박 공고", "공식 원문 링크"],
    url: "https://jiwon365.com",
    status: "preparing",
    statusLabel: "오픈 준비 중",
    hidden: true, // 노출 금지 — 다시 열 때 이 줄 삭제
    accent: "from-[#059669] to-[#0f766e]",
  },
  {
    slug: "winnertradingx",
    name: "위너 트레이딩 X",
    nameEn: "WINNER TRADING X",
    monogram: "WX",
    category: "finance",
    tagline: "페이퍼 트레이딩 · 리그",
    description:
      "실제 자금 없이 전략을 검증하는 페이퍼 트레이딩과 리그 기능으로 투자 습관을 훈련하는 트레이딩 서비스입니다.",
    highlights: ["페이퍼 트레이딩", "전략 검증 리그", "기록 기반 성과 확인"],
    url: "https://winnertradingx.com",
    status: "live",
    statusLabel: "운영 중",
    accent: "from-[#0f766e] to-[#15803d]",
  },
  {
    slug: "neostools",
    name: "네오스 툴즈",
    nameEn: "NEOS TOOLS",
    monogram: "NT",
    category: "utility",
    tagline: "무료 온라인 웹 도구 모음",
    description:
      "타이머·계산기·PDF·이미지·QR 코드부터 SEO·AEO·GEO 도구까지, 설치 없이 브라우저에서 바로 쓰는 무료 도구 모음입니다.",
    highlights: ["설치 없는 웹 도구", "SEO·AEO·GEO 도구 포함", "한국어·영어·일본어 지원"],
    url: "https://neostools.com",
    status: "live",
    statusLabel: "무료 공개",
    accent: "from-[#2563eb] to-[#0ea5e9]",
  },
  {
    slug: "fixworld",
    name: "픽스 월드",
    nameEn: "FIX WORLD",
    monogram: "FX",
    category: "utility",
    tagline: "프린터·스캐너 트러블슈팅 가이드",
    description:
      "프린터와 스캐너에서 자주 생기는 오류를 원인별로 정리한 문제 해결 가이드입니다.",
    highlights: ["오류 코드별 해결 가이드", "프린터·스캐너 점검 순서", "단계별 확인 방법"],
    url: "https://fixworld.app",
    status: "live",
    statusLabel: "운영 중",
    accent: "from-[#475569] to-[#0f172a]",
  },
  {
    slug: "indexworld",
    name: "인덱스 월드",
    nameEn: "INDEX WORLD",
    monogram: "IW",
    category: "finance",
    tagline: "한국 경제·통계 지표 탐색",
    description:
      "인구·부동산·경제·고용·물가 등 한국의 주요 지표를 출처와 함께 비교하는 데이터 탐색 서비스입니다.",
    highlights: ["12개 데이터 카테고리", "출처·비교·인용 구조", "지표 랭킹·비교"],
    url: "https://indexworld.app",
    status: "live",
    statusLabel: "운영 중",
    accent: "from-[#b45309] to-[#92400e]",
  },
  {
    slug: "kkotbaro",
    name: "꽃바로",
    nameEn: "KKOTBARO",
    monogram: "KB",
    category: "commerce",
    tagline: "꽃 주문·배달 플랫폼",
    description:
      "동네 꽃집과 고객을 연결하는 전국 꽃배달 플랫폼입니다. 현재 브랜드 미리보기 단계로 주문 기능은 준비 중입니다.",
    highlights: ["지역 꽃집 네트워크", "꽃 주문·배달", "브랜드 미리보기 공개"],
    url: "https://kkotbaro.tiny-rice-0de9.workers.dev",
    status: "preparing",
    statusLabel: "준비 중",
    hidden: true, // 노출 금지 — 다시 열 때 이 줄 삭제
    accent: "from-[#db2777] to-[#f43f5e]",
  },
] as const;

/** 스토어·홈·검색에 노출하는 상품. `hidden`은 빼고 내보낸다. */
export const marketplaceProducts: readonly MarketplaceProduct[] = allMarketplaceProducts.filter(
  (product) => !product.hidden,
);

export const featuredProducts = marketplaceProducts.filter((product) => product.featured);

export function isMarketplaceCategory(value: string | undefined): value is MarketplaceCategoryId {
  return marketplaceCategories.some((category) => category.id === value);
}

export function productsByCategory(category?: MarketplaceCategoryId) {
  if (!category) return marketplaceProducts;
  return marketplaceProducts.filter((product) => product.category === category);
}

export function productCountByCategory(category: MarketplaceCategoryId) {
  return marketplaceProducts.filter((product) => product.category === category).length;
}

export function findProduct(slug: string) {
  return marketplaceProducts.find((product) => product.slug === slug);
}
