/**
 * 「최고예요 총무님」(bizaito.com/chongmunim/) 글 내용 정본.
 *
 * 화면(컴포넌트)과 구조화 데이터(JSON-LD)가 같은 문장을 쓰도록 한 곳에 모은다.
 *  · 질문형 제목 + 40자 이상 직답(공백 제외) → AEO 기준.
 *  · 대외 문구에 경쟁사 실명은 0건. 비교는 `A사 · B사 · C사`로만 적는다.
 *  · 앞단(홈·5종 비교)에는 가격·요금 숫자를 적지 않는다. 가격은 /chongmunim/pricing/ 한 곳에서만.
 */

export const CM_HOME_PATH = "/chongmunim";
export const CM_SERIES_PATH = "/chongmunim/series";
export const CM_PRICING_PATH = "/chongmunim/pricing";
export const CM_SITE_URL = "https://www.bizaito.com";
export const CM_GROUPROOM_URL = "https://dolpini.com/grouproom/";

/** 법적 면책 고지 1줄 — 홈·비교·가격·푸터에 그대로 쓴다. */
export const CM_DISCLAIMER =
  "본 서비스는 장부·증빙 정리 및 정산 관리 도구이며, 세무 신고 대행·법률 자문을 제공하지 않습니다.";

/** 보안 약속 1줄 — 운영진이 장부·영수증 내용을 들여다보지 않는다. */
export const CM_PRIVACY_PROMISE =
  "장부와 영수증은 본인과 허용된 모임원만 볼 수 있으며, 운영진은 장부·영수증 내용을 열람하지 않습니다.";

export const CM_TAGLINE = "영수증 찍기만 하면 장부·정산이 끝납니다";

/* ───────────────────────── 최고예요 시리즈 5종 ───────────────────────── */

export type SeriesItem = {
  readonly id: string;
  readonly no: string;
  readonly name: string;
  readonly line: string;
  readonly detail: string;
};

export const SERIES_ITEMS: readonly SeriesItem[] = [
  {
    id: "autoaction",
    no: "01",
    name: "오토액션",
    line: "반응형 홈페이지·모바일 명함",
    detail: "휴대폰에서도 깨지지 않는 반응형 홈페이지와 모바일 명함을 한 번에 만들어 검색과 소개에 바로 씁니다.",
  },
  {
    id: "dolpini",
    no: "02",
    name: "돌피니",
    line: "24시간 언제나 함께하는 안내봇 + 메신저",
    detail: "문의 응대와 공지, 단체방 대화까지 24시간 언제나 함께하는 안내봇과 메신저입니다.",
  },
  {
    id: "momoseesign",
    no: "03",
    name: "모모씨싸인",
    line: "간편 전자계약·증거 자동 보관",
    detail: "서명 한 번으로 전자계약을 끝내고, 계약 내용과 서명 증거를 자동으로 보관합니다.",
  },
  {
    id: "chongmunim",
    no: "04",
    name: "최고예요 총무님",
    line: "영수증 촬영 자동 정산 + 본사/지회 장부·ERP",
    detail: "영수증을 찍으면 사용처·금액·날짜를 자동으로 읽어 정산하고, 본사와 지회 장부를 한곳에서 관리합니다.",
  },
  {
    id: "blog",
    no: "05",
    name: "블로그 자동 발행",
    line: "하루 3편씩 매일 자동 포스팅!",
    detail: "검색에서 고객을 만나는 글을 하루 3편씩 매일 자동으로 포스팅합니다.",
  },
] as const;

/* ───────────────────────── A사·B사·C사 비교표 ───────────────────────── */

export type CompareColumn = {
  readonly key: "a" | "b" | "c" | "us";
  readonly label: string;
  readonly note: string;
};

export const COMPARE_COLUMNS: readonly CompareColumn[] = [
  { key: "a", label: "A사", note: "동호회 회비 앱" },
  { key: "b", label: "B사", note: "소기업 경리·ERP" },
  { key: "c", label: "C사", note: "영수증 정산 앱" },
  { key: "us", label: "최고예요 시리즈", note: "BIZAITO · 5가지를 한 번에" },
] as const;

