/**
 * B2B AI 영업 풀패키지 — `/enterprise` 퍼널의 모든 문안·가격·근거.
 *
 * 2026-12-11 대표님 지시(고객단가 3대 트랙)로 신설.
 *
 * 원칙
 * - 화면 문안은 이 파일 한 곳에 둔다(30개 언어 확장 때 `ko` 옆에 언어 키를 붙인다).
 * - 금액은 VAT 포함 금액으로 적고, 계산기·신청서·상담 안내가 같은 숫자를 쓴다.
 * - 근거 없는 실적·수익 보장 문구는 쓰지 않는다.
 *   34개 = 독립 도메인 18곳 + 서브도메인 16곳(2026-12-11 실측).
 *   노출 제외 대상 사이트는 어떤 형태로도 넣지 않는다.
 */

export type EnterprisePlan = {
  id: string;
  name: string;
  for: string;
  buildKrw: number;
  monthlyKrw: number;
  /** 이 플랜에 들어가는 지점·사이트 수 */
  branches: string;
  points: readonly string[];
  badge?: string;
  highlight?: boolean;
};

export type NeighborhoodPlan = {
  id: string;
  name: string;
  monthlyKrw: number;
  sites: string;
  posts: string;
  points: readonly string[];
  badge?: string;
  highlight?: boolean;
};

/** 기업·프랜차이즈 본사 대상 — 구축 500만~1,500만 원 + 월 관리 50만~100만 원(VAT 포함). */
export const enterprisePlans: readonly EnterprisePlan[] = [
  {
    id: "corp-start",
    name: "본사·지점 스타터",
    for: "지점 10곳 이하 · 첫 온라인 영업망",
    buildKrw: 5_000_000,
    monthlyKrw: 500_000,
    branches: "본사 1 + 지점 10",
    points: [
      "본사 대표 사이트 1곳 · 지점 전용 페이지 10곳",
      "지점마다 다른 주소·지도·상담 폼",
      "자동 블로그 하루 3편(본사·지점 합산)",
      "상담 DB 한 곳에 모아 본사에서 확인",
      "월 1회 유입·상담 리포트",
    ],
  },
  {
    id: "corp-growth",
    name: "프랜차이즈 성장",
    for: "지점 30곳 안팎 · 검색 점유 확대",
    buildKrw: 9_000_000,
    monthlyKrw: 700_000,
    branches: "본사 1 + 지점 30",
    points: [
      "스타터 전체 + 지점 30곳",
      "전 세계 언어 자동 번역(외국인 고객·유학·여행 수요)",
      "숏폼 영상 월 20편(릴스·쇼츠·틱톡)",
      "지점별 자동 블로그 · 지점별 상담 배분",
      "본사 대시보드에서 지점 순위·문의 비교",
    ],
    badge: "가장 많이 선택",
    highlight: true,
  },
  {
    id: "corp-group",
    name: "그룹 엔터프라이즈",
    for: "지점 100곳 이상 · 여러 브랜드",
    buildKrw: 15_000_000,
    monthlyKrw: 1_000_000,
    branches: "지점 100+ · 멀티 브랜드",
    points: [
      "성장 플랜 전체 + 지점 100곳 이상",
      "브랜드가 여러 개여도 본사에서 한 번에 관리",
      "병원·학원·세무·인테리어 등 업종별 화면 세팅",
      "전담 매니저 · 월 1회 화상 보고",
      "기존 상담 시스템·CRM 연동 협의",
    ],
  },
] as const;

/**
 * 동네 사장님 365 자동 홍보 사이트 — 월 구독.
 * 병원·학원·세무사·부동산·인테리어처럼 '동네에서 검색되는 것'이 매출인 업종.
 * 별도 구축비 없이 월 구독에 사이트 제작·자동 발행·유지보수를 포함한다(범위는 상담에서 확정).
 */
