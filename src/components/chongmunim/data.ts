/**
 * 「최고예요 총무님」 체험 대시보드 샘플 데이터 — 브라우저 안에서만 도는 로컬 상태.
 *
 * 구조는 실제 서비스와 같은 2단계다.
 *   tenant_id(본사·모임) → branch_id(지회·지사)
 *   · scope 가 "ALL" 이면 그 tenant 의 모든 지회를 합쳐 본사 통합 조회를 한다.
 *   · scope 가 branch_id 면 그 지회만 따로 본다.
 *
 * 모든 값은 화면 시연용 샘플이다. 서버로 보내지 않는다.
 */

export type LedgerKind = "income" | "expense";

export type LedgerEntry = {
  id: string;
  tenantId: string;
  branchId: string;
  branchName: string;
  date: string; // YYYY-MM-DD
  kind: LedgerKind;
  category: string;
  merchant: string;
  memo: string; // 누구와·왜
  method: string;
  amount: number; // 원
  evidence: string;
};

export type DuesMember = {
  id: string;
  tenantId: string;
  branchId: string;
  branchName: string;
  name: string;
  dues: number; // 이번 달 회비
  paid: boolean;
};

export type Branch = { branchId: string; name: string };

export type Tenant = {
  tenantId: string;
  name: string;
  kind: "본사" | "모임";
  branches: Branch[];
};

export const LEDGER_MONTH = "2027-01";
export const LEDGER_MONTH_LABEL = "2027년 1월";
export const LEDGER_MONTH_START = "2027-01-01";
export const LEDGER_MONTH_END = "2027-01-31";

export const TENANTS: readonly Tenant[] = [
  {
    tenantId: "T-1001",
    name: "한빛교회",
    kind: "본사",
    branches: [
      { branchId: "B-101", name: "본당" },
      { branchId: "B-102", name: "청년부" },
      { branchId: "B-103", name: "꿈터지회" },
    ],
  },
  {
    tenantId: "T-2002",
    name: "서울동호회연합",
    kind: "본사",
    branches: [
      { branchId: "B-201", name: "등산회" },
      { branchId: "B-202", name: "독서회" },
      { branchId: "B-203", name: "바둑회" },
    ],
  },
  {
    tenantId: "T-3003",
    name: "행복반 주민모임",
    kind: "모임",
    branches: [{ branchId: "B-301", name: "행복반" }],
  },
] as const;

function m(
  id: string,
  tenantId: string,
  branchId: string,
  branchName: string,
  name: string,
  dues: number,
  paid: boolean,
): DuesMember {
  return { id, tenantId, branchId, branchName, name, dues, paid };
}

function e(
  id: string,
  tenantId: string,
  branchId: string,
  branchName: string,
  kind: LedgerKind,
  category: string,
  merchant: string,
  memo: string,
  method: string,
  amount: number,
  evidence: string,
): LedgerEntry {
  return {
    id,
    tenantId,
    branchId,
    branchName,
    date: LEDGER_MONTH_START,
    kind,
    category,
    merchant,
    memo,
    method,
    amount,
    evidence,
  };
}

