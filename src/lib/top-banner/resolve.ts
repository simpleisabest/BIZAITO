import type {
  TopBanner,
  TopBannerInput,
  TopBannerLocale,
  TopBannerPayload,
  TopBannerSlot,
  TopBannerSponsorType,
  TopBannerValidation,
} from "./types";

/**
 * 상단 배너의 순수 규칙.
 *
 * DB·네트워크 없이 계산만 하므로 테스트(`scripts/test-top-banner.mjs`)가
 * 같은 함수를 그대로 검사한다. 저장소(`store.ts`)는 이 결과를 읽고 쓰기만 한다.
 */

const HOST_LABEL = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/i;
const HEX_COLOR = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
const KST_OFFSET_MS = 9 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

const limit = (value: unknown, max: number): string =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

/** 한국 시간 기준 '오늘'의 일련번호. 시간대와 무관하게 하루 한 번만 바뀐다. */
export function kstDayIndex(now: Date = new Date()): number {
  return Math.floor((now.getTime() + KST_OFFSET_MS) / DAY_MS);
}

/** `?lang=en` 같은 값 → 지원 언어. 모르는 값은 한국어로 둔다. */
export function normalizeLang(value: string | null | undefined): TopBannerLocale {
  return typeof value === "string" && value.trim().toLowerCase().startsWith("en") ? "en" : "ko";
}

/** 배너 문구를 그 언어로 바꾼다. 번역이 없으면 원문을 그대로 둔다. */
export function localizeBanner(banner: TopBanner, lang: TopBannerLocale): TopBanner {
  if (lang === "ko") return banner;
  const translation = banner.translations?.[lang];
  if (!translation) return banner;
  return {
    ...banner,
    badge: translation.badge,
    title: translation.title,
    subtitle: translation.subtitle,
    ctaLabel: translation.ctaLabel,
  };
}

/** 기본 로테이션에서 오늘 보여 줄 순번. */
export function rotationIndexFor(now: Date, length: number): number {
  if (length <= 0) return 0;
  const index = kstDayIndex(now) % length;
  return index < 0 ? index + length : index;
}

function parseTime(value: string | null): number | null {
  if (!value) return null;
  const time = Date.parse(value);
  return Number.isFinite(time) ? time : null;
}

/** 게시 기간(시작~종료) 안인가. 시작·종료는 그 시각부터 포함한다. */
export function isBannerInSchedule(
  banner: Pick<TopBanner, "startsAt" | "endsAt">,
  now: Date = new Date(),
): boolean {
  const time = now.getTime();
  const startsAt = parseTime(banner.startsAt);
  const endsAt = parseTime(banner.endsAt);
  if (startsAt !== null && time < startsAt) return false;
  if (endsAt !== null && time >= endsAt) return false;
  return true;
}

/**
 * 지금 띄울 배너를 정한다.
 *
 *  1) 슬롯이 꺼져 있으면 → 아무것도 띄우지 않는다.
 *  2) 직접 지정 배너가 게시 기간 안이면 → 그 배너.
 *  3) 아니면 로테이션(켜져 있을 때)에서 오늘 순번 하나.
 */
export function resolveBanner(
  slot: TopBannerSlot,
  rotation: readonly TopBanner[],
  now: Date = new Date(),
  lang: TopBannerLocale = "ko",
): Pick<TopBannerPayload, "active" | "rotationIndex"> {
  if (!slot.enabled) return { active: null, rotationIndex: null };
  if (isBannerInSchedule(slot.banner, now)) {
    return { active: { ...localizeBanner(slot.banner, lang), active: true }, rotationIndex: null };
  }
  if (!slot.rotationEnabled || rotation.length === 0) {
    return { active: null, rotationIndex: null };
  }
  const index = rotationIndexFor(now, rotation.length);
  return {
    active: { ...localizeBanner(rotation[index], lang), active: true },
    rotationIndex: index,
  };
}

/** #RGB / #RRGGBB → 0~255 RGB. 색이 아니면 null. */
export function parseHexColor(value: string): [number, number, number] | null {
  if (!HEX_COLOR.test(value)) return null;
  const hex = value.slice(1);
  const full =
    hex.length === 3
      ? hex
          .split("")
          .map((c) => c + c)
          .join("")
      : hex;
  return [
    Number.parseInt(full.slice(0, 2), 16),
    Number.parseInt(full.slice(2, 4), 16),
    Number.parseInt(full.slice(4, 6), 16),
  ];
}

