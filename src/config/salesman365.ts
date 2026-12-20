/**
 * 온라인 세일즈맨 365 — 플래그십 세일즈 퍼널의 모든 문안·가격·목록.
 *
 * 원칙
 * - 문안은 이 파일 한 곳에 모은다. 30개 언어 일괄 번역(2026-12-14 이후) 때
 *   `ko` 옆에 언어 키를 붙일 수 있게 `Salesman365Copy` 형태로 감싸 둔다.
 * - 가격은 VAT 포함 금액 그대로 적는다(계산기·신청서·상담 안내가 같은 숫자를 쓴다).
 * - 라이브 사이트 목록은 실제로 HTTP 200이 확인된 주소만 넣는다(2026-12-10 확인).
 *   DREAMTRIA는 어떤 형태로도 넣지 않는다.
 */

export type Salesman365BuildPlan = {
  id: string;
  sites: number;
  label: string;
  priceKrw: number;
  perSiteKrw: number;
  note: string;
  badge?: string;
  highlight?: boolean;
};

export type Salesman365MonthlyPlan = {
  id: string;
  postsPerDay: number;
  postsPerMonth: number;
  label: string;
  /**
   * 내부 참고용 값. 공개 화면에는 절대 쓰지 않는다(2026-12-17 대표님 지시 — 앞단 가격 비노출).
   * 가격이 아직 정해지지 않은 구간(하루 20편)은 비워 둔다.
   */
  priceKrw?: number;
  note: string;
  highlight?: boolean;
};

export type Salesman365ShortsPlan = {
  id: string;
  clipsPerMonth: number;
  label: string;
  priceKrw: number;
  note: string;
};

/** 구축비 5단계 — 1회, VAT 포함. 개당 단가는 20개 풀패키지 기준 275,000원. */
export const salesman365BuildPlans: readonly Salesman365BuildPlan[] = [
  {
    id: "build-1",
    sites: 1,
    label: "1개 사이트",
    priceKrw: 550_000,
    perSiteKrw: 550_000,
    note: "처음 한 곳으로 검증",
  },
  {
    id: "build-3",
    sites: 3,
    label: "3개 사이트",
    priceKrw: 1_100_000,
    perSiteKrw: 366_667,
    note: "업종별로 나눠 운영",
    badge: "가장 많이 선택",
    highlight: true,
  },
  {
    id: "build-6",
    sites: 6,
    label: "6개 사이트",
    priceKrw: 2_200_000,
    perSiteKrw: 366_667,
    note: "지역·상품군 확장",
  },
  {
    id: "build-10",
    sites: 10,
    label: "10개 사이트",
    priceKrw: 3_300_000,
    perSiteKrw: 330_000,
    note: "검색 점유율 넓히기",
  },
  {
    id: "build-20",
    sites: 20,
    label: "20개 풀패키지",
    priceKrw: 5_500_000,
    perSiteKrw: 275_000,
    note: "20종 라인업 전체 · 검색 점유 최대",
    badge: "최대 구성",
  },
] as const;

/**
 * 하루 포스팅 수 5단계 — 2026-12-17 대표님 지시로 AUTOACTION(오토액션) 기준과 통일.
 *
 * 하루 1 → 3 → 5 → 10 → 20편(월 30 → 90 → 150 → 300 → 600편).
 * 신청서의 ‘하루 포스팅 수(오토액션 기준)’ 선택지가 이 목록을 그대로 쓴다.
 * 공개 화면에는 금액을 쓰지 않는다(상담에서 안내).
 */
export const salesman365BlogPlans: readonly Salesman365MonthlyPlan[] = [
  {
    id: "blog-30",
    postsPerDay: 1,
    postsPerMonth: 30,
    label: "하루 1편",
    priceKrw: 33_000,
    note: "월 30편 · 가장 가벼운 시작",
  },
  {
    id: "blog-90",
    postsPerDay: 3,
    postsPerMonth: 90,
    label: "하루 3편",
    priceKrw: 66_000,
    note: "월 90편 · 검색에 쌓이는 속도",
    highlight: true,
  },
  {
    id: "blog-150",
    postsPerDay: 5,
    postsPerMonth: 150,
    label: "하루 5편",
    priceKrw: 99_000,
    note: "월 150편 · 여러 업종 동시",
  },
  {
    id: "blog-300",
    postsPerDay: 10,
    postsPerMonth: 300,
    label: "하루 10편",
    priceKrw: 176_000,
    note: "월 300편 · 풀가동",
  },
  {
    id: "blog-600",
    postsPerDay: 20,
    postsPerMonth: 600,
    label: "하루 20편",
    note: "월 600편 · 최대",
  },
] as const;

