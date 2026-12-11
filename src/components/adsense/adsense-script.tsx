"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Google AdSense 로더.
 *
 * 2026-12-11 대표님 확정 3분할: 광고는 /news·/blog 같은 콘텐츠 화면에만 싣는다.
 *   - ON : /news, /news/{디렉토리·글}, /blog
 *   - OFF: /store·/salesman365·/enterprise·/neora 등 전환·세일즈 화면(광고가 붙으면 신뢰와 전환이 깨진다)
 *   - 그 밖의 화면(메인 등)은 기존 동작을 유지한다.
 *
 * 서버 렌더 단계에서 경로를 알 수 있도록 클라이언트 컴포넌트로 감싼다.
 * usePathname 값은 SSR에서도 현재 경로로 채워지므로 /neora 응답 HTML에는
 * 애드센스 <script> 태그가 아예 실리지 않는다(크롤러·심사 봇도 광고 없음을 확인).
 */

const ADSENSE_CLIENT = "ca-pub-6775676862232694";
const ADSENSE_SCRIPT_SRC = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`;

/** 광고를 싣지 않는 경로 목록(하위 경로 포함). */
const ADSENSE_EXCLUDED_PATHS = [
  "/neora",
  "/store",
  "/salesman365",
  "/enterprise",
  // 2026-12-12: 12/18 사전 약정 접수(/apply-1218)는 약정서 화면이다. 광고가 붙으면 서명 화면의 신뢰가 깨진다.
  "/apply-1218",
] as const;

export function isAdSenseExcludedPath(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  const path = pathname.split(/[?#]/)[0].replace(/\/+$/, "") || "/";
  return ADSENSE_EXCLUDED_PATHS.some(
    (excluded) => path === excluded || path.startsWith(`${excluded}/`),
  );
}

function hasAdSenseScript(): boolean {
  return Boolean(document.querySelector('script[src*="adsbygoogle.js"]'));
}

/** 같은 탭 SPA 이동으로 이미 로드된 애드센스 스크립트와 광고물을 걷어낸다. */
function removeAdSenseArtifacts(): void {
  document
    .querySelectorAll<HTMLScriptElement>('script[src*="adsbygoogle.js"]')
    .forEach((node) => node.remove());

  document
    .querySelectorAll<HTMLElement>(
      'ins.adsbygoogle, iframe[title="Advertisement"], iframe[id^="google_ads_iframe"], iframe[name^="google_ads_iframe"], iframe[id^="aswift_"]',
    )
    .forEach((node) => node.remove());

  // 자동 광고가 남긴 빈 껍데기(광고 자리)만 정리한다. 본문이나 미디어가 들어 있으면 건드리지 않는다.
  document.querySelectorAll<HTMLElement>(".google-auto-placed").forEach((node) => {
    const keepsContent =
      node.textContent?.trim() || node.querySelector("img, picture, video, svg");
    if (!keepsContent) node.remove();
  });
}

/** 광고를 싣는 화면으로 돌아왔을 때 로더가 없으면 다시 붙인다. */
function ensureAdSenseScript(): void {
  if (hasAdSenseScript()) return;
  const script = document.createElement("script");
  script.async = true;
  script.src = ADSENSE_SCRIPT_SRC;
  script.crossOrigin = "anonymous";
  document.head.appendChild(script);
}

export function AdSenseScript() {
  const excluded = isAdSenseExcludedPath(usePathname());

  useEffect(() => {
    if (!excluded) {
      ensureAdSenseScript();
      return;
    }

    // 같은 탭 안에서 넘어온 경우에만 광고가 이미 깔려 있다. 지울 게 있을 때만 감시자를 붙인다.
    const hadAds =
      hasAdSenseScript() ||
      document.querySelector(
        'ins.adsbygoogle, iframe[title="Advertisement"], iframe[id^="google_ads_iframe"]',
      ) !== null;
    removeAdSenseArtifacts();
    if (!hadAds) return;

    // 스크립트가 이미 실행된 뒤에는 광고가 늦게 끼여들 수 있다.
    // /neora 에 머무는 동안은 새로 생기는 광고물을 계속 걷어낸다.
    const observer = new MutationObserver(() => removeAdSenseArtifacts());
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [excluded]);

  if (excluded) return null;

  return (
    <script
      async
      src={ADSENSE_SCRIPT_SRC}
      crossOrigin="anonymous"
    />
  );
}
