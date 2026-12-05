/**
 * 외부 광고 픽셀(Meta Pixel · GA4) 슬롯.
 *
 * - `NEXT_PUBLIC_META_PIXEL_ID` / `NEXT_PUBLIC_GA_ID` 가 설정된 경우에만 로드한다.
 * - 설정이 없으면 조용히 비활성으로 남는다(오류 없음).
 * - 동의(광고=Meta, 분석=GA4)가 없으면 스크립트를 만들지 않는다. 로드 전 동의 확인이 원칙이다.
 */

import type { PixelConsentState } from "./consent";
import type { PixelEventName } from "./events";

type PixelWindow = Window & {
  fbq?: (...args: unknown[]) => void;
  gtag?: (...args: unknown[]) => void;
  dataLayer?: unknown[];
  __pixelExternalLoaded?: { meta?: string; ga4?: string };
};

export type ExternalPixelConfig = Readonly<{ meta: string | null; ga4: string | null }>;

/**
 * GA4 property for bizaito.com. The measurement id ships with the app so the
 * analytics stream is connected without extra deployment configuration; the
 * loader still refuses to create a script until the visitor consents to
 * analytics (fail-closed, see ./consent).
 */
export const SITE_GA4_MEASUREMENT_ID = "G-PNS7S2W46P";

export function externalPixelConfig(
  metaValue: string | undefined = process.env.NEXT_PUBLIC_META_PIXEL_ID,
  gaValue: string | undefined = process.env.NEXT_PUBLIC_GA_ID,
): ExternalPixelConfig {
  const meta = (metaValue ?? "").trim();
  const ga4 = (gaValue ?? "").trim();
  return Object.freeze({
    meta: /^\d{6,20}$/.test(meta) ? meta : null,
    ga4: /^(G|UA)-[A-Z0-9]{4,20}(-\d{1,3})?$/.test(ga4) ? ga4 : null,
  });
}

function pixelWindow(): PixelWindow | null {
  return typeof window === "undefined" ? null : (window as PixelWindow);
}

function injectScript(id: string, src: string): void {
  if (typeof document === "undefined" || document.getElementById(id)) return;
  const script = document.createElement("script");
  script.id = id;
  script.async = true;
  script.src = src;
  document.head.appendChild(script);
}

function ensureMeta(config: ExternalPixelConfig): boolean {
  const target = pixelWindow();
  if (!target || !config.meta) return false;
  const loaded = (target.__pixelExternalLoaded ??= {});
  if (loaded.meta === config.meta) return true;

  if (typeof target.fbq !== "function") {
    const queue: unknown[][] = [];
    const fbq = (...args: unknown[]) => {
      queue.push(args);
    };
    (fbq as unknown as { queue: unknown[][] }).queue = queue;
    target.fbq = fbq;
    injectScript("px-meta-pixel", "https://connect.facebook.net/en_US/fbevents.js");
  }

  target.fbq("init", config.meta);
  loaded.meta = config.meta;
  return true;
}

function ensureGa4(config: ExternalPixelConfig): boolean {
  const target = pixelWindow();
  if (!target || !config.ga4) return false;
  const loaded = (target.__pixelExternalLoaded ??= {});
  if (loaded.ga4 === config.ga4) return true;

  target.dataLayer = target.dataLayer ?? [];
  if (typeof target.gtag !== "function") {
    target.gtag = (...args: unknown[]) => {
      target.dataLayer?.push(args);
    };
  }
  target.gtag("js", new Date());
  target.gtag("config", config.ga4, { send_page_view: false });
  injectScript("px-ga4", `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(config.ga4)}`);
  loaded.ga4 = config.ga4;
  return true;
}

/** 사이트 기본값(GA4)까지 포함한 실제 설정. 동의 판단은 호출부가 한다. */
export function resolvedExternalPixelConfig(
  metaValue: string | undefined = process.env.NEXT_PUBLIC_META_PIXEL_ID,
  gaValue: string | undefined = process.env.NEXT_PUBLIC_GA_ID,
): ExternalPixelConfig {
  const config = externalPixelConfig(metaValue, gaValue);
  return Object.freeze({ meta: config.meta, ga4: config.ga4 ?? SITE_GA4_MEASUREMENT_ID });
}

/** 동의 상태에 맞는 외부 픽셀만 준비한다. 동의가 없으면 아무것도 로드하지 않는다. */
export function loadExternalPixels(consent: PixelConsentState): ExternalPixelConfig {
  const config = resolvedExternalPixelConfig();
  if (consent.advertising) ensureMeta(config);
  if (consent.analytics) ensureGa4(config);
  return config;
}

const ga4EventNames: Readonly<Record<PixelEventName, string>> = Object.freeze({
  page_view: "page_view",
  signup_start: "begin_signup",
  signup_complete: "sign_up",
  cta_click: "select_content",
  lead: "generate_lead",
  revisit: "revisit",
  retargeting_eligible: "retargeting_eligible",
});

/** 표준 이벤트를 동의된 외부 픽셀로만 보낸다. */
export function trackExternalPixel(event: PixelEventName, path: string, consent: PixelConsentState): void {
  const target = pixelWindow();
  if (!target) return;
  const config = resolvedExternalPixelConfig();

  if (consent.advertising && config.meta && typeof target.fbq === "function") {
    target.fbq("track", event === "signup_complete" ? "CompleteRegistration" : event === "signup_start" || event === "lead" ? "Lead" : event === "page_view" ? "PageView" : "ViewContent", { path });
  }

  if (consent.analytics && config.ga4 && typeof target.gtag === "function") {
    target.gtag("event", ga4EventNames[event], { page_path: path });
  }
}