/** 숏폼 패키지 — 선택 사항, 기본값은 '숏폼 없음(0원)'. */
export const salesman365ShortsPlans: readonly Salesman365ShortsPlan[] = [
  { id: "shorts-0", clipsPerMonth: 0, label: "숏폼 없음", priceKrw: 0, note: "블로그만 운영" },
  { id: "shorts-10", clipsPerMonth: 10, label: "월 10편", priceKrw: 33_000, note: "릴스·쇼츠·틱톡" },
  { id: "shorts-20", clipsPerMonth: 20, label: "월 20편", priceKrw: 66_000, note: "채널 2곳 동시" },
  { id: "shorts-30", clipsPerMonth: 30, label: "월 30편", priceKrw: 99_000, note: "매일 한 편" },
  { id: "shorts-60", clipsPerMonth: 60, label: "월 60편", priceKrw: 176_000, note: "하루 두 편" },
] as const;

export const salesman365Defaults = {
  buildId: "build-1",
  blogId: "blog-30",
  shortsId: "shorts-0",
} as const;

/**
 * 도메인 개월 차별 안전 성장 로드맵 — 2026-12-10 대표님 확정.
 *
 * 처음부터 신규 도메인에 하루 10편씩 올리면 검색엔진이 스팸으로 의심할 수 있다.
 * 1개월 차에 하루 1편으로 안전하게 정착시키고, 색인이 쌓이는 순서에 맞춰 올린다.
 * 금액·편수는 `salesman365BlogPlans`와 같은 계단(33,000 · 66,000 · 99,000 · 176,000원)이다.
 */
export type Salesman365GrowthStage = {
  id: string;
  /** 화면에 보이는 시기 표기 */
  month: string;
  postsPerDay: number;
  postsPerMonth: number;
  priceKrw: number;
  /** 이 구간에서 하는 일 */
  stage: string;
};

export const salesman365GrowthRoadmap: readonly Salesman365GrowthStage[] = [
  { id: "month-1", month: "1개월 차 권장", postsPerDay: 1, postsPerMonth: 30, priceKrw: 33_000, stage: "신규 도메인 안전 정착 구간" },
  { id: "month-2", month: "2개월 차 권장", postsPerDay: 3, postsPerMonth: 90, priceKrw: 66_000, stage: "검색 색인 확장 구간" },
  { id: "month-3", month: "3개월 차 권장", postsPerDay: 5, postsPerMonth: 150, priceKrw: 99_000, stage: "키워드 점유 가속 구간" },
  { id: "month-5", month: "5개월 차~ 권장", postsPerDay: 10, postsPerMonth: 300, priceKrw: 176_000, stage: "안정기 풀가동 구간" },
];

export const salesman365GrowthRoadmapNote =
  "처음부터 신규 도메인에 하루 10편씩 올리면 검색엔진이 스팸으로 의심할 수 있어, 1개월 차엔 하루 1편으로 안전하게 시작해 단계별로 증량하는 것을 권장합니다.";

/**
 * 도메인 1개당 서브도메인 상한 — 검색엔진 안전선.
 * 한 도메인에서 무분별하게 서브도메인을 늘리면 같은 사이트의 중복 문서로 보여
 * 전체가 불리해진다. 20개가 안전선 안의 최적 구성이고, 그 구성이 550만 원 풀패키지다.
 */
export const salesman365SubdomainLimit = {
  perDomain: 20,
  priceKrw: 5_500_000,
  note:
    "도메인 1개당 최대 20개 서브도메인이 검색엔진 안전선 안의 최적 구성입니다. 한 도메인에 수십·수백 개를 붙이면 검색엔진이 같은 사이트의 중복 문서로 보고 전체 노출을 떨어뜨릴 수 있어, 20개까지만 권장합니다. 20개 풀패키지(550만 원)가 그 구성입니다.",
} as const;

export function findSalesman365BuildPlan(id: string): Salesman365BuildPlan {
  return salesman365BuildPlans.find((plan) => plan.id === id) ?? salesman365BuildPlans[0];
}

