/*
 * 강의 타이머 오프라인 서비스 워커 — 범위: /timer/ (2027-01-01)
 *
 *  · 강당 와이파이가 끊겨도 새로고침·재접속까지 버티게 이 화면과 필요한 파일만 담아 둔다.
 *  · 범위가 /timer/ 라서 다른 페이지의 캐시·요청은 건드리지 않는다.
 *  · 페이지 이동은 네트워크 우선(배포하면 새 화면을 바로 받는다) → 실패하면 담아 둔 화면.
 *  · 스타일·스크립트·글꼴·그림은 캐시 우선 → 없으면 받아와 담아 둔다.
 */
const CACHE = "instructor-timer-v1";
const SCOPE = "/timer/";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll([SCOPE]).catch(() => undefined))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE && key.indexOf("instructor-timer-") === 0)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  /* 페이지 이동 — 네트워크 우선, 끊기면 담아 둔 화면 */
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches
              .open(CACHE)
              .then((cache) => cache.put(SCOPE, copy))
              .catch(() => undefined);
          }
          return res;
        })
        .catch(() =>
          caches.match(SCOPE).then((hit) => hit || caches.match(req))
        )
    );
    return;
  }

  /* 스타일·스크립트·글꼴·그림 — 캐시 우선 */
  event.respondWith(
    caches.match(req).then((hit) => {
      if (hit) return hit;
      return fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches
            .open(CACHE)
            .then((cache) => cache.put(req, copy))
            .catch(() => undefined);
        }
        return res;
      });
    })
  );
});