/** 화면에 처음 뜨는 회비 명단 (샘플). */
export const SAMPLE_MEMBERS: readonly DuesMember[] = [
  // 한빛교회 · 본당 (회비 20,000원)
  m("m-101", "T-1001", "B-101", "본당", "김성호", 20000, true),
  m("m-102", "T-1001", "B-101", "본당", "박은주", 20000, true),
  m("m-103", "T-1001", "B-101", "본당", "이정민", 20000, false),
  m("m-104", "T-1001", "B-101", "본당", "최수연", 20000, true),
  m("m-105", "T-1001", "B-101", "본당", "정대현", 20000, false),
  m("m-106", "T-1001", "B-101", "본당", "한미래", 20000, true),
  // 한빛교회 · 청년부 (회비 15,000원)
  m("m-111", "T-1001", "B-102", "청년부", "윤하늘", 15000, true),
  m("m-112", "T-1001", "B-102", "청년부", "서지우", 15000, true),
  m("m-113", "T-1001", "B-102", "청년부", "강민재", 15000, false),
  m("m-114", "T-1001", "B-102", "청년부", "오유진", 15000, true),
  m("m-115", "T-1001", "B-102", "청년부", "배시온", 15000, false),
  // 한빛교회 · 꿈터지회 (회비 10,000원)
  m("m-121", "T-1001", "B-103", "꿈터지회", "사공민", 10000, true),
  m("m-122", "T-1001", "B-103", "꿈터지회", "고은채", 10000, false),
  m("m-123", "T-1001", "B-103", "꿈터지회", "장태오", 10000, true),
  m("m-124", "T-1001", "B-103", "꿈터지회", "임하람", 10000, true),
  // 서울동호회연합 · 등산회 (회비 30,000원)
  m("m-201", "T-2002", "B-201", "등산회", "김도윤", 30000, true),
  m("m-202", "T-2002", "B-201", "등산회", "이서연", 30000, true),
  m("m-203", "T-2002", "B-201", "등산회", "박준혁", 30000, false),
  m("m-204", "T-2002", "B-201", "등산회", "최유진", 30000, true),
  m("m-205", "T-2002", "B-201", "등산회", "정선우", 30000, false),
  // 서울동호회연합 · 독서회 (회비 10,000원)
  m("m-211", "T-2002", "B-202", "독서회", "송미경", 10000, true),
  m("m-212", "T-2002", "B-202", "독서회", "임재현", 10000, true),
  m("m-213", "T-2002", "B-202", "독서회", "노은비", 10000, true),
  m("m-214", "T-2002", "B-202", "독서회", "하도경", 10000, false),
  // 서울동호회연합 · 바둑회 (회비 20,000원)
  m("m-221", "T-2002", "B-203", "바둑회", "오세찬", 20000, true),
  m("m-222", "T-2002", "B-203", "바둑회", "윤태민", 20000, true),
  m("m-223", "T-2002", "B-203", "바둑회", "조은결", 20000, false),
  m("m-224", "T-2002", "B-203", "바둑회", "백가온", 20000, false),
  // 행복반 주민모임 · 행복반 (회비 10,000원)
  m("m-301", "T-3003", "B-301", "행복반", "고미숙", 10000, true),
  m("m-302", "T-3003", "B-301", "행복반", "권오준", 10000, false),
  m("m-303", "T-3003", "B-301", "행복반", "김혜란", 10000, true),
  m("m-304", "T-3003", "B-301", "행복반", "민지호", 10000, true),
  m("m-305", "T-3003", "B-301", "행복반", "유선호", 10000, false),
] as const;

/** 화면에 처음 뜨는 장부 내역 (샘플). */
export const SAMPLE_ENTRIES: readonly LedgerEntry[] = [
  // 한빛교회 · 본당
  e("e-101", "T-1001", "B-101", "본당", "income", "찬조금", "박집사님", "신년 감사예배 찬조", "계좌이체", 100000, "입금 내역"),
  e("e-102", "T-1001", "B-101", "본당", "expense", "다과비", "하늘 베이커리", "예배 후 친교, 전 성도", "카드", 38000, "영수증 사진"),
  e("e-103", "T-1001", "B-101", "본당", "expense", "꽃꽂이", "새봄 꽃집", "신년 예배 장식, 김권사님", "카드", 32000, "영수증 사진"),
  e("e-104", "T-1001", "B-101", "본당", "expense", "안내 용품", "한빛 문구", "주차 안내판·명찰, 관리팀", "현금", 12000, "영수증 사진"),
  // 한빛교회 · 청년부
  e("e-201", "T-1001", "B-102", "청년부", "expense", "식사비", "동네분식", "금요 기도회 뒤 저녁, 청년부 12명", "카드", 48000, "영수증 사진"),
  e("e-202", "T-1001", "B-102", "청년부", "expense", "교재", "한빛 문구", "새학기 묵상집 8권, 청년부", "카드", 22000, "영수증 사진"),
  // 한빛교회 · 꿈터지회
  e("e-301", "T-1001", "B-103", "꿈터지회", "expense", "간식비", "우리 마트", "주일학교 유치부 간식, 교사 4명", "카드", 18000, "영수증 사진"),
  // 서울동호회연합 · 등산회
  e("e-401", "T-2002", "B-201", "등산회", "expense", "교통비", "산악회 버스", "1월 정기 산행, 회원 18명", "계좌이체", 120000, "이체 내역"),
  e("e-402", "T-2002", "B-201", "등산회", "expense", "입산료", "공원 매표소", "정기 산행 입장, 회원 18명", "카드", 24000, "영수증 사진"),
  e("e-403", "T-2002", "B-201", "등산회", "income", "찬조금", "익명 회원", "신년 산행 간식 찬조", "현금", 50000, "입금 내역"),
  // 서울동호회연합 · 독서회
  e("e-411", "T-2002", "B-202", "독서회", "expense", "도서 구입", "동네 책방", "1월 함께 읽을 책 4권, 독서회", "카드", 36000, "영수증 사진"),
  e("e-412", "T-2002", "B-202", "독서회", "expense", "다과비", "하늘 베이커리", "첫 모임 다과, 회원 6명", "카드", 15000, "영수증 사진"),
  // 서울동호회연합 · 바둑회
  e("e-421", "T-2002", "B-203", "바둑회", "income", "찬조금", "동네 바둑교실", "신년 바둑대회 상품 찬조", "현금", 50000, "입금 내역"),
  e("e-422", "T-2002", "B-203", "바둑회", "expense", "다과비", "우리 마트", "정기 모임 다과, 회원 8명", "카드", 21000, "영수증 사진"),
  // 행복반 주민모임 · 행복반
  e("e-501", "T-3003", "B-301", "행복반", "expense", "반찬 나눔 재료", "우리 마트", "독거 어르신 반찬 나눔, 회원 5명", "카드", 24000, "영수증 사진"),
  e("e-502", "T-3003", "B-301", "행복반", "income", "찬조금", "골목 상인회", "반찬 나눔 찬조", "현금", 20000, "입금 내역"),
] as const;