export function findSalesman365BlogPlan(id: string): Salesman365MonthlyPlan {
  return salesman365BlogPlans.find((plan) => plan.id === id) ?? salesman365BlogPlans[0];
}

export function findSalesman365ShortsPlan(id: string): Salesman365ShortsPlan {
  return salesman365ShortsPlans.find((plan) => plan.id === id) ?? salesman365ShortsPlans[0];
}

export const salesman365Won = (value: number) => `${new Intl.NumberFormat("ko-KR").format(value)}원`;

/**
 * 무인 정보·도구형 플랫폼 20종 — 애드센스 최고 단가(CPC) TOP 주제로 구성.
 *
 * 2026-12-10 대표님 확정: 생활·취미 목록 대신 광고 단가가 높은 주제로 교체.
 *   보험 3 · 금융/세금 5 · 부동산/자동차 3 · B2B/AI/도구 6 · 법률/노무/자격증 3 = 20종
 * 이미 운영 중인 사이트(tax·invoice·neostools·fixworld·indexworld)는 실제 링크로 바로 연결한다.
 * DREAMTRIA는 어떤 형태로도 넣지 않는다.
 */
export type Salesman365Platform = {
  no: number;
  name: string;
  summary: string;
  /** 카테고리(광고 단가 묶음) */
  group: string;
  gradient: string;
  /** 이미 라이브인 도구 사이트 주소. 없으면 새로 구축하는 자리. */
  url?: string;
};

export type Salesman365PlatformGroup = {
  id: string;
  label: string;
  note: string;
  tone: string;
  count: number;
};

export const salesman365PlatformGroups: readonly Salesman365PlatformGroup[] = [
  { id: "insurance", label: "보험", note: "클릭당 단가 최상위", tone: "from-[#315dff] to-[#7a42e8]", count: 3 },
  { id: "finance", label: "금융·세금", note: "검색량·단가 모두 높음", tone: "from-[#0ea5e9] to-[#059669]", count: 5 },
  { id: "estate", label: "부동산·자동차", note: "거래 직전 검색", tone: "from-[#f97316] to-[#db2777]", count: 3 },
  { id: "b2b", label: "B2B·AI·도구", note: "사업자 검색", tone: "from-[#7a42e8] to-[#123a8c]", count: 6 },
  { id: "legal", label: "법률·노무·자격증", note: "전문 정보 단가", tone: "from-[#0f766e] to-[#065f46]", count: 3 },
] as const;

type PlatformSeed = {
  name: string;
  summary: string;
  group: string;
  url?: string;
  tone: string;
};

