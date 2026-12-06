/**
 * 비자이토 첫광고 리워드 — 규칙·계산·검증(순수 함수).
 *
 * 원칙
 * - 이 파일은 DB·환경변수·네트워크를 읽지 않는다. 같은 입력이면 같은 답이 나온다.
 * - 리워드는 현금이 아니다. 첫 광고 집행 금액의 100%를 "다음 캠페인에서만 쓸 수 있는 무상 포인트"로 지급한다.
 *   현금 환급·출금·계정 간 이전을 하지 않으므로 선불전자지급수단(전자금융거래법)에 해당하지 않는다.
 * - 그래서 조건(10만 원 이상·1사업자 1회·90일 유효·중복 불가·부당 이용 회수)을 화면과 메일 양쪽에 똑같이 적는다.
 */

/** 화면·메일·저장 레코드에 함께 남기는 약관(고지) 버전. */
export const REWARD_TERMS_VERSION = "first-ad-reward-2026-12-06";

/** 리워드 대상이 되는 첫 유상 집행 최소 금액(원, 부가세 제외). */
export const MIN_QUALIFYING_SPEND_KRW = 100_000;

/** 첫 집행 금액과 별도로 얹어 주는 보너스 포인트(1P = 1원). */
export const BONUS_POINTS = 300_000;

/** 첫 집행 금액에 곱하는 리워드 비율(%). 1+1 구조라 100이다. */
export const REWARD_RATE_PERCENT = 100;

/** 리워드 포인트의 유효 기간(일). 지급일부터 계산한다. */
export const POINTS_VALID_DAYS = 90;

/** 이 금액 이상이면 운영자가 사업자 정보·집행 내역을 한 번 더 확인한다. 상한선은 없다. */
export const MANUAL_REVIEW_SPEND_KRW = 1_000_000;

export function won(value: number): string {
  return `${Math.max(0, Math.round(value)).toLocaleString("ko-KR")}원`;
}

/** 1P = 1원이다. 화면에는 "400,000P"처럼 보여 준다. */
export function formatPoints(points: number): string {
  return `${Math.max(0, Math.round(points)).toLocaleString("ko-KR")}P`;
}

export type RewardQuote = Readonly<{
  eligible: boolean;
  /** 첫 집행으로 결제한 원금(원). */
  firstSpendKrw: number;
  /** 100% 리워드분. */
  basePoints: number;
  /** 30만 포인트 보너스. 조건 미달이면 0. */
  bonusPoints: number;
  /** 결제 원금과 별도로 "추가 지급"되는 포인트 합계. */
  totalPoints: number;
  /** 결제 원금 + 추가 지급 포인트 = 실제로 쓸 수 있는 광고 규모(원). */
  usableTotalKrw: number;
  /** 화면·메일에 그대로 쓰는 한 줄 설명. */
  message: string;
}>;

/**
 * "10만 원 이용 시 → 40만 포인트 추가 지급(총 50만 원 규모)" 구조를 계산한다.
 *
 * - 결제한 원금은 광고로 이미 집행된 돈이고, 리워드는 그와 별도로 "추가 지급"되는 무상 포인트다.
 * - 100% 리워드에는 상한을 두지 않는다(예: 100만 원 → 130만 포인트 추가, 총 230만 원 규모).
 */
export function quoteFirstAdReward(firstSpendKrw: number): RewardQuote {
  const spend = Number.isFinite(firstSpendKrw) ? Math.max(0, Math.floor(firstSpendKrw)) : 0;
  if (spend < MIN_QUALIFYING_SPEND_KRW) {
    return {
      basePoints: 0,
      bonusPoints: 0,
      eligible: false,
      firstSpendKrw: spend,
      message: `첫 유상 집행이 ${won(MIN_QUALIFYING_SPEND_KRW)} 이상일 때 리워드가 지급됩니다.`,
      totalPoints: 0,
      usableTotalKrw: spend,
    };
  }
  const basePoints = Math.floor((spend * REWARD_RATE_PERCENT) / 100);
  const totalPoints = basePoints + BONUS_POINTS;
  return {
    basePoints,
    bonusPoints: BONUS_POINTS,
    eligible: true,
    firstSpendKrw: spend,
    message: `${won(spend)} 이용 시 → ${formatPoints(totalPoints)} 추가 지급(${formatPoints(basePoints)} + ${formatPoints(BONUS_POINTS)}) · 총 ${won(spend + totalPoints)} 규모 광고 가능`,
    totalPoints,
    usableTotalKrw: spend + totalPoints,
  };
}

/** 화면 예시 카드에 쓰는 대표 금액. */
export const REWARD_EXAMPLES = [
  { firstSpendKrw: 100_000, label: "10만 원" },
  { firstSpendKrw: 300_000, label: "30만 원" },
  { firstSpendKrw: 1_000_000, label: "100만 원" },
] as const;

/**
 * 포인트 사용 범위 문구.
 *
 * 발행자는 비자이토 하나이고, 계정 간 이전·현금 환급·제3자 가맹점 결제를 허용하지 않는다.
 * (허용하면 선불전자지급수단이 되어 전자금융거래법 규제 대상이 된다.)
 * 앞으로 광고주끼리 교차 광고를 하더라도 계약 상대는 비자이토가 되어 이 원칙을 유지한다.
 */
export const POINTS_SCOPE_LABEL = "비자이토가 직접 판매·운영하는 광고 지면과 광고 상품(파트너 지면 포함, 계약 상대는 비자이토)";

