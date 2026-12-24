/**
 * 파트너 포털( /store/partner )의 순수 도메인 규칙.
 *
 * 런타임 의존성이 없어 node 테스트에서 그대로 가져다 쓸 수 있다.
 * 검증·정산 집계·표시 문구를 화면과 API가 같이 쓴다.
 */
import {
  isPartnerKind,
  partnerProgram,
  partnerSettlement,
  type PartnerKind,
  type PartnerSettlement,
} from "../../config/partner";

export type PartnerAccount = {
  bank: string;
  number: string;
  holder: string;
};

export type PartnerApplicationInput = {
  kind: PartnerKind;
  /** 개인 마케터: 성명 / 사업자: 상호 */
  name: string;
  /** 개인 마케터: 휴대폰 / 사업자: 담당자 연락처 */
  phone: string;
  email: string;
  code: string;
  account: PartnerAccount;
  /** 사업자 판매자 전용 */
  ceoName?: string;
  businessNumber?: string;
  mailOrderNumber?: string;
  taxEmail?: string;
  consent: boolean;
};

export type PartnerFieldError =
  | "invalid_kind"
  | "invalid_name"
  | "invalid_phone"
  | "invalid_email"
  | "invalid_code"
  | "invalid_bank"
  | "invalid_account_number"
  | "invalid_account_holder"
  | "invalid_ceo_name"
  | "invalid_business_number"
  | "invalid_mail_order_number"
  | "invalid_tax_email"
  | "consent_required";

export type PartnerValidationResult =
  | { ok: true; value: PartnerApplicationInput }
  | { ok: false; error: PartnerFieldError; message: string };

export const partnerFieldMessages: Record<PartnerFieldError, string> = {
  invalid_kind: "참여 유형을 선택해 주세요.",
  invalid_name: "성명(또는 상호)을 2자 이상 적어 주세요.",
  invalid_phone: "연락처를 숫자로 정확히 적어 주세요(예: 010-1234-5678).",
  invalid_email: "이메일 주소를 확인해 주세요.",
  invalid_code: "파트너 코드는 영문·숫자 4~12자로 정해 주세요.",
  invalid_bank: "정산받을 은행을 적어 주세요.",
  invalid_account_number: "계좌번호를 숫자 8~20자리로 적어 주세요.",
  invalid_account_holder: "예금주를 적어 주세요.",
  invalid_ceo_name: "대표자 성명을 적어 주세요.",
  invalid_business_number: "사업자등록번호 10자리를 적어 주세요.",
  invalid_mail_order_number: "통신판매업 신고번호를 적어 주세요(신고 면제면 ‘면제’라고 적어 주세요).",
  invalid_tax_email: "세금계산서 받을 이메일을 확인해 주세요.",
  consent_required: "안내 문구를 확인하고 동의해 주세요.",
};

function text(value: unknown) {
  return typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "";
}

function digits(value: unknown) {
  return typeof value === "string" ? value.replace(/[^0-9]/g, "") : "";
}

export function normalizeEmail(value: unknown) {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

export function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(value) && value.length <= 254;
}

export function isValidKoreanPhone(value: string) {
  const only = digits(value);
  return /^01[016789]\d{7,8}$/.test(only) || /^0\d{8,10}$/.test(only);
}

export function isValidBusinessNumber(value: string) {
  return /^\d{10}$/.test(digits(value));
}

/** 국세청 체크섬까지는 보지 않는다(입력 형식만 확인하고, 지급 전에 서류로 다시 확인한다). */
export function formatBusinessNumber(value: string) {
  const only = digits(value);
  if (only.length !== 10) return only;
  return `${only.slice(0, 3)}-${only.slice(3, 5)}-${only.slice(5)}`;
}