const platformSeeds: readonly PlatformSeed[] = [
  // 보험 3
  { name: "자동차·운전자 보험료 비교 계산기", summary: "보험료·할인·자기부담금 한 번에 비교", group: "보험", tone: "from-[#315dff] to-[#7a42e8]" },
  { name: "실손·건강·치아 보험 청구 가이드", summary: "청구 서류·절차·거절 사유 정리", group: "보험", tone: "from-[#3b82f6] to-[#6d28d9]" },
  { name: "해외여행·유학·펫보험 비교 백과", summary: "여행자·유학생·반려동물 보장 비교", group: "보험", tone: "from-[#6366f1] to-[#4c1d95]" },
  // 금융·세금 5
  { name: "연봉·3.3%·부가세 세금계산소", summary: "프리랜서·1인 사업자 세금 바로 계산", group: "금융·세금", tone: "from-[#0ea5e9] to-[#2563eb]", url: "https://tax.neostools.com" },
  { name: "주택담보·전세대출 이자·DSR 계산기", summary: "한도·이자·상환액 모의 계산", group: "금융·세금", tone: "from-[#0891b2] to-[#1d4ed8]" },
  { name: "퇴직연금 IRP·ISA·연금저축 절세 백과", summary: "세액공제·수령 조건 비교", group: "금융·세금", tone: "from-[#06b6d4] to-[#0284c7]" },
  { name: "법인설립·1인 창업자 세무·회계 가이드", summary: "설립 절차·신고 일정·비용", group: "금융·세금", tone: "from-[#0d9488] to-[#0369a1]" },
  { name: "정부지원금·정책자금 정보 백과", summary: "공고·자격·신청 절차 정리", group: "금융·세금", tone: "from-[#10b981] to-[#0891b2]" },
  // 부동산·자동차 3
  { name: "부동산 취득세·양도세·중개보수 계산기", summary: "거래 전 실제 비용 계산", group: "부동산·자동차", tone: "from-[#f97316] to-[#ea580c]" },
  { name: "청약 가점·특별공급·임대차 백과", summary: "가점·자격·계약 조건 확인", group: "부동산·자동차", tone: "from-[#f59e0b] to-[#c2410c]" },
  { name: "신차·전기차 보조금·장기렌트 비교", summary: "보조금·리스·유지비 총액", group: "부동산·자동차", tone: "from-[#ef4444] to-[#9a3412]" },
  // B2B·AI·도구 6
  { name: "인보이스·견적서·계약 문서 생성기", summary: "사업자용 청구서·계약서 무료 발행", group: "B2B·AI·도구", tone: "from-[#7a42e8] to-[#4c1d95]", url: "https://invoice.neostools.com" },
  { name: "무료 웹 유틸리티·개발 도구함", summary: "설치 없이 쓰는 업무 도구 모음", group: "B2B·AI·도구", tone: "from-[#8b5cf6] to-[#5b21b6]", url: "https://neostools.com" },
  { name: "IT·PC·네트워크 오류 해결", summary: "오류 코드별 해결 순서", group: "B2B·AI·도구", tone: "from-[#a855f7] to-[#6d28d9]", url: "https://fixworld.app" },
  { name: "글로벌 AI·SaaS·자동화 툴 비교", summary: "업무별 AI 도구 선택 가이드", group: "B2B·AI·도구", tone: "from-[#9333ea] to-[#4338ca]" },
  { name: "검색·SEO·디지털 트렌드", summary: "검색 흐름·지표 탐색", group: "B2B·AI·도구", tone: "from-[#6366f1] to-[#1e40af]", url: "https://indexworld.app" },
  { name: "브라우저 무료 PDF·문서 보안 도구", summary: "변환·압축·암호화를 브라우저에서", group: "B2B·AI·도구", tone: "from-[#4f46e5] to-[#312e81]" },
  // 법률·노무·자격증 3
  { name: "근로기준·연차·실업급여·산재 계산기", summary: "퇴직금·수당·급여 계산", group: "법률·노무·자격증", tone: "from-[#0f766e] to-[#065f46]" },
  { name: "표준 계약서·내용증명·임대차 서식", summary: "그대로 쓰는 법률 서식", group: "법률·노무·자격증", tone: "from-[#059669] to-[#064e3b]" },
  { name: "고소득 국가자격증·IT·회계 시험 백과", summary: "시험 일정·합격 전략", group: "법률·노무·자격증", tone: "from-[#14b8a6] to-[#115e59]" },
];

export const salesman365Platforms: readonly Salesman365Platform[] = platformSeeds.map(
  (seed, index) => ({
    no: index + 1,
    name: seed.name,
    summary: seed.summary,
    group: seed.group,
    gradient: seed.tone,
    url: seed.url,
  }),
);

/** 현재 라이브 운영 중인 사이트 16곳 + 각 블로그 샘플. (DREAMTRIA 제외) */
export type Salesman365LiveSite = {
  id: string;
  name: string;
  nameEn: string;
  url: string;
  blogUrl: string;
  blogLabel: string;
  summary: string;
  monogram: string;
  accent: string;
};