export type CompareRow = {
  readonly label: string;
  readonly a: string;
  readonly b: string;
  readonly c: string;
  readonly us: string;
};

/** 5종 비교 페이지의 넓은 비교표 — 5가지 세트 전체를 한 줄씩 본다. */
export const COMPARE_ROWS: readonly CompareRow[] = [
  {
    label: "영수증 사진 자동 정리",
    a: "일부",
    b: "일부",
    c: "포함",
    us: "포함",
  },
  {
    label: "회원·고객 관리 (CRM)",
    a: "회원 명단 수준",
    b: "일부",
    c: "없음",
    us: "포함",
  },
  {
    label: "다중 지회·지사 통합",
    a: "없음",
    b: "일부",
    c: "없음",
    us: "포함",
  },
  {
    label: "전자계약서·단체방·자동 블로그 3편",
    a: "없음",
    b: "없음",
    c: "없음",
    us: "한 번에 포함",
  },
  {
    label: "반응형 홈페이지·모바일 명함 (오토액션)",
    a: "없음",
    b: "없음",
    c: "없음",
    us: "포함",
  },
  {
    label: "24시간 언제나 함께하는 안내봇 + 메신저 (돌피니)",
    a: "없음",
    b: "없음",
    c: "없음",
    us: "포함",
  },
  {
    label: "영수증 촬영 자동 정산 + 본사/지회 장부·ERP (최고예요 총무님)",
    a: "없음",
    b: "일부",
    c: "일부",
    us: "포함",
  },
  {
    label: "블로그 자동 발행 (하루 3편씩 매일)",
    a: "없음",
    b: "없음",
    c: "없음",
    us: "포함",
  },
  {
    label: "모임·동호회 무료 출발",
    a: "일부 무료",
    b: "없음",
    c: "일부",
    us: "포함",
  },
  {
    label: "가입·결제 창구",
    a: "각각 따로",
    b: "각각 따로",
    c: "각각 따로",
    us: "한 계정·한 화면",
  },
] as const;

/** 첫 화면(소개 페이지)의 정직 비교표 — 대표님 #269175 지시 4줄. */
export const HONEST_COMPARE_ROWS: readonly CompareRow[] = [
  {
    label: "영수증 사진 자동 정리",
    a: "일부",
    b: "일부",
    c: "포함",
    us: "포함",
  },
  {
    label: "회원·고객 관리 (CRM)",
    a: "회원 명단 수준",
    b: "일부",
    c: "없음",
    us: "포함",
  },
  {
    label: "다중 지회·지사 통합",
    a: "없음",
    b: "일부",
    c: "없음",
    us: "포함",
  },
  {
    label: "전자계약서·단체방·자동 블로그 3편",
    a: "없음",
    b: "없음",
    c: "없음",
    us: "한 번에 포함",
  },
] as const;

/* ───────────────────────── 단계별 사용 방법 (AEO HowTo) ───────────────────────── */

export type CmHowTo = {
  readonly name: string;
  readonly description: string;
  readonly steps: readonly { readonly name: string; readonly text: string }[];
};

export const HOME_HOWTO: CmHowTo = {
  name: "최고예요 총무님 사용 방법",
  description:
    "영수증 촬영부터 회비 납부 확인, 세무사님께 CSV 전달까지 네 단계면 모임 장부와 정산이 끝납니다.",
  steps: [
    {
      name: "영수증을 찍습니다",
      text: "휴대폰 카메라로 영수증을 찍거나 사진·PDF 파일을 고릅니다. 사용처·날짜·금액을 자동으로 읽어 장부 초안을 만듭니다.",
    },
    {
      name: "‘누구와·왜’를 한 줄 적습니다",
      text: "장부 초안에 누구와 왜 썼는지 한 줄만 남기고 ‘장부에 추가’를 누르면 지출로 확정됩니다.",
    },
    {
      name: "회비 납부를 1탭으로 확인합니다",
      text: "회원 이름 옆 버튼을 한 번 누르면 납부·미납이 바뀌고 수입·지출·잔액·미납이 곧바로 다시 계산됩니다.",
    },
    {
      name: "세무사님께 CSV로 보냅니다",
      text: "엑셀에서 바로 열리는 CSV를 내려받고, 세무사님 이메일을 한 번 저장해 두면 다음 달부터 버튼 한 번으로 전달 준비가 끝납니다.",
    },
  ],
} as const;