export function cloneMembers(): DuesMember[] {
  return SAMPLE_MEMBERS.map((member) => ({ ...member }));
}

export function cloneEntries(): LedgerEntry[] {
  return SAMPLE_ENTRIES.map((entry) => ({ ...entry }));
}

/* ───────────────────────── 집계 ───────────────────────── */

export type ScopeSummary = {
  members: DuesMember[];
  entries: LedgerEntry[];
  paidCount: number;
  unpaidCount: number;
  duesPaid: number;
  duesUnpaid: number;
  incomeEntries: number;
  expense: number;
  income: number;
  balance: number;
};

export function summarize(
  tenant: Tenant,
  branchScope: "ALL" | string,
  members: readonly DuesMember[],
  entries: readonly LedgerEntry[],
): ScopeSummary {
  const wanted =
    branchScope === "ALL"
      ? new Set(tenant.branches.map((branch) => branch.branchId))
      : new Set([branchScope]);
  const scopedMembers = members.filter((member) => wanted.has(member.branchId));
  const scopedEntries = entries.filter((entry) => wanted.has(entry.branchId));

  let duesPaid = 0;
  let duesUnpaid = 0;
  let paidCount = 0;
  for (const member of scopedMembers) {
    if (member.paid) {
      duesPaid += member.dues;
      paidCount += 1;
    } else {
      duesUnpaid += member.dues;
    }
  }
  let incomeEntries = 0;
  let expense = 0;
  for (const entry of scopedEntries) {
    if (entry.kind === "income") incomeEntries += entry.amount;
    else expense += entry.amount;
  }
  const income = duesPaid + incomeEntries;
  return {
    members: scopedMembers,
    entries: scopedEntries,
    paidCount,
    unpaidCount: scopedMembers.length - paidCount,
    duesPaid,
    duesUnpaid,
    incomeEntries,
    expense,
    income,
    balance: income - expense,
  };
}

export function formatWon(value: number): string {
  const sign = value < 0 ? "-" : "";
  return `${sign}${Math.abs(value).toLocaleString("ko-KR")}원`;
}

export function formatNumber(value: number): string {
  return value.toLocaleString("ko-KR");
}

/* ───────────────────────── CSV (엑셀용 · UTF-8 BOM) ───────────────────────── */

export const CSV_HEADER = [
  "날짜",
  "구분",
  "지회",
  "항목",
  "거래처·사용처",
  "누구와·왜",
  "결제수단",
  "금액(원)",
  "증빙",
] as const;