export const salesman365LiveSites: readonly Salesman365LiveSite[] = [
  {
    id: "prime-coding-lab",
    name: "프라임코딩랩",
    nameEn: "PRIME CODING LAB",
    url: "https://primecodinglab.com",
    blogUrl: "https://primecodinglab.com/blog",
    blogLabel: "블로그 보기",
    summary: "AI 바이브 코딩 교육과 웹·앱·랜딩 제작",
    monogram: "PC",
    accent: "from-[#0b1e3c] to-[#315dff]",
  },
  {
    id: "neos-tools",
    name: "네오스 툴즈",
    nameEn: "NEOS TOOLS",
    url: "https://neostools.com",
    blogUrl: "https://neostools.com/blog",
    blogLabel: "블로그 보기",
    summary: "설치 없이 쓰는 무료 온라인 도구 + 가이드 글",
    monogram: "NT",
    accent: "from-[#4f46e5] to-[#7a42e8]",
  },
  {
    id: "fix-world",
    name: "픽스 월드",
    nameEn: "FIX WORLD",
    url: "https://fixworld.app",
    blogUrl: "https://fixworld.app/blog",
    blogLabel: "블로그 보기",
    summary: "프린터·IT 기기부터 산업기계까지 오류 해결",
    monogram: "FX",
    accent: "from-[#ef6c00] to-[#f97316]",
  },
  {
    id: "index-world",
    name: "인덱스 월드",
    nameEn: "INDEX WORLD",
    url: "https://indexworld.app",
    blogUrl: "https://indexworld.app/blog",
    blogLabel: "블로그 보기",
    summary: "경제·통계 지표와 검색 트렌드 탐색",
    monogram: "IW",
    accent: "from-[#0891b2] to-[#0ea5e9]",
  },
  {
    id: "backlink-signal",
    name: "백링크 시그널",
    nameEn: "BACKLINK SIGNAL",
    url: "https://backlinksignal.com",
    blogUrl: "https://backlinksignal.com/blog",
    blogLabel: "블로그 보기",
    summary: "백링크 레이더 · SEO · AI 검색 인용 점검",
    monogram: "BS",
    accent: "from-[#0d9488] to-[#059669]",
  },
  {
    id: "dbtalk",
    name: "디비톡",
    nameEn: "DB TALK",
    url: "https://www.dbtalk.biz",
    blogUrl: "https://www.dbtalk.biz/blog",
    blogLabel: "블로그 보기",
    summary: "상품·상담·계약을 잇는 AI 모객 관리",
    monogram: "DB",
    accent: "from-[#7a42e8] to-[#9333ea]",
  },
  {
    id: "bizaito",
    name: "비자이토",
    nameEn: "BIZAITO",
    url: "https://www.bizaito.com",
    blogUrl: "https://www.bizaito.com/news",
    blogLabel: "매거진 보기",
    summary: "AI 전문 매거진 · 디지털 스토어 (지금 보시는 사이트)",
    monogram: "BI",
    accent: "from-[#315dff] to-[#123a8c]",
  },
  {
    id: "ohmyrental",
    name: "오마이렌탈",
    nameEn: "OH MY RENTAL",
    url: "https://rental.bizaito.com",
    blogUrl: "https://rental.bizaito.com/blog",
    blogLabel: "블로그 보기",
    summary: "가전 렌탈·장기렌트·인터넷 총액 비교",
    monogram: "OR",
    accent: "from-[#ff6f0f] to-[#f59e0b]",
  },
  {
    id: "challenzia",
    name: "비자이토 플레이",
    nameEn: "CHALLENZIA",
    url: "https://play.bizaito.com",
    blogUrl: "https://play.bizaito.com/blog",
    blogLabel: "블로그 보기",
    summary: "가입 없이 바로 하는 두뇌 게임 PWA",
    monogram: "PL",
    accent: "from-[#e0a100] to-[#f59e0b]",
  },
  {
    id: "funding365",
    name: "지원금365",
    nameEn: "FUNDING365",
    url: "https://fund.bizaito.com",
    blogUrl: "https://fund.bizaito.com/blog",
    blogLabel: "블로그 보기",
    summary: "회원가입 없이 찾는 지원금·지원사업",
    monogram: "365",
    accent: "from-[#16a34a] to-[#059669]",
  },
  {
    id: "shopping-bizaito",
    name: "쇼핑 비자이토",
    nameEn: "SHOPPING BIZAITO",
    url: "https://shopping.bizaito.com",
    blogUrl: "https://shopping.bizaito.com/coupang/",
    blogLabel: "글 보기",
    summary: "쿠팡·네이버·자사몰 3개 디렉터리",
    monogram: "SH",
    accent: "from-[#ef4444] to-[#db2777]",
  },
  {
    id: "sajumaster",
    name: "사주마스터",
    nameEn: "SAJU MASTER",
    url: "https://sajumaster.club",
    blogUrl: "https://sajumaster.club/blog",
    blogLabel: "블로그 보기",
    summary: "사주 리포트 PDF · 4주 마스터클럽",
    monogram: "SJ",
    accent: "from-[#6d28d9] to-[#7a42e8]",
  },
  {
    id: "travel",
    name: "여행 포털",
    nameEn: "TRAVEL PORTAL",
    url: "https://travel.bizaito.com",
    blogUrl: "https://travel.bizaito.com/blog",
    blogLabel: "블로그 보기",
    summary: "30개 국어 여행지·코스 정보",
    monogram: "TR",
    accent: "from-[#0ea5e9] to-[#0891b2]",
  },
  {
    id: "kkotbaro",
    name: "꽃바로",
    nameEn: "KKOTBARO",
    url: "https://flower.bizaito.com",
    blogUrl: "https://flower.bizaito.com/ko",
    blogLabel: "꽃 상품 보기",
    summary: "동네 꽃집과 고객을 잇는 꽃 주문·배달",
    monogram: "KB",
    accent: "from-[#e1266f] to-[#db2777]",
  },
  {
    id: "winner-trading-x",
    name: "위너 트레이딩 X",
    nameEn: "WINNER TRADING X",
    url: "https://winnertradingx.com",
    blogUrl: "https://winnertradingx.com/blog",
    blogLabel: "블로그 보기",
    summary: "페이퍼 트레이딩과 전략 검증 리그",
    monogram: "WX",
    accent: "from-[#c2870f] to-[#f59e0b]",
  },
  {
    id: "neora",
    name: "니오라 전용몰",
    nameEn: "NEORA",
    url: "https://neora.bizaito.com",
    blogUrl: "https://neora.bizaito.com/blog",
    blogLabel: "블로그 보기",
    summary: "본사 카탈로그와 30초 진단 퍼널을 내 이름으로",
    monogram: "NE",
    accent: "from-[#4c1d95] to-[#8b5cf6]",
  },
] as const;