export const neighborhoodPlans: readonly NeighborhoodPlan[] = [
  {
    id: "town-lite",
    name: "가볍게 시작",
    monthlyKrw: 330_000,
    sites: "전용 사이트 1곳",
    posts: "하루 1편 · 월 30편",
    points: [
      "사장님 이름·상호로 된 전용 주소",
      "진료·과목·시술·매물 소개를 글로 정리",
      "네이버·구글 검색과 지도 등록 세팅",
      "문의 폼 → 문자·메일 알림",
      "월 1회 발행 리포트",
    ],
  },
  {
    id: "town-standard",
    name: "동네 1등 표준",
    monthlyKrw: 440_000,
    sites: "전용 사이트 1곳",
    posts: "하루 3편 · 월 90편",
    points: [
      "가볍게 시작 전체",
      "숏폼 영상 월 10편(릴스·쇼츠)",
      "지역명 + 업종 키워드로 글 주제 설계",
      "상담 DB를 문자로 바로 알림",
      "경쟁 병원·학원·부동산 글과 비교한 월간 점검",
    ],
    badge: "가장 많이 선택",
    highlight: true,
  },
  {
    id: "town-pro",
    name: "본원·지점형",
    monthlyKrw: 550_000,
    sites: "사이트 2곳(본원 + 지점)",
    posts: "하루 5편 · 월 150편",
    points: [
      "표준 전체",
      "본원·지점 페이지를 따로 운영",
      "숏폼 영상 월 20편",
      "지점별 문의를 각 지점으로 배분",
      "전 세계 언어 확장 준비(외국인 환자·학부모)",
    ],
  },
] as const;

/** 지금 서버에서 돌아가는 사이트 — 실제 주소만. */
export type EnterpriseProofSite = {
  name: string;
  url: string;
  note: string;
};

export const enterpriseProofSites: readonly EnterpriseProofSite[] = [
  { name: "비자이토", url: "https://www.bizaito.com", note: "AI 매거진 · 스토어" },
  { name: "SEO 진단", url: "https://seo.bizaito.com", note: "무료 홈페이지 진단" },
  { name: "오토액션", url: "https://autoaction.site", note: "자동 블로그 · 무인 영업" },
  { name: "챌린지아", url: "https://challenzia.com", note: "두뇌 게임" },
  { name: "챌린지아 태블릿", url: "https://tablet.challenzia.com", note: "기관용 키오스크" },
  { name: "지원금365", url: "https://fund.bizaito.com", note: "지원금 찾기" },
  { name: "비자이토 스테이", url: "https://stay.bizaito.com", note: "숙박 분양몰" },
  { name: "비자이토 인테리어", url: "https://interior.bizaito.com", note: "인테리어 분양몰" },
  { name: "택스프로", url: "https://taxpro.bizaito.com", note: "세무·노무 상담" },
  { name: "디비톡 오토", url: "https://auto.dbtalk.biz", note: "자동차 시공 분양몰" },
  { name: "디비톡 클리닉", url: "https://clinic.dbtalk.biz", note: "병원·치과 분양몰" },
  { name: "디비톡 스튜디오", url: "https://studio.dbtalk.biz", note: "스튜디오 분양몰" },
  { name: "베스트픽저널", url: "https://bestpickjournal.com", note: "생활 정보 매거진" },
  { name: "사주마스터", url: "https://sajumaster.club", note: "사주 리포트" },
  { name: "스냅큐", url: "https://snapq.net", note: "퀴즈 퍼널" },
  { name: "쇼핑 비자이토", url: "https://shopping.bizaito.com", note: "쇼핑 큐레이션" },
  { name: "오마이렌탈", url: "https://rental.bizaito.com", note: "렌탈 비교" },
  { name: "네오스 툴즈", url: "https://neostools.com", note: "무료 온라인 도구" },
  { name: "인보이스", url: "https://invoice.neostools.com", note: "견적·청구서" },
  { name: "픽스 월드", url: "https://fixworld.app", note: "오류 해결 가이드" },
  { name: "인덱스 월드", url: "https://indexworld.app", note: "지표·트렌드" },
  { name: "백링크 시그널", url: "https://backlinksignal.com", note: "SEO·백링크" },
  { name: "위너 트레이딩 X", url: "https://winnertradingx.com", note: "전략 검증 리그" },
  { name: "프라임코딩랩", url: "https://primecodinglab.com", note: "AI 코딩 교육" },
  { name: "꽃바로", url: "https://flower.bizaito.com", note: "꽃 주문·배달" },
] as const;

