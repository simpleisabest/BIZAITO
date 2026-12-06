"use client";

import { useEffect } from "react";

/**
 * 서비스 워커(/sw.js) 등록기.
 *
 * 대표님 지시(2026-12-06): "/cloudtem 고래 버튼을 누르면 즉시 설치되게 해라."
 * - 크롬·엣지·삼성 인터넷은 "fetch 핸들러가 있는 서비스 워커"가 등록된 사이트에서만
 *   `beforeinstallprompt`를 보낸다. 워커가 없으면 설치 창이 뜰 수 없어 안내 모달로 떨어졌다.
 * - 그래서 전역(루트 레이아웃)에서 조용히 등록한다. 실패해도 화면에는 아무 영향이 없다.
 * - 모듈이 로드되는 즉시 등록을 시작해(하이드레이션을 기다리지 않는다) 이벤트가 하루라도 빨리 뜨게 한다.
 * - 워커는 캐시를 하지 않는다(public/sw.js 참고). 등록만 담당한다.
 */

let registrationStarted = false;

function registerServiceWorker() {
  if (typeof window === "undefined") return;
  if (registrationStarted) return;
  if (!("serviceWorker" in navigator)) return;
  // 보안 컨텍스트(https·localhost)에서만 등록된다.
  if (!window.isSecureContext) return;

  registrationStarted = true;
  navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
    // 등록 실패는 설치 버튼이 직접 이동으로 동작하므로 사용자에게 알리지 않는다.
    registrationStarted = false;
  });
}

// 클라이언트 번들이 로드되는 즉시 등록한다(이펙트보다 이르다).
if (typeof window !== "undefined") {
  registerServiceWorker();
}

export function ServiceWorkerRegistrar() {
  useEffect(() => {
    registerServiceWorker();
  }, []);

  return null;
}