/** 업종별 맞춤 전용몰 트랙. */
export type Salesman365Vertical = {
  id: string;
  name: string;
  summary: string;
  points: readonly string[];
  gradient: string;
};

export const salesman365Verticals: readonly Salesman365Vertical[] = [
  {
    id: "mwr",
    name: "MWR",
    summary: "네트워크 사업자를 위한 내 이름의 안내몰",
    points: ["제품 안내 1페이지", "가입·상담 DB 수집", "매일 블로그로 검색 유입"],
    gradient: "from-[#315dff] to-[#7a42e8]",
  },
  {
    id: "incruise",
    name: "인크루즈",
    summary: "여행·크루즈 상품을 상담으로 잇는 구조",
    points: ["상품별 랜딩", "출발일·인원 문의 폼", "후기 형식 블로그 자동 발행"],
    gradient: "from-[#0ea5e9] to-[#2563eb]",
  },
  {
    id: "neora-shop",
    name: "니오라",
    summary: "본사 카탈로그와 30초 진단 퍼널",
    points: ["공식 갤러리 그대로", "진단 결과 → 상담 연결", "관리비 알림까지"],
    gradient: "from-[#4c1d95] to-[#8b5cf6]",
  },
  {
    id: "livegood",
    name: "LiveGood",
    summary: "건강·생활 제품을 정보 콘텐츠로 파는 구조",
    points: ["성분·사용법 정보 글", "재구매 안내 동선", "전 세계 언어 확장"],
    gradient: "from-[#059669] to-[#0d9488]",
  },
  {
    id: "cleaning",
    name: "청소",
    summary: "지역명 검색에서 바로 전화·문자로",
    points: ["동네별 소개 페이지", "견적 계산기", "작업 사례 글 자동 발행"],
    gradient: "from-[#0891b2] to-[#0ea5e9]",
  },
  {
    id: "aircon",
    name: "에어컨",
    summary: "설치·청소·수리 시즌 수요를 미리 잡는 구조",
    points: ["시즌 키워드 글", "모델별 안내", "예약 폼·문자 안내"],
    gradient: "from-[#0284c7] to-[#38bdf8]",
  },
  {
    id: "education",
    name: "교육",
    summary: "학원·강사의 커리큘럼과 상담 DB",
    points: ["과정 소개·시간표", "무료 체험 신청", "합격·후기 콘텐츠"],
    gradient: "from-[#7c3aed] to-[#db2777]",
  },
  {
    id: "franchise",
    name: "프랜차이즈",
    summary: "본사와 지점을 한 구조로 묶는 그룹 전용몰",
    points: ["본사 공통 카탈로그", "지점별 주소·DB", "지점별 자동 블로그"],
    gradient: "from-[#b45309] to-[#f97316]",
  },
] as const;

