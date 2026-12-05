/**
 * 자체 재방문 픽셀의 이벤트 계약.
 *
 * 와이어 이름은 4개 서비스에서 동일하게 쓴다(lower snake). 각 저장소가 이미 쓰는
 * 이벤트 이름은 pixelEventAliases 로 받아 준다.
 */

export const pixelEvents = [
  "page_view",
  "signup_start",
  "signup_complete",
  "cta_click",
  "lead",
  "revisit",
  "retargeting_eligible",
] as const;

export type PixelEventName = (typeof pixelEvents)[number];

/** 저장소별 기존 이벤트 이름 → 공통 픽셀 이벤트. */
export const pixelEventAliases: Readonly<Record<string, PixelEventName>> = Object.freeze({
  PAGE_VIEW: "page_view",
  pageView: "page_view",
  view_landing: "page_view",
  SIGNUP_STARTED: "signup_start",
  signup_started: "signup_start",
  signupStarted: "signup_start",
  SIGNUP_COMPLETED: "signup_complete",
  signup_completed: "signup_complete",
  signupCompleted: "signup_complete",
  CompleteRegistration: "signup_complete",
  CTA_CLICK: "cta_click",
  ctaClick: "cta_click",
  LEAD_STARTED: "lead",
  LEAD_COMPLETED: "lead",
  generate_lead: "lead",
  Lead: "lead",
  RETARGETING_ELIGIBLE: "retargeting_eligible",
  retargetingEligible: "retargeting_eligible",
  revisit_return: "revisit",
});

export function normalizePixelEvent(value: unknown): PixelEventName | null {
  if (typeof value !== "string") return null;
  const name = value.trim();
  if (name.length === 0 || name.length > 64) return null;
  if ((pixelEvents as readonly string[]).includes(name)) return name as PixelEventName;
  return pixelEventAliases[name] ?? null;
}

/** 메타데이터로 받아 주는 키만 남긴다. PII 키는 어떤 형태로도 통과시키지 않는다. */
export const pixelMetadataKeys = [
  "path",
  "route",
  "surface",
  "position",
  "provider",
  "step",
  "variant",
  "locale",
  "source",
  "medium",
  "campaign",
  "referrerHost",
  "consentKind",
] as const;

const pixelMetadataKeySet = new Set<string>(pixelMetadataKeys);

/** 쿼리·해시·개인정보가 섞일 수 있는 URL 조각을 버리고 경로만 남긴다. */
export function normalizePixelPath(value: unknown, fallback = "/"): string {
  if (typeof value !== "string") return fallback;
  const raw = value.trim();
  if (raw.length === 0) return fallback;

  let path = raw;
  try {
    if (/^https?:\/\//i.test(raw)) path = new URL(raw).pathname;
  } catch {
    path = raw;
  }

  const cut = path.split(/[?#]/)[0] ?? fallback;
  const normalized = cut.startsWith("/") ? cut : `/${cut}`;
  return normalized.length > 1 ? normalized.slice(0, 300).replace(/\/+$/, "") || "/" : "/";
}

export function sanitizePixelMetadata(input: unknown): Record<string, string | number | boolean> {
  if (typeof input !== "object" || input === null || Array.isArray(input)) return {};

  const output: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(input as Record<string, unknown>)) {
    if (!pixelMetadataKeySet.has(key)) continue;
    if (key === "path" || key === "route") {
      output[key] = normalizePixelPath(value);
      continue;
    }
    if (typeof value === "string") {
      if (value.length === 0 || value.length > 120) continue;
      output[key] = value;
      continue;
    }
    if (typeof value === "number" && Number.isFinite(value)) {
      output[key] = value;
      continue;
    }
    if (typeof value === "boolean") output[key] = value;
  }
  return output;
}

/** 외부 광고 픽셀 표준 이벤트로 옮길 때 쓴다. */
export function externalPixelEventFor(event: PixelEventName): string {
  switch (event) {
    case "page_view":
      return "PageView";
    case "signup_start":
      return "Lead";
    case "signup_complete":
      return "CompleteRegistration";
    case "lead":
      return "Lead";
    case "cta_click":
      return "ViewContent";
    default:
      return "CustomEvent";
  }
}
