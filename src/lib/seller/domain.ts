/**
 * 셀러 셀프 입점 도메인 규칙(순수 함수).
 *
 * 런타임 의존성이 없다(Next·Supabase import 없음). node --experimental-strip-types
 * 테스트에서 그대로 가져다 쓸 수 있도록 저장소 조회는 인자로 받는다.
 *
 * 대표님 확정 사양(2026-12-06)
 * - 100% 셀프 등록: 신청·대기 없이 판매자가 직접 입력·업로드·미리보기 후 등록
 * - 제휴 요율: 0%(미사용) 또는 10%~80%까지 5% 단위, 월 1회 변경, 직전 대비 ±10%p 이내
 * - 무료 상품도 파일 또는 작동하는 서비스 URL이 없으면 등록 차단(빈 껍데기 금지)
 * - 판매자당 무료 상품 초기 상한 2개
 * - 카톡 오픈채팅·텔레그램·전화번호·계좌번호·단축URL 같은 외부 이탈 패턴은
 *   회원 탈퇴 대신 해당 상품만 자동 숨김(hidden) 처리
 * - 신고 3건 이상 누적 시 자동 숨김
 */
import {
  affiliatePolicy,
  formatRate,
  isValidAffiliateRate,
  settlementComparison,
} from "../../config/affiliate";

export type SellerCategoryId = "saas" | "agent" | "ebook" | "template" | "course" | "pwa" | "service";

export type SellerCategory = Readonly<{ id: SellerCategoryId; label: string; description: string }>;

export const sellerCategories: readonly SellerCategory[] = [
  { id: "saas", label: "SaaS", description: "구독형 웹 서비스·업무 도구" },
  { id: "agent", label: "AI 에이전트", description: "프롬프트·자동화 에이전트·챗봇" },
  { id: "ebook", label: "전자책", description: "PDF·EPUB 전자책과 워크북" },
  { id: "template", label: "템플릿", description: "노션·랜딩·PPT·문안 템플릿" },
  { id: "course", label: "강의", description: "온라인 강의·클래스·코칭" },
  { id: "pwa", label: "PWA·웹앱", description: "설치 없이 쓰는 반응형 웹앱" },
  { id: "service", label: "제작·컨설팅", description: "웹·앱 제작, 마케팅·SEO 컨설팅" },
] as const;

export function isSellerCategoryId(value: unknown): value is SellerCategoryId {
  return typeof value === "string" && sellerCategories.some((category) => category.id === value);
}

export function sellerCategoryLabel(id: SellerCategoryId) {
  return sellerCategories.find((category) => category.id === id)?.label ?? id;
}

export type SellerProductStatus = "live" | "hidden";

/** 상품에 연결된 파일(다운로드) 또는 서비스 URL. */
export type SellerProduct = {
  id: string;
  slug: string;
  sellerName: string;
  sellerEmail: string;
  title: string;
  category: SellerCategoryId;
  tagline: string;
  /** 상세페이지 본문(마크다운 문단). */
  description: string;
  /** 작동하는 서비스 URL. 파일이 없으면 필수. */
  serviceUrl: string | null;
  /** 업로드한 디지털 파일의 저장 경로/URL. */
  fileUrl: string | null;
  fileName: string | null;
  logoUrl: string | null;
  thumbnailUrl: string | null;
  detailImages: string[];
  /** VAT 포함. 0원(무료) 또는 9,900원 이상. */
  priceKrw: number;
  /** 제휴 마케팅 요율(0 = 미사용). */
  affiliateRate: number;
  /** 마지막 요율 변경 시각(월 1회 제한 기준). */
  affiliateRateUpdatedAt: string | null;
  /** 요율 변경 이력(최신순). */
  affiliateRateChanges: readonly { rate: number; at: string }[];
  status: SellerProductStatus;
  hiddenReason: string | null;
  reportCount: number;
  downloadCount: number;
  purchaseCount: number;
  /** 인기순 정렬 점수(다운로드·구매·후기 가중). */
  popularityScore: number;
  createdAt: string;
  updatedAt: string;
};

