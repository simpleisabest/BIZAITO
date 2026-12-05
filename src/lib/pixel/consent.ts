/**
 * 재방문 추적 픽셀 동의 모델.
 *
 * - 동의는 서버가 발급하는 first-party 쿠키에만 기록한다(httpOnly).
 * - 쿠키가 없거나 값이 깨졌거나 알 수 없는 형태면 모든 목적이 거부된 것으로 본다(Fail-Closed).
 * - 목적별 의미
 *   analytics   : 익명 방문자의 재방문을 같은 불투명 ID로 이어 세는 것
 *   advertising : 자사 재방문 리타게팅 대상 포함, 외부 광고 픽셀(Meta) 전송
 *   marketing   : 재방문 알림·마케팅 메시지 발송 대상 포함
 */

export const pixelConsentKinds = ["analytics", "advertising", "marketing"] as const;
export type PixelConsentKind = (typeof pixelConsentKinds)[number];

export type PixelConsentState = Readonly<Record<PixelConsentKind, boolean>>;

export const PIXEL_CONSENT_COOKIE = "px_consent";
export const PIXEL_VISITOR_COOKIE = "px_vid";
export const PIXEL_CONSENT_MAX_AGE = 60 * 60 * 24 * 180;
export const PIXEL_VISITOR_MAX_AGE = 60 * 60 * 24 * 395;

export const deniedPixelConsent: PixelConsentState = Object.freeze({
  analytics: false,
  advertising: false,
  marketing: false,
});

export type PixelEligibility = Readonly<{
  consent: PixelConsentState;
  /** 익명 집계를 넘어 불투명 방문자 ID로 재방문을 이어도 되는가. */
  identified: boolean;
  /** 자사 재방문 리타게팅 대상에 넣어도 되는가. */
  retargetingEligible: boolean;
  /** 재방문 알림·마케팅 메시지 발송 대상에 넣어도 되는가. */
  messagingEligible: boolean;
}>;

/** 쿠키 문자열을 동의 상태로 읽는다. 해석할 수 없으면 전부 거부다. */
export function parsePixelConsent(raw: string | string[] | undefined | null): PixelConsentState {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (typeof value !== "string" || value.length === 0 || value.length > 512) {
    return deniedPixelConsent;
  }

  let decoded = value;
  if (value.startsWith("%")) {
    try {
      decoded = decodeURIComponent(value);
    } catch {
      return deniedPixelConsent;
    }
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(decoded);
  } catch {
    return deniedPixelConsent;
  }

  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    return deniedPixelConsent;
  }

  const record = parsed as Record<string, unknown>;
  return Object.freeze({
    analytics: record.analytics === true,
    advertising: record.advertising === true,
    marketing: record.marketing === true,
  });
}

/** 쿠키에 저장할 형태로 직렬화한다. true 만 남기고 나머지는 명시적 거부로 저장한다. */
export function serializePixelConsent(state: Partial<Record<PixelConsentKind, unknown>>): string {
  const normalized = {
    analytics: state.analytics === true,
    advertising: state.advertising === true,
    marketing: state.marketing === true,
  };
  return JSON.stringify(normalized);
}

export function evaluatePixelEligibility(state: PixelConsentState): PixelEligibility {
  const identified = state.analytics || state.advertising || state.marketing;
  return Object.freeze({
    consent: state,
    identified,
    retargetingEligible: state.advertising && state.marketing,
    messagingEligible: state.marketing,
  });
}

/** 동의가 하나도 없으면 개인 식별도 리타게팅도 하지 않는다. */
export function isPixelIdentified(state: PixelConsentState): boolean {
  return evaluatePixelEligibility(state).identified;
}

/** 로그·응답에 절대 담지 않아야 하는 키(이메일·전화·이름·IP 등). */
export const forbiddenPixelKeys = [
  "email",
  "e-mail",
  "mail",
  "phone",
  "tel",
  "mobile",
  "name",
  "username",
  "userid",
  "userId",
  "visitorId",
  "ip",
  "address",
  "token",
  "password",
  "session",
  "cookie",
] as const;