export function formatPhone(value: string) {
  const only = digits(value);
  if (/^01\d{9}$/.test(only)) return `${only.slice(0, 3)}-${only.slice(3, 7)}-${only.slice(7)}`;
  if (/^02\d{8}$/.test(only)) return `${only.slice(0, 2)}-${only.slice(2, 6)}-${only.slice(6)}`;
  if (/^0\d{9,10}$/.test(only)) return `${only.slice(0, 3)}-${only.slice(3, 9)}-${only.slice(9)}`;
  return only;
}

function fail(error: PartnerFieldError): PartnerValidationResult {
  return { ok: false, error, message: partnerFieldMessages[error] };
}

/**
 * 신청서 검증. 개인 마케터는 성명·연락처·이메일·정산계좌만,
 * 사업자 판매자는 상호·대표자·사업자등록번호·통신판매업 신고번호·세금계산서 이메일까지 확인한다.
 */
export function validatePartnerApplication(input: unknown): PartnerValidationResult {
  if (!input || typeof input !== "object") return fail("invalid_kind");
  const raw = input as Record<string, unknown>;
  if (!isPartnerKind(raw.kind)) return fail("invalid_kind");
  const kind = raw.kind;

  const name = text(raw.name).slice(0, 60);
  if (name.length < 2) return fail("invalid_name");

  const phoneRaw = text(raw.phone);
  if (!isValidKoreanPhone(phoneRaw)) return fail("invalid_phone");

  const email = normalizeEmail(raw.email);
  if (!isValidEmail(email)) return fail("invalid_email");

  const code = text(raw.code).toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (!/^[A-Z0-9]{4,12}$/.test(code)) return fail("invalid_code");

  const accountRaw = (raw.account && typeof raw.account === "object" ? raw.account : {}) as Record<string, unknown>;
  const bank = text(accountRaw.bank).slice(0, 30);
  if (bank.length < 1) return fail("invalid_bank");
  const accountNumber = digits(accountRaw.number);
  if (accountNumber.length < 8 || accountNumber.length > 20) return fail("invalid_account_number");
  const accountHolder = text(accountRaw.holder).slice(0, 30);
  if (accountHolder.length < 1) return fail("invalid_account_holder");

  const value: PartnerApplicationInput = {
    account: { bank, holder: accountHolder, number: accountNumber },
    code,
    consent: raw.consent === true,
    email,
    kind,
    name,
    phone: formatPhone(phoneRaw),
  };

  if (kind === "seller") {
    const ceoName = text(raw.ceoName).slice(0, 40);
    if (ceoName.length < 2) return fail("invalid_ceo_name");
    const businessNumber = digits(raw.businessNumber);
    if (!isValidBusinessNumber(businessNumber)) return fail("invalid_business_number");
    const mailOrderNumber = text(raw.mailOrderNumber).slice(0, 40);
    if (mailOrderNumber.length < 2) return fail("invalid_mail_order_number");
    const taxEmail = normalizeEmail(raw.taxEmail);
    if (!isValidEmail(taxEmail)) return fail("invalid_tax_email");
    value.ceoName = ceoName;
    value.businessNumber = formatBusinessNumber(businessNumber);
    value.mailOrderNumber = mailOrderNumber;
    value.taxEmail = taxEmail;
  }

  if (!value.consent) return fail("consent_required");

  return { ok: true, value };
}

/* ── 정산·세무 요약 ─────────────────────────────────────────────────── */

export type PartnerReferralRow = {
  orderNo: string;
  productSlug: string | null;
  amountKrw: number;
  rewardRate: number;
  status: "PENDING" | "PAID" | "CANCELLED";
  paidAt: string | null;
  createdAt: string;
};