/** 신청 폼의 관심 업종 선택지. */
export const salesman365Industries = [
  "네트워크·리셀러",
  "여행·크루즈",
  "뷰티·웰니스",
  "건강·생활용품",
  "청소·에어컨",
  "교육·강의",
  "프랜차이즈·지점",
  "부동산·렌탈",
  "쇼핑몰·자사몰",
  "기타",
] as const;

/** 진행 절차 4단계. */
export const salesman365Steps = [
  {
    no: "01",
    title: "1분 신청서 접수",
    body: "성명·연락처·이메일과 희망 모델만 남겨 주세요. 업종·규모에 맞춘 구성 초안과 준비물을 보내 드립니다.",
  },
  {
    no: "02",
    title: "Gmail 하나로 계정 세팅",
    body: "고객님 Gmail로 검색·통계·광고 계정을 만들고, 사이트는 고객님 소유로 등록합니다.",
  },
  {
    no: "03",
    title: "사이트·블로그 구축",
    body: "업종에 맞는 플랫폼을 만들고, 매일 올라갈 오리지널 글의 주제를 함께 정합니다.",
  },
  {
    no: "04",
    title: "매일 자동 발행 시작",
    body: "정해진 시간에 하루 1~20편이 자동으로 올라갑니다. 검색·AI 유입은 쌓이면 따라옵니다.",
  },
] as const;

export const salesman365DomainNote =
  "개인 도메인은 직접 사지 마시고 구축 신청 시 함께 의뢰하세요. .com 홈페이지 주소 구매·연결 대행은 연 30,000원(공통 정가)입니다. 구매·연결·인증서 세팅까지 한 번에 처리하고, 소유권은 고객님 이름으로 남깁니다.";

export const salesman365Faq = [
  {
    q: "정말 아무것도 안 해도 되나요?",
    a: "준비하실 것은 Gmail 하나입니다. 계정 세팅·사이트 구축·글 발행·검색 등록까지 진행하고, 매일 올라가는 글은 정해진 주제 안에서 자동으로 발행됩니다. 확인만 하시면 됩니다.",
  },
  {
    q: "전 세계 언어는 어떻게 되나요?",
    a: "같은 내용을 전 세계 언어로 자동 번역해 각 언어 주소로 보여 주는 구조입니다. 외국어 손님이 자기 언어로 검색했을 때 찾을 수 있게 만드는 것이 목적입니다.",
  },
  {
    q: "글은 진짜 매일 올라가나요?",
    a: "네. 선택하신 단계에 따라 하루 1편에서 20편까지 정해진 시간에 자동 발행됩니다. 같은 글을 복사하지 않고, 검색과 AI가 좋아하는 구조로 매번 새로 씁니다.",
  },
  {
    q: "검색에 언제 나오나요?",
    a: "새 사이트는 보통 색인까지 2~6주가 걸립니다. 그 뒤로도 노출과 순위는 경쟁과 콘텐츠 양에 따라 달라지며, 결과를 보장하지는 않습니다.",
  },
  {
    q: "카드로 바로 결제할 수 있나요?",
    a: "현재는 무통장 입금과 문자 안내로 진행합니다. 카드 결제는 결제대행사 심사가 끝난 뒤 열 예정이며, 신청서를 남겨 주시면 순서대로 안내드립니다.",
  },
  {
    q: "스스로 운영하다 그만두면 어떻게 되나요?",
    a: "사이트·도메인·계정은 고객님 이름으로 만들어 드립니다. 구독을 멈추면 자동 발행만 멈추고, 이미 쌓인 글과 사이트는 그대로 남습니다.",
  },
] as const;

/** 신청 완료 화면에서만 보여 주는 입금·연락 안내. */
export const salesman365Payment = {
  bank: "토스뱅크",
  accountNumber: "1002-2933-0860",
  accountHolder: "유광호(비자이토)",
  phone: "0507-0179-3889",
  emailKo: "support@bizaito.com",
  emailEn: "support@bizaito.com",
} as const;

export const salesman365Meta = {
  title: "온라인 세일즈맨 365",
  description:
    "아무것도 안 하셔도 됩니다. Gmail 하나만 준비하세요. 전 세계 언어 지원 엔진으로 전 세계에 사업을 홍보하는 자동 블로그·도구 시스템을 통째로 구축해 드립니다.",
  path: "/salesman365",
} as const;