export const SERIES_HOWTO: CmHowTo = {
  name: "최고예요 시리즈 5종 사용 방법",
  description:
    "체험 대시보드에서 먼저 써 보고, 홈페이지·단체방·전자계약·장부·자동 블로그를 한 계정에서 차례로 연결합니다.",
  steps: [
    {
      name: "체험 대시보드에서 먼저 써 봅니다",
      text: "가입 없이 영수증 촬영·회비 납부·CSV 내보내기를 직접 눌러 보며 감각을 익힙니다.",
    },
    {
      name: "홈페이지와 단체방을 엽니다",
      text: "오토액션으로 반응형 홈페이지·모바일 명함을 만들고, 돌피니 단체방으로 공지와 회원을 한곳에 모읍니다.",
    },
    {
      name: "계약과 장부를 한 화면에서 씁니다",
      text: "모모씨싸인으로 전자계약을 맺고, 최고예요 총무님으로 회비와 영수증을 정산합니다.",
    },
    {
      name: "블로그가 매일 글을 올립니다",
      text: "블로그 자동 발행이 하루 3편씩 매일 포스팅해 검색에서 새 손님을 만납니다.",
    },
  ],
} as const;

export const PRICING_HOWTO: CmHowTo = {
  name: "요금제를 고르는 방법",
  description:
    "모임 수와 지회 수를 세어 맞는 요금제를 고르고, 무료 체험으로 먼저 확인한 뒤 시작합니다.",
  steps: [
    {
      name: "모임 수를 셉니다",
      text: "단일 모임·동호회 하나면 무료입니다. 인원이 늘어도 같은 모임 하나면 그대로 무료입니다.",
    },
    {
      name: "본사와 지회를 나눕니다",
      text: "회사·총판·매장은 본사 플랜을 쓰고, 따로 관리할 지회·지사는 1곳당 추가합니다.",
    },
    {
      name: "연납과 세팅을 고릅니다",
      text: "연납하면 연 요금으로 쓰고, 연납하면서 지회가 3곳 이상이면 맞춤 세팅·이관 대행이 50% 할인됩니다.",
    },
    {
      name: "무료 체험으로 먼저 확인합니다",
      text: "체험 대시보드에서 영수증 촬영·회비 납부·CSV 내보내기를 먼저 눌러 보고 문의합니다.",
    },
  ],
} as const;

/** 가격 페이지 비교표 — 숫자와 표로 한눈에 고르게. */
export const PRICING_TABLE = {
  columns: ["단일 소모임·동호회", "본사 플랜", "지회·지사 1곳당"],
  rows: [
    { label: "월 요금", free: "무료", head: "월 33,000원", branch: "월 22,000원" },
    { label: "연 요금", free: "무료", head: "연 330,000원", branch: "연 220,000원" },
    { label: "셀프 가입비", free: "0원", head: "0원", branch: "0원" },
    { label: "인원", free: "제한 없음", head: "무제한", branch: "무제한" },
    { label: "회비 납부 현황 · 1탭 체크", free: "포함", head: "포함", branch: "포함" },
    { label: "영수증 촬영·정리", free: "일반 영수증", head: "포함", branch: "포함" },
    { label: "사업자 정산 정리 · 총판·수당 정산", free: "없음", head: "포함", branch: "포함" },
    { label: "세무사 전달용 CSV · 세무사님께 바로 보내기", free: "없음", head: "포함", branch: "포함" },
    { label: "본사 통합 조회 · 지회별 분리 관리", free: "없음", head: "포함", branch: "포함" },
  ],
} as const;

/* ───────────────────── 첫 화면 소개 섹션 (대표님 #269175) ─────────────── */