export const SELLER_MIN_PAID_PRICE_KRW = 9_900;
export const SELLER_MAX_PRICE_KRW = 10_000_000;
export const FREE_PRODUCT_LIMIT_PER_SELLER = 2;
/** 신고 누적 자동 숨김 기준. */
export const REPORT_HIDE_THRESHOLD = 3;
export const SELLER_MAX_FILE_BYTES = 20 * 1024 * 1024;
export const SELLER_MAX_IMAGE_BYTES = 5 * 1024 * 1024;

/**
 * 외부 이탈·금칙어 패턴.
 *
 * - 상품 문안·문의 채팅에서 발견되면 자동 숨김 또는 마스킹한다.
 * - 정상 문장을 최대한 건드리지 않도록 '연락 수단'과 '직거래 유도'만 잡는다.
 */
export type SafetySignal =
  | "kakao_open_chat"
  | "telegram"
  | "phone"
  | "bank_account"
  | "short_url"
  | "direct_trade"
  | "email"
  | "banned_word";

type SafetyRule = { signal: SafetySignal; pattern: RegExp; label: string };

const SAFETY_RULES: readonly SafetyRule[] = [
  {
    signal: "kakao_open_chat",
    pattern: /(open\.kakao\.com|오픈\s*채팅|카카오\s*오픈|카톡\s*(?:id|아이디)|kakao\s*(?:id|talk\s*id))/i,
    label: "카카오톡 오픈채팅·카톡 ID",
  },
  { signal: "telegram", pattern: /(t\.me\/|텔레그램|telegram)/i, label: "텔레그램" },
  {
    signal: "phone",
    pattern: /(\+82[-\s.]?1\d{1,2}[-\s.]?\d{3,4}[-\s.]?\d{4}|0\d{1,2}[-.\s]?\d{3,4}[-.\s]?\d{4})/,
    label: "전화번호",
  },
  {
    signal: "bank_account",
    pattern: /((?:국민|신한|우리|하나|농협|기업|카카오뱅크|토스뱅크|케이뱅크)\s*(?:은행)?\s*\d{2,6}[-\s]?\d{2,6}[-\s]?\d{2,7}|\d{3,6}-\d{2,6}-\d{2,7}|계좌\s*번호|입금\s*계좌)/,
    label: "계좌번호",
  },
  {
    signal: "short_url",
    pattern: /(bit\.ly|me2\.do|buly\.kr|han\.gl|vo\.la|url\.kr|kko\.to|naver\.me|tinyurl\.com|is\.gd|cutt\.ly)/i,
    label: "단축 URL",
  },
  {
    signal: "direct_trade",
    pattern: /(직거래|외부\s*결제|계좌\s*이체|현금\s*거래|입금\s*후\s*(?:발송|전달|다운)|카톡으로\s*(?:주문|구매|결제))/i,
    label: "외부 직거래 유도",
  },
  {
    signal: "email",
    pattern: /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i,
    label: "이메일 주소",
  },
  {
    signal: "banned_word",
    pattern: /(도박|카지노|바카라|야동|마약|대마|총판|다단계|리딩방|원금\s*보장|수익\s*보장|복제\s*판매|크랙\s*판)/i,
    label: "금칙어",
  },
] as const;

/** 상품 문안에서 자동 숨김 사유가 되는 신호(이메일은 힌트만 남긴다). */
const HIDE_SIGNALS: readonly SafetySignal[] = [
  "kakao_open_chat",
  "telegram",
  "phone",
  "bank_account",
  "short_url",
  "direct_trade",
  "banned_word",
];

export type SafetyScan = Readonly<{
  blocked: boolean;
  signals: readonly SafetySignal[];
  labels: readonly string[];
  matches: readonly string[];
}>;

/** 상품 설명·제목·URL을 훑어 외부 이탈/금칙어 신호를 찾는다. */
export function scanSellerCopy(text: string): SafetyScan {
  const signals = new Set<SafetySignal>();
  const labels = new Set<string>();
  const matches = new Set<string>();
  for (const rule of SAFETY_RULES) {
    const found = text.match(rule.pattern);
    if (!found) continue;
    signals.add(rule.signal);
    labels.add(rule.label);
    if (found[0]) matches.add(found[0].slice(0, 60));
  }
  return {
    blocked: [...signals].some((signal) => HIDE_SIGNALS.includes(signal)),
    signals: [...signals],
    labels: [...labels],
    matches: [...matches],
  };
}