function csvCell(value: string): string {
  if (/[",\r\n]/.test(value)) return `"${value.replaceAll('"', '""')}"`;
  return value;
}

/** 회비 납부 현황 + 장부 내역을 한 줄씩 담은 CSV 문자열(머리글 포함, BOM 제외). */
export function buildLedgerCsv(summary: ScopeSummary): string {
  const rows: string[][] = [];
  for (const member of summary.members) {
    if (member.paid) {
      rows.push([
        LEDGER_MONTH_START,
        "수입",
        member.branchName,
        "회비 수입",
        `회원 ${member.name}`,
        `${LEDGER_MONTH_LABEL} 정기 회비`,
        "입금",
        String(member.dues),
        "회비 납부 기록",
      ]);
    } else {
      rows.push([
        LEDGER_MONTH_START,
        "미납",
        member.branchName,
        "회비 미납",
        `회원 ${member.name}`,
        "아직 납부 전",
        "-",
        String(member.dues),
        "-",
      ]);
    }
  }
  const sortedEntries = [...summary.entries].sort((a, b) =>
    a.date === b.date ? a.id.localeCompare(b.id) : a.date.localeCompare(b.date),
  );
  for (const entry of sortedEntries) {
    rows.push([
      entry.date,
      entry.kind === "income" ? "수입" : "지출",
      entry.branchName,
      entry.category,
      entry.merchant,
      entry.memo,
      entry.method,
      String(entry.amount),
      entry.evidence || "-",
    ]);
  }
  return [Array.from(CSV_HEADER), ...rows]
    .map((row) => row.map(csvCell).join(","))
    .join("\r\n");
}

export function ledgerCsvFileName(tenantName: string, scopeName: string): string {
  const safe = (text: string) => text.replace(/[\\/:*?"<>|\s]+/g, "");
  return `최고예요총무님_장부_${safe(tenantName)}_${safe(scopeName)}_${LEDGER_MONTH}.csv`;
}

export function csvRowCount(summary: ScopeSummary): number {
  return summary.members.length + summary.entries.length;
}

/* ───────────────────────── 영수증 자동 인식 시연 ───────────────────────── */

export type ReceiptPreset = {
  merchant: string;
  category: string;
  amount: number;
  method: string;
  memo: string;
  note: string;
};

export const RECEIPT_PRESETS: readonly ReceiptPreset[] = [
  {
    merchant: "동네분식",
    category: "식사·다과",
    amount: 28000,
    method: "카드",
    memo: "정기모임 뒤 김밥·떡볶이, 회원 12명",
    note: "2027-01-01 14:32 · 카드 승인",
  },
  {
    merchant: "하늘 베이커리",
    category: "식사·다과",
    amount: 18500,
    method: "카드",
    memo: "모임 시작 전 커피·빵, 준비팀 3명",
    note: "2027-01-01 10:05 · 카드 승인",
  },
  {
    merchant: "한빛 문구",
    category: "사무·행사용품",
    amount: 12000,
    method: "현금",
    memo: "현수막·명찰 구입, 행사 준비팀",
    note: "2027-01-01 11:20 · 현금 영수증",
  },
  {
    merchant: "새봄 꽃집",
    category: "행사·꽃꽂이",
    amount: 35000,
    method: "카드",
    memo: "신년 행사 꽃꽂이, 김권사님",
    note: "2027-01-01 09:40 · 카드 승인",
  },
  {
    merchant: "우리 마트",
    category: "장보기·간식",
    amount: 42300,
    method: "카드",
    memo: "간식·음료 구입, 봉사팀 5명",
    note: "2027-01-01 16:18 · 카드 승인",
  },
  {
    merchant: "가온 다과상",
    category: "식사·다과",
    amount: 31000,
    method: "계좌이체",
    memo: "모임 뒤 저녁 식사, 참석자 9명",
    note: "2027-01-01 19:02 · 계좌이체",
  },
  {
    merchant: "행복 세탁",
    category: "시설·운영",
    amount: 9000,
    method: "현금",
    memo: "행사 천·의자 커버 세탁, 관리팀",
    note: "2027-01-01 13:11 · 현금 영수증",
  },
] as const;

/** 파일 이름·크기로 시연용 인식 결과를 하나 고른다 (같은 파일이면 늘 같은 결과). */
export function pickReceiptPreset(file: { name: string; size: number }): ReceiptPreset {
  let hash = file.size >>> 0;
  for (let i = 0; i < file.name.length; i += 1) {
    hash = (Math.imul(hash, 31) + file.name.charCodeAt(i)) >>> 0;
  }
  return RECEIPT_PRESETS[hash % RECEIPT_PRESETS.length];
}

export const RECEIPT_MEMO_CHIPS: readonly string[] = [
  "정기모임 뒤 다과, 회원 12명",
  "회의 준비 음료, 임원 4명",
  "행사 물품 구입, 준비팀",
];