export const CRM_ERP_SECTION = {
  eyebrow: "어려운 말 없이",
  title: "CRM과 ERP, 쉬운 차이점부터",
  lead: "CRM은 손님·회원을 챙기는 ‘고객 수첩’, ERP는 돈과 영수증을 맞히는 ‘살림 장부’입니다. 하나는 사람을 기억하고, 하나는 돈을 기억합니다.",
  cards: [
    {
      key: "crm",
      tag: "CRM",
      plain: "고객 수첩",
      name: "손님·회원 관리",
      desc: "누가 우리 회원인지, 언제 연락했는지, 회비·상담이 어떻게 이어졌는지 챙기는 고객 수첩입니다.",
    },
    {
      key: "erp",
      tag: "ERP",
      plain: "살림 장부",
      name: "돈·영수증·정산 관리",
      desc: "얼마가 들어오고 나갔는지, 영수증은 어디에 있고, 월말 정산과 총판 수당은 얼마인지 맞히는 살림 장부입니다.",
    },
  ],
} as const;

export const WHY_TOGETHER_SECTION = {
  eyebrow: "한 번에 써야 강한 이유",
  title: "왜 CRM + ERP를 한 번에 써야 강한가",
  lead: "따로 쓰면 회원 명단은 엑셀로, 회비·영수증은 또 다른 곳에 두 번 옮겨 적게 됩니다. 돈도 두 번 나가고, 총무가 바뀔 때마다 기록이 끊깁니다.",
  points: [
    {
      title: "두 번 옮겨 적지 않습니다",
      desc: "회원 명단(CRM)과 회비·영수증 정산(ERP)이 한 화면에서 이어집니다. 엑셀로 옮겨 적던 일이 사라집니다.",
    },
    {
      title: "돈도 한 번만 냅니다",
      desc: "여러 곳에 따로 결제하던 것을 한곳에서 끝냅니다.",
    },
    {
      title: "총무가 바뀌어도 끊기지 않습니다",
      desc: "기록이 한곳에 남아 인수인계 0분, 수기 입력 0건으로 이어집니다.",
    },
  ],
  summary:
    "한 화면에서 회원(CRM) + 회비·영수증 자동 정산(ERP) + 전자계약 + 단체방 + 자동 블로그까지 이어져 인수인계 0분, 수기 입력 0건!",
} as const;

export const HONEST_COMPARE_SECTION = {
  eyebrow: "정직 비교",
  title: "타사 vs 최고예요 시리즈, 있는 그대로 비교",
  lead: "A사(동호회 회비 앱), B사(소기업 경리·ERP), C사(영수증 정산 앱)와 최고예요 시리즈를 같은 기준으로 놓고 비교했습니다. 경쟁사 실명은 쓰지 않습니다.",
  note: "A사·B사·C사는 유형별 대표 사례를 익명으로 비교한 것입니다. 정가와 할인 비교는 요금 안내에서 확인하실 수 있습니다.",
} as const;

export const SERIES_GLANCE_SECTION = {
  eyebrow: "최고예요 시리즈",
  title: "「최고예요 시리즈」 한눈에 보기",
  lead: "동호회·교회·협회는 무료로 출발하고, 회사와 지회는 장부·정산·수당까지 한 번에 챙깁니다.",
  items: [
    {
      name: "최고예요 총무님",
      line: "동호회·협회·교회 무료 출발 · 영수증 자동 정산",
    },
    {
      name: "최고예요 CRM",
      line: "회원·상담·재연락·기수 인수인계 자동 관리",
    },
    {
      name: "최고예요 ERP",
      line: "본사·지회 통합 장부 · 수당 정산 · 세무사 전달 CSV",
    },
  ],
} as const;

/* ───────────────────────── 자주 묻는 질문 ───────────────────────── */

export type CmFaq = { readonly q: string; readonly a: string };

