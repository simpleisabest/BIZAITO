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
  priceKrw: number;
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
    note: "개당 275,000원 · 20종 라인업 전체",
    badge: "개당 최저가",
  },
] as const;

/** 월 자동 블로그 발행 4단계 — 월 구독, VAT 포함. */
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

/** 무인 정보성·도구형 플랫폼 20종 라인업. */
export type Salesman365Platform = {
  no: number;
  name: string;
  summary: string;
  gradient: string;
};

const platformTones = [
  "from-[#315dff] to-[#7a42e8]",
  "from-[#0ea5e9] to-[#2563eb]",
  "from-[#f97316] to-[#ef4444]",
  "from-[#059669] to-[#0d9488]",
  "from-[#db2777] to-[#9333ea]",
  "from-[#f59e0b] to-[#f97316]",
] as const;

const platformSeeds = [
  ["픽스월드", "IT·PC·모바일 오류 해결"],
  ["인덱스월드", "검색·디지털 트렌드"],
  ["네오스툴", "무료 웹 유틸리티 도구"],
  ["인보이스툴", "무료 인보이스·견적서 + 비즈니스 가이드"],
  ["여행 포털", "30개 국어 여행·코스 정보"],
  ["세금·연봉 계산기", "절세 백과"],
  ["부동산·청약·대출", "계산기 모음"],
  ["자동차·유지비", "보험 가이드"],
  ["AI·생산성 매거진", "툴 리뷰와 활용법"],
  ["복지·지원금 백과", "신청 조건과 절차"],
  ["웰니스·수면", "스트레칭 노트"],
  ["반려동물 케어", "증상·관리 백과"],
  ["살림·절약", "가전 관리 노하우"],
  ["하루 한 문장 외국어", "매일 쓰는 표현 노트"],
  ["자격증·취업·면접", "준비 가이드"],
  ["캠핑·둘레길", "주말 나들이 백과"],
  ["10분 자취·제철 레시피", "바쁜 날 한 그릇"],
  ["PDF·이미지 도구", "무료 브라우저 도구"],
  ["오늘의 운세·MBTI", "심리 테스트"],
  ["환율·시차·단위", "글로벌 계산기"],
] as const;

export const salesman365Platforms: readonly Salesman365Platform[] = platformSeeds.map(
  ([name, summary], index) => ({
    no: index + 1,
    name,
    summary,
    gradient: platformTones[index % platformTones.length],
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
    points: ["성분·사용법 정보 글", "재구매 안내 동선", "30개 언어 확장"],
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
    title: "무료 상담·가이드 신청",
    body: "아래 신청서에 이름과 이메일만 남겨 주세요. 견적과 준비물을 메일로 보내 드립니다.",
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
    body: "정해진 시간에 하루 1~10편이 자동으로 올라갑니다. 검색·AI 유입은 쌓이면 따라옵니다.",
  },
] as const;

export const salesman365DomainNote =
  "개인 도메인은 직접 사지 마시고 구축 신청 시 함께 의뢰하세요. 도메인 구매·연결·인증서 세팅까지 한 번에 처리하고, 소유권은 고객님 이름으로 남깁니다.";

export const salesman365Faq = [
  {
    q: "정말 아무것도 안 해도 되나요?",
    a: "준비하실 것은 Gmail 하나입니다. 계정 세팅·사이트 구축·글 발행·검색 등록까지 진행하고, 매일 올라가는 글은 정해진 주제 안에서 자동으로 발행됩니다. 확인만 하시면 됩니다.",
  },
  {
    q: "30개 언어는 어떻게 되나요?",
    a: "같은 내용을 30개 언어로 자동 번역해 각 언어 주소로 보여 주는 구조입니다. 외국어 손님이 자기 언어로 검색했을 때 찾을 수 있게 만드는 것이 목적입니다.",
  },
  {
    q: "글은 진짜 매일 올라가나요?",
    a: "네. 선택하신 단계에 따라 하루 1편에서 10편까지 정해진 시간에 자동 발행됩니다. 같은 글을 복사하지 않고, 검색과 AI가 좋아하는 구조로 매번 새로 씁니다.",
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
  phone: "010-8040-7997",
  emailKo: "asizio@naver.com",
  emailEn: "simpleisabest@gmail.com",
} as const;

export const salesman365Meta = {
  title: "온라인 세일즈맨 365",
  description:
    "아무것도 안 하셔도 됩니다. Gmail 하나만 준비하세요. 30개 언어로 전 세계에 사업을 홍보하는 자동 블로그·도구 시스템을 통째로 구축해 드립니다.",
  path: "/salesman365",
} as const;
