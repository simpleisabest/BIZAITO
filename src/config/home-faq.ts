/**
 * BIZAITO 홈 — 자주 묻는 질문 · 단계별 안내 · 한눈에 보는 안내 표 (2026-12-23).
 *  · 검색·AI(FAQPage · HowTo 구조화 데이터)와 홈 화면 질문-답 문단이 같은 내용을 쓴다.
 *  · 홈 화면의 실제 안내 문구 기준의 사실만 적는다.
 */

export const BIZAITO_FAQS: readonly { q: string; a: string }[] = [
  {
    q: "BIZAITO는 어떤 곳인가요?",
    a: "전 세계 AI 뉴스와 좋은 SaaS를 소개·비교하는 AI 전문 채널입니다. 전문가는 SaaS와 콘텐츠를 등록하고, 회원은 가입 후 구매와 의뢰로 이어갑니다.",
  },
  {
    q: "회원가입은 어떻게 하나요?",
    a: "Google 또는 이메일로 무료 회원가입을 하실 수 있습니다. 가입 후 스토어에서 상품을 사고, 판매자로 입점하거나 전문가에게 의뢰를 맡길 수 있습니다.",
  },
  {
    q: "판매자로 입점하려면 어떻게 하나요?",
    a: "100% 셀프 입점으로 내 상품을 직접 등록합니다. 대행 없이 판매자 화면에서 상품 정보와 가격, 안내 문구를 직접 세팅할 수 있습니다.",
  },
  {
    q: "온라인 세일즈맨 365는 무엇인가요?",
    a: "Gmail 하나만 준비하면 아무것도 안 하셔도 자동으로 영업 구조가 세팅되는 비자이토의 주력 서비스입니다. 홈 첫 화면 아래에서 자세히 확인하실 수 있습니다.",
  },
];

export const BIZAITO_HOWTO = {
  name: "BIZAITO 시작하는 방법",
  description: "무료 회원가입부터 스토어 둘러보기, 판매자 입점, 자동화 시작까지 네 단계입니다.",
  steps: [
    { name: "무료 회원가입", text: "Google 또는 이메일로 무료 회원가입을 합니다." },
    { name: "스토어 둘러보기", text: "AI 뉴스·SaaS·전자책·강의를 스토어에서 확인합니다." },
    { name: "판매자 입점 또는 의뢰", text: "100% 셀프 입점으로 상품을 등록하거나 전문가에게 의뢰합니다." },
    { name: "자동화 시작", text: "온라인 세일즈맨 365로 영업 자동화 구조를 세팅합니다." },
  ],
} as const;

export const BIZAITO_PLATFORM_TABLE: readonly { area: string; what: string; href: string }[] = [
  { area: "스토어", what: "AI 뉴스·SaaS·전자책·강의를 사고팝니다", href: "/store" },
  { area: "판매자 입점", what: "100% 셀프 입점으로 내 상품을 등록합니다", href: "/seller" },
  { area: "온라인 세일즈맨 365", what: "Gmail 하나로 자동 영업 구조를 세팅합니다", href: "/salesman365" },
  { area: "아카데미", what: "AI 활용 교육과 강의를 확인합니다", href: "/academy" },
];