/** 채팅 문구에서 연락처만 마스킹한다(대화는 계속되게, 외부 이탈은 막게). */
export function maskContactInfo(text: string): { text: string; masked: readonly SafetySignal[] } {
  let output = text;
  const masked = new Set<SafetySignal>();
  for (const rule of SAFETY_RULES) {
    if (rule.signal === "banned_word") continue;
    output = output.replace(new RegExp(rule.pattern.source, rule.pattern.flags.includes("g") ? rule.pattern.flags : `${rule.pattern.flags}g`), (match) => {
      masked.add(rule.signal);
      return "•".repeat(Math.min(Math.max(match.length, 3), 12));
    });
  }
  return { text: output, masked: [...masked] };
}

export function maskNotice(signals: readonly SafetySignal[]) {
  if (signals.length === 0) return null;
  return "개인 연락처·외부 채널로 보이는 부분은 자동으로 가렸습니다. 상담과 결제는 비자이토 안에서 진행해 주세요.";
}

/** 금칙어 필터(상품명·소개). */
export function containsBannedWord(text: string) {
  return scanSellerCopy(text).signals.includes("banned_word");
}

/* ────────────────────────────── 등록 검증 ────────────────────────────── */

export type SellerRegistrationInput = {
  sellerName?: unknown;
  sellerEmail?: unknown;
  title?: unknown;
  category?: unknown;
  tagline?: unknown;
  description?: unknown;
  serviceUrl?: unknown;
  fileUrl?: unknown;
  fileName?: unknown;
  logoUrl?: unknown;
  thumbnailUrl?: unknown;
  detailImages?: unknown;
  priceKrw?: unknown;
  affiliateRate?: unknown;
  currentAffiliateRate?: unknown;
  affiliateRateUpdatedAt?: unknown;
};

export type SellerRegistrationError =
  | "invalid_seller_name"
  | "invalid_seller_email"
  | "invalid_title"
  | "invalid_category"
  | "invalid_tagline"
  | "invalid_description"
  | "invalid_price"
  | "invalid_affiliate_rate"
  | "invalid_url"
  | "short_url"
  | "missing_asset"
  | "external_contact"
  | "banned_word"
  | "free_limit";

export type SellerRegistrationResult =
  | {
      ok: true;
      value: Omit<
        SellerProduct,
        | "id"
        | "slug"
        | "status"
        | "hiddenReason"
        | "reportCount"
        | "downloadCount"
        | "purchaseCount"
        | "popularityScore"
        | "createdAt"
        | "updatedAt"
      >;
      warnings: readonly string[];
    }
  | { ok: false; error: SellerRegistrationError; message: string; labels?: readonly string[] };

const errorMessages: Record<SellerRegistrationError, string> = {
  invalid_seller_name: "판매자 이름(또는 상호)을 2자 이상 입력해 주세요.",
  invalid_seller_email: "연락받을 이메일 주소를 정확히 입력해 주세요.",
  invalid_title: "상품명은 2~80자로 입력해 주세요.",
  invalid_category: "카테고리를 선택해 주세요.",
  invalid_tagline: "한 줄 소개는 5~120자로 입력해 주세요.",
  invalid_description: "상세 설명은 80자 이상으로 입력해 주세요. 무엇을 받는지 구체적으로 적어 주세요.",
  invalid_price: "가격은 0원(무료) 또는 9,900원 이상으로 정해 주세요.",
  invalid_affiliate_rate: "제휴 요율은 0%(미사용) 또는 10%~80%까지 5% 단위로 정할 수 있습니다.",
  invalid_url: "서비스 URL은 https://로 시작하는 주소를 입력해 주세요.",
  short_url: "단축 URL은 등록할 수 없습니다. 실제 서비스 주소를 입력해 주세요.",
  missing_asset: "무료라도 실제 파일(다운로드)이나 작동하는 서비스 URL이 있어야 등록할 수 있습니다. 홍보 링크만으로는 등록되지 않습니다.",
  external_contact: "카카오톡 오픈채팅·텔레그램·전화번호·계좌번호 같은 외부 연락 수단이 감지되었습니다. 비자이토 안에서만 거래되도록 문구를 고쳐 주세요.",
  banned_word: "등록할 수 없는 금칙어가 포함되어 있습니다. 문구를 확인해 주세요.",
  free_limit: `무료 상품은 판매자당 ${FREE_PRODUCT_LIMIT_PER_SELLER}개까지 등록할 수 있습니다.`,
};

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function safeUrl(value: string) {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return null;
    return url.toString();
  } catch {
    return null;
  }
}