/** 34개 근거 — 독립 도메인 18 + 서브도메인 16 (2026-12-11 실측). */
export const enterprisePortfolioFacts = [
  { value: "34", unit: "곳", label: "지금 서버에서 돌아가는 사이트", note: "독립 도메인 18 + 서브도메인 16" },
  { value: "25", unit: "곳", label: "무료 진단 100점 사이트", note: "2026-12-11 직접 측정" },
  { value: "전 세계", unit: "언어", label: "자동 번역 지원", note: "같은 내용을 각 나라 말로" },
  { value: "365", unit: "일", label: "매일 새 글 발행", note: "사람이 쓰지 않아도" },
] as const;

export const enterprisePainPoints = [
  {
    title: "본사 홈페이지는 있는데, 지점은 검색에 없습니다",
    body: "고객은 브랜드가 아니라 ‘동네 + 업종’으로 검색합니다. 지점마다 자기 주소와 페이지가 없으면 그 검색에서 사라집니다.",
  },
  {
    title: "지점마다 블로그를 시키면 사흘 만에 멈춥니다",
    body: "현장 직원에게 글을 쓰라고 하면 오래 못 갑니다. 정해진 시간에 자동으로 올라가는 구조가 필요합니다.",
  },
  {
    title: "문의가 지점·본사·개인 폰으로 흩어집니다",
    body: "어디서 온 문의인지, 어느 지점이 응대했는지 남지 않으면 광고비를 써도 개선할 수가 없습니다.",
  },
  {
    title: "외국인 고객이 와도 읽지 못합니다",
    body: "전 세계 언어로 같은 내용을 보여 주면 그 나라 말로 검색한 고객이 우리 지점을 찾습니다.",
  },
] as const;

export const enterpriseStack = [
  { title: "본사 대표 사이트", body: "브랜드·연혁·가맹 안내를 한 곳에. 검색과 AI가 읽기 좋은 구조로 만듭니다." },
  { title: "지점 전용 페이지", body: "지점마다 주소·지도·진료·시술·매물·상담 폼. 지점명으로 검색해도 나옵니다." },
  { title: "자동 블로그", body: "하루 1~10편, 정해진 시간에 새 글이 올라갑니다. 복사 글이 아니라 매번 새로 씁니다." },
  { title: "전 세계 언어", body: "같은 내용을 각 나라 말과 주소로. 외국인 고객·유학·의료관광 수요를 받습니다." },
  { title: "숏폼 영상", body: "릴스·쇼츠·틱톡에 올릴 짧은 영상을 월 단위로 만들어 드립니다." },
  { title: "상담 DB", body: "이름·연락처·문의 내용이 한 곳에 쌓이고, 지점별로 배분합니다." },
  { title: "월간 리포트", body: "지점별 노출·문의·발행 편수를 표로 정리해 본사 보고에 그대로 씁니다." },
  { title: "계정 소유권", body: "사이트·도메인·검색 계정은 회사 이름으로 만듭니다. 업체를 바꿔도 남습니다." },
] as const;

export const enterpriseProcess = [
  { no: "01", title: "30분 상담", body: "업종·지점 수·지금 쓰는 홈페이지·문의 경로를 확인합니다." },
  { no: "02", title: "맞춤 설계·견적", body: "본사·지점 구조와 발행량을 정하고 1영업일 안에 견적서를 보냅니다." },
  { no: "03", title: "구축", body: "본사 사이트와 지점 페이지를 만들고, 지점 정보를 한 번에 채웁니다." },
  { no: "04", title: "자동 운영", body: "매일 발행이 시작되고, 매달 지점별 리포트를 보냅니다." },
] as const;

