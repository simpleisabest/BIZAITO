import type { MetadataRoute } from "next";

/**
 * BIZAITO 웹 앱 매니페스트(PWA).
 *
 * - 홈 화면·바탕화면에 추가했을 때 비자이토 고래 아이콘과 이름이 뜨게 한다.
 * - start_url은 사이트 첫 화면이다. 어떤 화면에서 설치해도 앱은 홈부터 열린다.
 * - 아이콘은 루트 레이아웃 파비콘과 같은 고래 PNG(brand/bizaito-mark-*)를 쓴다.
 * - 서비스 워커(public/sw.js)는 캐시 없이 fetch 패스스루로만 둔다.
 *   캐시를 하지 않으므로 오프라인에 낡은 화면이 남지 않고, 크롬·엣지·삼성 인터넷의
 *   설치 조건(fetch 핸들러가 있는 워커)만 채워 `beforeinstallprompt`가 뜨게 한다.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "BIZAITO — AI 전문 채널 · 디지털 스토어",
    short_name: "BIZAITO",
    description: "AI 뉴스·SaaS·전자책·강의를 한곳에서. 비자이토의 AI 비즈니스 플랫폼.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    lang: "ko",
    dir: "ltr",
    background_color: "#f7f9fc",
    theme_color: "#123a8c",
    categories: ["business", "shopping", "news"],
    icons: [
      { src: "/brand/bizaito-mark-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/brand/bizaito-mark-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/brand/bizaito-mark-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