function isShortUrl(url: string) {
  return scanSellerCopy(url).signals.includes("short_url");
}

function optionalStringList(value: unknown, max = 6): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter((item) => item.length > 0 && Boolean(safeUrl(item)))
    .slice(0, max);
}

/**
 * 등록 입력을 검증·정규화한다.
 *
 * `fileUrl`/`serviceUrl`은 서버가 저장소에 업로드·연결한 뒤 넘긴다. 이 함수는
 * '무엇이 있어야 등록되는가'만 판단하고, 실제 URL 도달 확인은 service.ts가 맡는다.
 */
export function normalizeSellerRegistration(
  input: SellerRegistrationInput,
  options: { now?: Date; freeProductCount?: number } = {},
): SellerRegistrationResult {
  const sellerName = text(input.sellerName).slice(0, 40);
  if (sellerName.length < 2) return { ok: false, error: "invalid_seller_name", message: errorMessages.invalid_seller_name };

  const sellerEmail = text(input.sellerEmail).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(sellerEmail) || sellerEmail.length > 254) {
    return { ok: false, error: "invalid_seller_email", message: errorMessages.invalid_seller_email };
  }

  const title = text(input.title).slice(0, 80);
  if (title.length < 2) return { ok: false, error: "invalid_title", message: errorMessages.invalid_title };

  if (!isSellerCategoryId(input.category)) {
    return { ok: false, error: "invalid_category", message: errorMessages.invalid_category };
  }
  const category = input.category;

  const tagline = text(input.tagline);
  if (tagline.length < 5 || tagline.length > 120) {
    return { ok: false, error: "invalid_tagline", message: errorMessages.invalid_tagline };
  }

  const description = text(input.description);
  if (description.length < 80 || description.length > 8_000) {
    return { ok: false, error: "invalid_description", message: errorMessages.invalid_description };
  }

  const priceRaw = typeof input.priceKrw === "number" ? input.priceKrw : Number(input.priceKrw);
  const priceKrw = Number.isFinite(priceRaw) ? Math.round(priceRaw) : Number.NaN;
  if (!Number.isInteger(priceKrw) || priceKrw < 0 || priceKrw > SELLER_MAX_PRICE_KRW) {
    return { ok: false, error: "invalid_price", message: errorMessages.invalid_price };
  }
  if (priceKrw !== 0 && priceKrw < SELLER_MIN_PAID_PRICE_KRW) {
    return { ok: false, error: "invalid_price", message: errorMessages.invalid_price };
  }

  const rateRaw = typeof input.affiliateRate === "number" ? input.affiliateRate : Number(input.affiliateRate);
  const affiliateRate = Number.isFinite(rateRaw) ? rateRaw : 0;
  if (!isValidAffiliateRate(affiliateRate)) {
    return { ok: false, error: "invalid_affiliate_rate", message: errorMessages.invalid_affiliate_rate };
  }

  // 최초 등록의 요율 설정은 '변경'이 아니다. 변경 규칙(월 1회·±10%p)은
  // 판매자가 이미 등록한 상품의 요율을 바꿀 때(updateAffiliateRate) 적용한다.
  const serviceUrl = safeUrl(text(input.serviceUrl));
  if (text(input.serviceUrl) && !serviceUrl) {
    return { ok: false, error: "invalid_url", message: errorMessages.invalid_url };
  }
  if (serviceUrl && isShortUrl(serviceUrl)) {
    return { ok: false, error: "short_url", message: errorMessages.short_url };
  }

  const fileUrl = safeUrl(text(input.fileUrl)) ?? text(input.fileUrl);
  const fileName = text(input.fileName).slice(0, 120) || null;
  const logoUrl = safeUrl(text(input.logoUrl));
  const thumbnailUrl = safeUrl(text(input.thumbnailUrl));
  const detailImages = optionalStringList(input.detailImages);

  if (!fileUrl && !serviceUrl) {
    return { ok: false, error: "missing_asset", message: errorMessages.missing_asset };
  }
  if (priceKrw === 0) {
    const freeCount = options.freeProductCount ?? 0;
    // 초기 상한은 판매자당 무료 상품 2개다. 상한을 늘리는 것은 운영자 판단(DB 직접 변경)으로 둔다.
    if (freeCount >= FREE_PRODUCT_LIMIT_PER_SELLER) {
      return {
        ok: false,
        error: "free_limit",
        message: `무료 상품은 판매자당 ${FREE_PRODUCT_LIMIT_PER_SELLER}개까지 등록할 수 있습니다. 유료 상품으로 등록하거나 기존 무료 상품을 정리해 주세요.`,
      };
    }
  }

  const copyForScan = [title, tagline, description, text(input.serviceUrl)].join("\n");
  const scan = scanSellerCopy(copyForScan);
  if (scan.signals.includes("banned_word")) {
    return { ok: false, error: "banned_word", message: errorMessages.banned_word, labels: scan.labels };
  }
  if (HIDE_SIGNALS.some((signal) => scan.signals.includes(signal))) {
    return { ok: false, error: "external_contact", message: errorMessages.external_contact, labels: scan.labels };
  }

  const warnings: string[] = [];
  if (scan.signals.includes("email")) {
    warnings.push("문안에 이메일 주소가 있습니다. 비자이토 안에서만 상담·결제가 이뤄지도록 개인 연락처는 빼는 것을 권합니다.");
  }
  if (affiliateRate > 0 && affiliateRate > affiliatePolicy.affiliateRateMax) {
    warnings.push("제휴 요율이 상한을 넘어 0%로 처리되었습니다.");
  }

  return {
    ok: true,
    value: {
      sellerName,
      sellerEmail,
      title,
      category,
      tagline,
      description,
      serviceUrl,
      fileUrl: fileUrl || null,
      fileName,
      logoUrl,
      thumbnailUrl,
      detailImages,
      priceKrw,
      affiliateRate,
      affiliateRateUpdatedAt: null,
      affiliateRateChanges: [],
    },
    warnings,
  };
}