export const PLANNED_MONTHS = [
  { id: "this-month", label: "이번 달" },
  { id: "next-month", label: "다음 달" },
  { id: "undecided", label: "아직 미정" },
] as const;

export type PlannedMonth = (typeof PLANNED_MONTHS)[number]["id"];

export type RewardApplicationFieldError = Readonly<{ field: string; message: string }>;

export type RewardApplication = Readonly<{
  businessName: string;
  /** 사업자등록번호(숫자 10자리). 1사업자 1회 판정의 기준이다. */
  businessNumber: string;
  managerName: string;
  phone: string;
  email: string;
  /** 확인용 랜딩(광고) 주소. 아직 없으면 null. */
  landingUrl: string | null;
  industry: string;
  /** 첫 집행 예정 금액(원). 모르면 null. */
  plannedSpendKrw: number | null;
  plannedMonth: PlannedMonth | null;
  termsVersion: string;
}>;

function textLength(value: string) {
  return Array.from(value).length;
}

function digitsOnly(value: string) {
  return value.replace(/[^0-9]/g, "");
}

/** 1234567890 → 123-45-67890 */
export function formatBusinessNumber(value: string): string {
  const digits = digitsOnly(value);
  if (digits.length !== 10) return value;
  return `${digits.slice(0, 3)}-${digits.slice(3, 5)}-${digits.slice(5)}`;
}

function normalizeLandingUrl(value: string): string | null {
  const raw = value.trim();
  if (!raw) return null;
  const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    const parsed = new URL(withProtocol);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
    if (["localhost", "127.0.0.1", "0.0.0.0"].includes(parsed.hostname)) return null;
    if (!parsed.hostname.includes(".")) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * 신청서 검증. 서버 라우트가 이 함수 하나만 믿고 저장·발송한다.
 * 동의(termsAccepted·privacyAccepted)는 화면에서 필수 체크로 받고 여기서도 다시 확인한다.
 */
export function validateRewardApplication(
  raw: Record<string, unknown>,
): { ok: true; value: RewardApplication } | { ok: false; errors: readonly RewardApplicationFieldError[] } {
  const read = (value: unknown) => (typeof value === "string" ? value.trim() : "");
  const errors: RewardApplicationFieldError[] = [];

  const businessName = read(raw.businessName).slice(0, 80);
  if (textLength(businessName) < 2 || textLength(businessName) > 60) {
    errors.push({ field: "businessName", message: "사업자명(상호)을 2~60자로 입력해 주세요." });
  }

  const businessNumber = digitsOnly(read(raw.businessNumber));
  if (businessNumber.length !== 10) {
    errors.push({ field: "businessNumber", message: "사업자등록번호 10자리를 입력해 주세요." });
  }

  const managerName = read(raw.managerName).slice(0, 40);
  if (textLength(managerName) < 2 || textLength(managerName) > 30) {
    errors.push({ field: "managerName", message: "담당자 이름을 2~30자로 입력해 주세요." });
  }

  const phoneRaw = read(raw.phone).slice(0, 24);
  const phoneDigits = digitsOnly(phoneRaw);
  if (phoneDigits.length < 9 || phoneDigits.length > 15) {
    errors.push({ field: "phone", message: "연락처를 숫자로 정확히 입력해 주세요." });
  }

  const email = read(raw.email).toLowerCase().slice(0, 120);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    errors.push({ field: "email", message: "리워드 안내를 받을 이메일 주소를 확인해 주세요." });
  }

  const landingRaw = read(raw.landingUrl).slice(0, 300);
  const landingUrl = normalizeLandingUrl(landingRaw);
  if (landingRaw && !landingUrl) {
    errors.push({ field: "landingUrl", message: "광고할 페이지 주소를 https:// 형식으로 확인해 주세요." });
  }

  const industry = read(raw.industry).slice(0, 40);
  if (textLength(industry) < 2 || textLength(industry) > 40) {
    errors.push({ field: "industry", message: "업종을 2~40자로 입력해 주세요." });
  }

  const plannedSpendRaw = raw.plannedSpendKrw;
  let plannedSpendKrw: number | null = null;
  if (plannedSpendRaw !== undefined && plannedSpendRaw !== null && plannedSpendRaw !== "") {
    const parsed = typeof plannedSpendRaw === "number" ? plannedSpendRaw : Number(digitsOnly(String(plannedSpendRaw)));
    if (!Number.isFinite(parsed) || parsed < 0 || parsed > 10_000_000_000) {
      errors.push({ field: "plannedSpendKrw", message: "첫 집행 예정 금액을 숫자로 입력해 주세요." });
    } else {
      plannedSpendKrw = Math.floor(parsed);
    }
  }

  const plannedMonthRaw = read(raw.plannedMonth);
  const plannedMonth = (PLANNED_MONTHS.find((item) => item.id === plannedMonthRaw)?.id ?? null) as PlannedMonth | null;

  if (raw.termsAccepted !== true) {
    errors.push({ field: "termsAccepted", message: "첫광고 리워드 조건과 유의사항에 동의해 주세요." });
  }
  if (raw.privacyAccepted !== true) {
    errors.push({ field: "privacyAccepted", message: "개인정보 수집·이용에 동의해 주세요." });
  }

  if (errors.length > 0) return { errors, ok: false };

  return {
    ok: true,
    value: {
      businessName,
      businessNumber,
      email,
      industry,
      landingUrl,
      managerName,
      plannedMonth,
      plannedSpendKrw,
      phone: phoneRaw,
      termsVersion: REWARD_TERMS_VERSION,
    },
  };
}