export const HOME_FAQ: readonly CmFaq[] = [
  {
    q: "영수증 촬영만으로 정산이 되나요?",
    a: "네. 영수증 사진을 올리면 사용처·날짜·금액을 자동으로 인식해 장부 초안을 만들고, 회비 납부 현황과 함께 수입·지출·잔액·미납을 실시간으로 다시 계산합니다. 결과는 엑셀에서 열리는 CSV 파일로 바로 내려받습니다.",
  },
  {
    q: "회비 납부는 어떻게 확인하나요?",
    a: "회원 이름 옆 버튼을 한 번 누르면 납부와 미납이 바뀌고, 이번 달 수입·잔액·미납 금액이 곧바로 다시 계산됩니다. 현금과 계좌이체로 걷은 회비도 빠짐없이 기록할 수 있습니다.",
  },
  {
    q: "엑셀로 내려받을 수 있나요?",
    a: "네. 장부와 회비 납부 현황을 엑셀에서 한글 깨짐 없이 바로 열리는 CSV 파일로 내려받을 수 있습니다. 세무사님께 그대로 전달하실 수 있게 날짜·항목·금액·‘누구와·왜’ 메모까지 한 줄씩 담깁니다.",
  },
  {
    q: "모임이 여러 곳이면 어떻게 관리하나요?",
    a: "본사와 지회·지사를 나누어 관리합니다. 본사 통합 조회에서 전체 수입·지출을 한눈에 보고, 지회를 골라 그 지회의 회비와 장부만 따로 볼 수 있습니다.",
  },
  {
    q: "무료로 어디까지 쓸 수 있나요?",
    a: "단일 모임·동호회는 회비 납부 현황, 일반 영수증 정리, 모임 결산 공유까지 무료로 씁니다. 사업자 정산 정리, 세무사 전달용 CSV, 총판·수당 정산, 지회·지사 추가 같은 기업 기능은 본사 플랜에서 열립니다.",
  },
] as const;

export const SERIES_FAQ: readonly CmFaq[] = [
  {
    q: "경쟁사(A사·B사·C사)와 무엇이 다른가요?",
    a: "A사는 동호회 회비 앱, B사는 소기업 경리·ERP, C사는 영수증 정산 앱으로 각각 한 가지 영역에 강합니다. 비자이토 최고예요 시리즈는 홈페이지(오토액션), 안내봇·메신저(돌피니), 전자계약(모모씨싸인), 장부·정산(최고예요 총무님), 블로그 자동 발행까지 5가지를 한 번에 드립니다.",
  },
  {
    q: "따로따로 가입해야 하나요?",
    a: "아니요. 하나의 계정과 한 화면에서 5가지를 함께 씁니다. 홈페이지로 손님을 맞고, 돌피니 단체방으로 공지하고, 모모씨싸인으로 계약하고, 최고예요 총무님으로 회비와 영수증을 정리하고, 블로그로 매일 검색 유입을 만듭니다.",
  },
  {
    q: "회원 관리(CRM)와 장부·정산(ERP)은 어떻게 나뉘나요?",
    a: "최고예요 CRM은 회원·상담·재연락·기수 인수인계를 자동으로 관리하는 고객 수첩이고, 최고예요 ERP는 본사·지회 통합 장부·수당 정산·세무사 전달 CSV를 맡는 살림 장부입니다. 두 가지가 한 화면에서 이어집니다.",
  },
  {
    q: "블로그는 정말 매일 발행되나요?",
    a: "네. 블로그 자동 발행은 하루 3편씩 매일 자동으로 포스팅합니다. 사람이 매일 앉아 쓰지 않아도 검색에서 고객을 만나는 글이 꾸준히 쌓입니다.",
  },
] as const;