/* ────────────────────────────── 상태·노출 ────────────────────────────── */

/** 상품 문안에서 외부 이탈이 잡히면 탈퇴 대신 상품만 숨긴다. */
export function hiddenReasonForCopy(text: string): string | null {
  const scan = scanSellerCopy(text);
  if (scan.signals.includes("banned_word")) return `금칙어 감지(${scan.labels.join(", ")}) — 상품이 자동 숨김 처리되었습니다.`;
  if (HIDE_SIGNALS.some((signal) => scan.signals.includes(signal))) {
    return `외부 이탈 유도 감지(${scan.labels.join(", ")}) — 회원 탈퇴 없이 이 상품만 자동 숨김 처리되었습니다.`;
  }
  return null;
}

export function hiddenReasonForReports(reportCount: number): string | null {
  if (reportCount < REPORT_HIDE_THRESHOLD) return null;
  return `신고 ${reportCount}건 누적 — 자동 숨김 처리되었습니다. 사유를 확인하고 문구를 고친 뒤 다시 공개를 요청해 주세요.`;
}

export type SellerProductVisibility = { status: SellerProductStatus; hiddenReason: string | null };

/** 등록·수정 시 상태를 확정한다(외부 이탈 → 신고 3건 → 공개). */
export function resolveVisibility(input: {
  copy: string;
  reportCount: number;
}): SellerProductVisibility {
  const byCopy = hiddenReasonForCopy(input.copy);
  if (byCopy) return { status: "hidden", hiddenReason: byCopy };
  const byReports = hiddenReasonForReports(input.reportCount);
  if (byReports) return { status: "hidden", hiddenReason: byReports };
  return { status: "live", hiddenReason: null };
}

export function isPublicProduct(product: Pick<SellerProduct, "status">) {
  return product.status === "live";
}

/* ────────────────────────────── 정산 ────────────────────────────── */