/** 동네 사장님 업종 예시 — 업종별 첫 화면·신청서를 다르게 세팅한다. */
export const enterpriseIndustries = [
  "프랜차이즈·가맹 본사",
  "병원·의원·치과·한의원",
  "학원·교습소·교육",
  "세무·회계·법무 사무소",
  "부동산·분양·임대",
  "인테리어·리모델링",
  "뷰티·미용·피부",
  "요식·카페·프랜차이즈 매장",
  "기타",
] as const;

export const enterpriseScaleOptions = [
  "1곳(단일 매장)",
  "2~5곳",
  "6~10곳",
  "11~30곳",
  "31~100곳",
  "100곳 이상",
] as const;

export const enterpriseTrackOptions = [
  "기업·프랜차이즈 풀패키지",
  "동네 사장님 365 월 구독",
  "둘 다 / 아직 미정",
] as const;

export const enterpriseFaq = [
  {
    q: "지금 쓰는 홈페이지가 있는데 바꿔야 하나요?",
    a: "아닙니다. 기존 사이트는 그대로 두고, 지점 페이지와 자동 블로그를 따로 붙이는 방법부터 상담합니다. 새로 만드는 편이 나은 경우에만 교체를 권합니다.",
  },
  {
    q: "지점 정보는 누가 넣나요?",
    a: "지점 주소·전화·진료시간·사진을 한 번만 주시면 본사에서 일괄로 넣습니다. 지점이 늘면 같은 양식으로 추가하고, 지점 담당자가 직접 고칠 수 있는 화면도 열어 드립니다.",
  },
  {
    q: "정말 매일 글이 올라가나요?",
    a: "선택한 단계에 따라 하루 1편에서 10편까지 정해진 시간에 자동 발행됩니다. 같은 글을 복사하지 않고, 검색과 AI가 좋아하는 구조로 매번 새로 씁니다.",
  },
  {
    q: "검색 1위를 보장하나요?",
    a: "보장하지 않습니다. 검색 순위와 상담 건수는 경쟁·지역·콘텐츠 양에 따라 달라집니다. 대신 지점별로 몇 편이 올라갔고 어떤 검색어로 들어왔는지는 매달 숫자로 보여 드립니다.",
  },
  {
    q: "계약 기간과 해지는 어떻게 되나요?",
    a: "구축은 1회, 운영은 월 단위입니다. 그만두시면 자동 발행만 멈추고, 그때까지 쌓인 글·사이트·도메인·검색 계정은 회사 이름으로 그대로 남습니다.",
  },
  {
    q: "결제는 어떻게 하나요?",
    a: "상담과 범위 확정 뒤 세금계산서와 함께 안내합니다. 카드 결제는 결제대행사 심사가 끝난 뒤 열 예정이며, 그전까지는 계좌 입금으로 진행합니다.",
  },
] as const;

export const enterpriseMeta = {
  title: "기업·프랜차이즈 AI 영업 풀패키지",
  description:
    "본사 1곳과 지점 100곳을 한 번에 검색에 세웁니다. 지점 전용 페이지·자동 블로그·전 세계 언어·숏폼·상담 DB까지. 지금 서버에서 돌아가는 34곳을 직접 만든 구조 그대로, 지점 1곳 3개월 무료 시범으로 먼저 확인하세요.",
  path: "/enterprise",
} as const;

export const enterpriseWon = (value: number) => `${new Intl.NumberFormat("ko-KR").format(value)}원`;

export const enterpriseContact = {
  phone: "010-8040-7997",
  emailKo: "support@bizaito.com",
  emailEn: "support@bizaito.com",
  kakao: "https://pf.kakao.com/_TxhpeX",
  kakaoLabel: "카카오톡 채널 ‘비자이토’",
} as const;