export const PRICING_FAQ: readonly CmFaq[] = [
  {
    q: "단일 모임·동호회는 정말 무료인가요?",
    a: "네. 단일 모임·동호회 하나는 회비 납부 현황, 일반 영수증 정리, 모임 결산 공유까지 무료로 씁니다. 인원이 늘어도 같은 모임 하나면 그대로 무료입니다.",
  },
  {
    q: "본사와 추가 지회는 어떻게 나뉘나요?",
    a: "본사는 단일 회사·총판·매장 기준이며 월 33,000원 또는 연 330,000원이고, 여기에 추가하는 지회·지사는 1곳당 월 22,000원 또는 연 220,000원입니다. 본사 통합 조회에서 모든 지회를 합쳐 보고 개별 지회도 따로 봅니다.",
  },
  {
    q: "인원이 많으면 추가 요금이 있나요?",
    a: "없습니다. 본사와 지회 모두 인원 무제한이며 셀프 가입비는 0원입니다. 직원·총무·감사가 각자 본인 계정을 써도 추가 요금이 붙지 않습니다.",
  },
  {
    q: "맞춤 세팅·이관 대행 비용은 얼마인가요?",
    a: "정가 660,000원에서 일반 550,000원이며, 연납하고 지회 3곳 이상이면 50% 할인한 330,000원입니다. 기존 엑셀 장부와 영수증 옮기기, 초기 세팅을 대신합니다.",
  },
] as const;

/* ───────────────────────── 가격 안내 (/chongmunim/pricing/) ───────────────────────── */

export type PricingPlan = {
  readonly id: string;
  readonly step: string;
  readonly name: string;
  readonly price: string;
  readonly priceAlt?: string;
  readonly points: readonly string[];
  readonly note: string;
  readonly ctaLabel: string;
  readonly href: string;
  readonly featured?: boolean;
};

const MAIL_BASE = "mailto:support@bizaito.com";

export const PRICING_PLANS: readonly PricingPlan[] = [
  {
    id: "free",
    step: "① 단일 소모임·동호회",
    name: "무료 모임 장부",
    price: "무료",
    points: ["회비 납부 현황 · 1탭 체크", "일반 영수증 촬영·정리", "모임 결산 공유"],
    note: "단일 모임 1곳 · 인원 제한 없음",
    ctaLabel: "무료로 체험하기 →",
    href: "/chongmunim/#demo",
  },
  {
    id: "head",
    step: "② 본사 — 단일 회사·총판·매장",
    name: "본사 플랜",
    price: "월 33,000원",
    priceAlt: "연 330,000원",
    points: [
      "셀프 가입비 0원 · 인원 무제한",
      "사업자 정산 정리 · 총판·수당 정산",
      "세무사 전달용 CSV · 세무사님께 바로 보내기",
      "본사 통합 조회",
    ],
    note: "지회·지사를 추가하면 1곳당 따로 더합니다.",
    ctaLabel: "본사 플랜 문의하기 →",
    href: `${MAIL_BASE}?subject=${encodeURIComponent("[최고예요 총무님] 본사 플랜 문의")}`,
    featured: true,
  },
  {
    id: "branch",
    step: "③ 추가 지회·지사 1곳당",
    name: "지회·지사 플랜",
    price: "월 22,000원",
    priceAlt: "연 220,000원",
    points: ["본사 통합 조회에 자동 합산", "지회별 회비·장부 분리 관리", "지회 전용 장부 화면"],
    note: "본사 플랜에 더하는 지회·지사 1곳 기준입니다.",
    ctaLabel: "지회 추가 문의하기 →",
    href: `${MAIL_BASE}?subject=${encodeURIComponent("[최고예요 총무님] 지회·지사 추가 문의")}`,
  },
  {
    id: "enterprise",
    step: "④ 대형 교회·전국 협회·대형 프랜차이즈",
    name: "대형·단체",
    price: "맞춤 견적",
    points: ["지회·지사 수에 맞춘 설계", "기존 장부 이관·세팅 대행", "전담 안내"],
    note: "조직 규모와 이관 범위를 듣고 맞춰 드립니다.",
    ctaLabel: "맞춤 견적 문의하기 →",
    href: `${MAIL_BASE}?subject=${encodeURIComponent("[최고예요 총무님] 맞춤 견적 문의")}`,
  },
] as const;

export const SETUP_OPTION = {
  name: "맞춤 세팅·이관 대행 (선택)",
  list: "정가 660,000원",
  general: "일반 550,000원",
  discount: "연납 + 지회 3곳 이상 50% 할인 330,000원",
  note: "기존 엑셀 장부·영수증 이관과 초기 세팅을 대신합니다.",
} as const;