function relativeLuminance([r, g, b]: [number, number, number]): number {
  const channel = (value: number) => {
    const c = value / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/** 배경색과 글자색의 대비비(1~21). 색이 아니면 null. */
export function contrastRatio(bgColor: string, textColor: string): number | null {
  const bg = parseHexColor(bgColor);
  const text = parseHexColor(textColor);
  if (!bg || !text) return null;
  const a = relativeLuminance(bg);
  const b = relativeLuminance(text);
  const light = Math.max(a, b);
  const dark = Math.min(a, b);
  return (light + 0.05) / (dark + 0.05);
}

function normalizeDate(value: unknown, label: string, errors: string[]): string | null {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value !== "string") {
    errors.push(`${label} 형식이 올바르지 않습니다.`);
    return null;
  }
  const time = Date.parse(value);
  if (!Number.isFinite(time)) {
    errors.push(`${label} 형식이 올바르지 않습니다.`);
    return null;
  }
  return new Date(time).toISOString();
}

function normalizeHref(value: unknown, errors: string[]): string {
  const raw = typeof value === "string" ? value.trim() : "";
  if (!raw) {
    errors.push("이동 링크를 입력해 주세요.");
    return "";
  }
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    errors.push("이동 링크는 https:// 로 시작하는 주소여야 합니다.");
    return "";
  }
  if (url.protocol !== "https:") {
    errors.push("이동 링크는 https:// 주소만 저장할 수 있습니다.");
    return "";
  }
  if (url.username || url.password) {
    errors.push("이동 링크에 아이디·비밀번호를 넣을 수 없습니다.");
    return "";
  }
  const labels = url.hostname.split(".");
  if (labels.length < 2 || !labels.every((label) => HOST_LABEL.test(label))) {
    errors.push("이동 링크의 도메인을 확인해 주세요.");
    return "";
  }
  return url.toString();
}

function normalizeColor(value: unknown, fallback: string): string {
  return typeof value === "string" && HEX_COLOR.test(value.trim()) ? value.trim() : fallback;
}

/**
 * 커맨드 센터 저장 입력 검증.
 *
 * 화면에서 무엇을 보냈든 여기서 한 번 더 막는다. 저장은 되지만 눈에 띄게 읽기 어려운
 * 색 조합이면 `warnings`로 알려 주고, 값 자체는 저장하지 않는다.
 */
export function validateBannerInput(raw: unknown): TopBannerValidation {
  const errors: string[] = [];
  const warnings: string[] = [];
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, errors: ["저장할 배너 값을 읽지 못했습니다."] };
  }
  const body = raw as Record<string, unknown>;

  const title = limit(body.title, 70);
  if (!title) errors.push("배너 제목을 입력해 주세요.");

  const subtitle = limit(body.subtitle, 90);
  const badge = limit(body.badge, 10);
  const ctaLabel = limit(body.ctaLabel, 16);
  const href = normalizeHref(body.href, errors);

  const sponsorType: TopBannerSponsorType =
    body.sponsorType === "external" ? "external" : "self";

  const bgColor = normalizeColor(body.bgColor, "#101B3C");
  const textColor = normalizeColor(body.textColor, "#FFFFFF");
  if (typeof body.bgColor === "string" && !HEX_COLOR.test(body.bgColor.trim())) {
    errors.push("배경색은 #101B3C 같은 16진수 색상으로 입력해 주세요.");
  }
  if (typeof body.textColor === "string" && !HEX_COLOR.test(body.textColor.trim())) {
    errors.push("글자색은 #FFFFFF 같은 16진수 색상으로 입력해 주세요.");
  }

  const startsAt = normalizeDate(body.startsAt, "시작 시각", errors);
  const endsAt = normalizeDate(body.endsAt, "종료 시각", errors);
  if (startsAt && endsAt && Date.parse(endsAt) <= Date.parse(startsAt)) {
    errors.push("종료 시각은 시작 시각보다 뒤여야 합니다.");
  }

  const ratio = contrastRatio(bgColor, textColor);
  if (ratio !== null && ratio < 4.5) {
    warnings.push(`배경과 글자 대비가 ${ratio.toFixed(2)}:1 로 낮습니다. 4.5:1 이상을 권합니다.`);
  }
  if (sponsorType === "external" && !badge) {
    warnings.push("외부 유료 스폰서 배너는 배지에 AD 표기를 함께 두는 것을 권합니다.");
  }

  if (errors.length > 0) return { ok: false, errors };

  return {
    ok: true,
    warnings,
    value: {
      enabled: body.enabled !== false,
      rotationEnabled: body.rotationEnabled !== false,
      badge,
      title,
      subtitle,
      ctaLabel,
      href,
      bgColor,
      textColor,
      sponsorType,
      startsAt,
      endsAt,
    },
  };
}

/** 저장 입력 → 배너 한 건. */
export function inputToBanner(value: TopBannerInput, id = "custom"): TopBanner {
  return {
    id,
    active: true,
    badge: value.badge,
    title: value.title,
    subtitle: value.subtitle,
    ctaLabel: value.ctaLabel,
    href: value.href,
    bgColor: value.bgColor,
    textColor: value.textColor,
    sponsorType: value.sponsorType,
    startsAt: value.startsAt,
    endsAt: value.endsAt,
  };
}