/** 판매자 화면의 정산 비교표 행. (입점 수수료 · 제휴 수수료 · 직접/제휴 실수령) */
export function settlementRows(priceKrw: number, affiliateRate: number) {
  const result = settlementComparison(priceKrw, affiliateRate);
  return {
    ...result,
    rows: [
      { label: "판매가(VAT 포함)", value: result.priceKrw, note: "구매자가 결제하는 금액" },
      {
        label: `입점 수수료 ${formatRate(affiliatePolicy.platformFeeRate)}`,
        value: -result.platformFee,
        note: "PG 결제 수수료 포함",
      },
      {
        label: `제휴 마케팅 수수료 ${formatRate(result.affiliateRate)}`,
        value: -result.affiliateGross,
        note: result.affiliateRate === 0 ? "제휴 미사용" : "판매자 정산에서 지급",
      },
      { label: "직접 판매 시 실수령", value: result.sellerNetDirect, note: "마케터를 거치지 않은 판매" },
      { label: "제휴 판매 시 실수령", value: result.sellerNetAffiliate, note: "마케터 수수료 차감 후" },
      { label: "마케터 실수령", value: result.affiliateNet, note: `원천징수 ${formatRate(affiliatePolicy.withholdingTaxRate)} 반영` },
    ],
  };
}

/* ────────────────────────────── 슬러그·인기 ────────────────────────────── */

const SLUG_ALPHABET = "abcdefghijklmnopqrstuvwxyz0123456789";

function randomCode(length: number) {
  const bytes = new Uint8Array(length);
  globalThis.crypto.getRandomValues(bytes);
  let out = "";
  for (const byte of bytes) out += SLUG_ALPHABET[byte % SLUG_ALPHABET.length];
  return out;
}

/** 제목에서 사람이 읽을 수 있는 슬러그를 만든다. 한글 제목은 짧은 코드로 대체한다. */
export function createSellerSlug(title: string, now: Date = new Date()) {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  if (base.length >= 3) return `${base}-${randomCode(4)}`;
  const y = String(now.getFullYear()).slice(2);
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `p-${y}${m}${d}-${randomCode(5)}`;
}

/** 인기 점수: 다운로드·구매·후기를 가중 합산(0~100). */
export function popularityScore(input: {
  downloadCount: number;
  purchaseCount: number;
  reviewCount: number;
  ratingSum: number;
}) {
  const downloads = Math.min(40, Math.round(Math.log1p(Math.max(0, input.downloadCount)) * 8));
  const purchases = Math.min(40, Math.round(Math.log1p(Math.max(0, input.purchaseCount)) * 10));
  const reviews = Math.min(20, Math.max(0, input.reviewCount) * 2);
  const rating = input.reviewCount > 0 ? (input.ratingSum / input.reviewCount / 5) * 10 : 0;
  return Math.min(100, downloads + purchases + reviews + Math.round(rating));
}

/** 신상품 뉴스 글의 해시태그(화면에 그대로 보이는 회색 칩). */
export function sellerProductHashtags(product: Pick<SellerProduct, "title" | "category" | "priceKrw">) {
  const words = product.title
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter((word) => word.length >= 2)
    .slice(0, 3);
  return Array.from(
    new Set([
      "신상품",
      "비자이토스토어",
      sellerCategoryLabel(product.category),
      product.priceKrw === 0 ? "무료" : "유료",
      ...words,
    ]),
  ).slice(0, 7);
}

/* ────────────────────────────── 후기 ────────────────────────────── */

export type SellerReview = {
  id: string;
  productSlug: string;
  buyerName: string;
  buyerEmail: string;
  rating: number;
  body: string;
  /** 실제 구매·다운로드로 확인된 후기만 저장한다. */
  verified: true;
  createdAt: string;
};

export type ReviewInput = { rating?: unknown; body?: unknown; buyerName?: unknown; buyerEmail?: unknown };

export type ReviewResult =
  | { ok: true; value: { rating: number; body: string; buyerName: string; buyerEmail: string } }
  | { ok: false; error: "invalid_rating" | "invalid_body" | "invalid_name" | "invalid_email"; message: string };

