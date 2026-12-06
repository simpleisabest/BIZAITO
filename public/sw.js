/*
 * BIZAITO 서비스 워커 — 설치(Installability) 요건 충족용 최소 패스스루.
 *
 * 대표님 지시(2026-12-06): "/cloudtem 고래 버튼을 누르면 즉시 설치되게 해라."
 * 크롬·엣지·삼성 인터넷은 설치 가능한 사이트에만 `beforeinstallprompt`를 보내는데,
 * 그 조건 중 하나가 "fetch 핸들러가 있는 서비스 워커"다. 그래서 이 파일을 둔다.
 *
 * 캐시는 절대 하지 않는다.
 * - Cache Storage를 쓰지 않고, 모든 요청을 가로채지도 않는다(respondWith 없음).
 * - fetch 리스너는 설치 요건을 채우기 위한 빈 핸들러다.
 *   따라서 오프라인에서 예전 화면이 남거나, 배포 후 낡은 HTML이 뜨는 일이 없다.
 * - 새 워커는 skipWaiting + clients.claim 으로 즉시 교체되어 굳이 기다리지 않는다.
 */

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

/* 설치 가능 조건(Service Worker + fetch 핸들러)만 채운다. 요청은 건드리지 않는다. */
self.addEventListener("fetch", () => {});