export type PartnerMonthSummary = {
  month: string;
  /** 정산 대상(PAID) 건수 */
  paidCount: number;
  /** 결제 진행 중(PENDING) 건수 — 정산 대상 아님 */
  pendingCount: number;
  /** 취소·환불 건수 */
  cancelledCount: number;
  /** 정산 대상 결제액 합계 */
  amountKrw: number;
  supplyKrw: number;
  vatKrw: number;
  platformFeeKrw: number;
  distributableKrw: number;
  rewardGrossKrw: number;
  withholdingKrw: number;
  rewardNetKrw: number;
  sellerNetKrw: number;
  rows: { orderNo: string; productSlug: string | null; amountKrw: number; settlement: PartnerSettlement; status: PartnerReferralRow["status"] }[];
};

/** 한 달치 정산·세무 집계. 결제 완료(PAID) 건만 돈으로 센다. */
export function summarizePartnerMonth(month: string, rows: readonly PartnerReferralRow[]): PartnerMonthSummary {
  const summary: PartnerMonthSummary = {
    amountKrw: 0,
    cancelledCount: 0,
    distributableKrw: 0,
    month,
    paidCount: 0,
    pendingCount: 0,
    platformFeeKrw: 0,
    rewardGrossKrw: 0,
    rewardNetKrw: 0,
    rows: [],
    sellerNetKrw: 0,
    supplyKrw: 0,
    vatKrw: 0,
    withholdingKrw: 0,
  };

  for (const row of rows) {
    if (row.status === "CANCELLED") {
      summary.cancelledCount += 1;
      continue;
    }
    if (row.status === "PENDING") {
      summary.pendingCount += 1;
      continue;
    }
    const settlement = partnerSettlement(row.amountKrw, row.rewardRate);
    summary.paidCount += 1;
    summary.amountKrw += settlement.amountKrw;
    summary.supplyKrw += settlement.supplyKrw;
    summary.vatKrw += settlement.vatKrw;
    summary.platformFeeKrw += settlement.platformFeeKrw;
    summary.distributableKrw += settlement.distributableKrw;
    summary.rewardGrossKrw += settlement.rewardGrossKrw;
    summary.withholdingKrw += settlement.withholdingKrw;
    summary.rewardNetKrw += settlement.rewardNetKrw;
    summary.sellerNetKrw += settlement.sellerNetKrw;
    summary.rows.push({
      amountKrw: settlement.amountKrw,
      orderNo: row.orderNo,
      productSlug: row.productSlug,
      settlement,
      status: row.status,
    });
  }

  return summary;
}

/** 여러 달 요약을 합친 연간 합계(사업자 세금계산서·개인 원천징수 안내에 쓴다). */
export function sumPartnerMonths(months: readonly PartnerMonthSummary[]) {
  return months.reduce(
    (total, month) => ({
      amountKrw: total.amountKrw + month.amountKrw,
      paidCount: total.paidCount + month.paidCount,
      rewardNetKrw: total.rewardNetKrw + month.rewardNetKrw,
      supplyKrw: total.supplyKrw + month.supplyKrw,
      vatKrw: total.vatKrw + month.vatKrw,
      withholdingKrw: total.withholdingKrw + month.withholdingKrw,
    }),
    { amountKrw: 0, paidCount: 0, rewardNetKrw: 0, supplyKrw: 0, vatKrw: 0, withholdingKrw: 0 },
  );
}

/** 마케터·사업자 모두에게 보이는 1단계 원칙 문구. */
export const singleTierNotice =
  `보상은 내가 소개한 구매 1건에 대해서만 지급합니다(1단계). 내 링크로 들어온 사람이 다시 다른 파트너를 데려와도 그 실적은 나에게 오지 않습니다. 다단계·방문판매 구조는 운영하지 않습니다.`;

export const withholdingNotice =
  `개인 마케터 지급액에는 소득세·지방소득세 ${Math.round(partnerProgram.withholdingTaxRate * 1000) / 10}%가 원천징수됩니다(2027-01-01 지급분부터, 의료보건·보험모집인·방문판매원·음료배달 등 예외 업종 3.3% 유지). 사업자 판매자는 사업자등록증 기준으로 세금계산서를 발행·수취합니다.`;