export function normalizeReview(input: ReviewInput): ReviewResult {
  const ratingRaw = typeof input.rating === "number" ? input.rating : Number(input.rating);
  const rating = Number.isFinite(ratingRaw) ? Math.round(ratingRaw) : 0;
  if (rating < 1 || rating > 5) {
    return { ok: false, error: "invalid_rating", message: "별점은 1~5점으로 남겨 주세요." };
  }
  const body = typeof input.body === "string" ? input.body.trim().slice(0, 1_000) : "";
  if (body.length < 5) {
    return { ok: false, error: "invalid_body", message: "후기는 5자 이상 적어 주세요." };
  }
  const buyerName = typeof input.buyerName === "string" ? input.buyerName.trim().slice(0, 40) : "";
  if (buyerName.length < 1) {
    return { ok: false, error: "invalid_name", message: "이름을 입력해 주세요." };
  }
  const buyerEmail = typeof input.buyerEmail === "string" ? input.buyerEmail.trim().toLowerCase() : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(buyerEmail)) {
    return { ok: false, error: "invalid_email", message: "후기 작성에 사용한 결제·다운로드 이메일을 입력해 주세요." };
  }
  const masked = maskContactInfo(body);
  return { ok: true, value: { rating, body: masked.text, buyerName, buyerEmail } };
}

export function averageRating(reviews: readonly Pick<SellerReview, "rating">[]) {
  if (reviews.length === 0) return null;
  const sum = reviews.reduce((total, review) => total + review.rating, 0);
  return Math.round((sum / reviews.length) * 10) / 10;
}

/* ────────────────────────────── 문의 스레드 ────────────────────────────── */

export type SellerInquiryThread = {
  id: string;
  productSlug: string;
  productTitle: string;
  sellerEmail: string;
  buyerName: string;
  buyerEmail: string;
  status: "open" | "closed";
  createdAt: string;
  updatedAt: string;
};

export type SellerInquiryMessage = {
  id: string;
  threadId: string;
  /** seller: 판매자 · buyer: 구매자/방문자 */
  role: "seller" | "buyer";
  body: string;
  masked: readonly SafetySignal[];
  createdAt: string;
};

export type InquiryInput = {
  productSlug?: unknown;
  productTitle?: unknown;
  sellerEmail?: unknown;
  buyerName?: unknown;
  buyerEmail?: unknown;
  body?: unknown;
};

export type InquiryResult =
  | {
      ok: true;
      value: {
        productSlug: string;
        productTitle: string;
        sellerEmail: string;
        buyerName: string;
        buyerEmail: string;
        /** 마스킹된 첫 문의 내용 */
        body: string;
        masked: readonly SafetySignal[];
      };
    }
  | { ok: false; error: "invalid_name" | "invalid_email" | "invalid_body" | "product_required"; message: string };

export function normalizeInquiry(input: InquiryInput): InquiryResult {
  const productSlug = typeof input.productSlug === "string" ? input.productSlug.trim().slice(0, 120) : "";
  if (!productSlug) return { ok: false, error: "product_required", message: "문의할 상품을 찾을 수 없습니다." };
  const productTitle = typeof input.productTitle === "string" ? input.productTitle.trim().slice(0, 120) : productSlug;
  const sellerEmail = typeof input.sellerEmail === "string" ? input.sellerEmail.trim().toLowerCase() : "";
  const buyerName = typeof input.buyerName === "string" ? input.buyerName.trim().slice(0, 40) : "";
  if (buyerName.length < 1) return { ok: false, error: "invalid_name", message: "이름을 입력해 주세요." };
  const buyerEmail = typeof input.buyerEmail === "string" ? input.buyerEmail.trim().toLowerCase() : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(buyerEmail)) {
    return { ok: false, error: "invalid_email", message: "답변받을 이메일 주소를 정확히 입력해 주세요." };
  }
  const body = typeof input.body === "string" ? input.body.trim().slice(0, 2_000) : "";
  if (body.length < 2) return { ok: false, error: "invalid_body", message: "문의 내용을 2자 이상 적어 주세요." };
  const masked = maskContactInfo(body);
  return {
    ok: true,
    value: { productSlug, productTitle, sellerEmail, buyerName, buyerEmail, body: masked.text, masked: masked.masked },
  };
}

export function normalizeMessageBody(body: unknown): { ok: true; text: string; masked: readonly SafetySignal[] } | { ok: false; message: string } {
  const raw = typeof body === "string" ? body.trim().slice(0, 2_000) : "";
  if (raw.length < 1) return { ok: false, message: "메시지를 입력해 주세요." };
  const masked = maskContactInfo(raw);
  return { ok: true, text: masked.text, masked: masked.masked };
}
