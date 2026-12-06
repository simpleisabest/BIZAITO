import type { MetadataRoute } from "next";

/**
 * BIZAITO 웹 앱 매니페스트(PWA).
 *
 * - 홈 화면·바탕화면에 추가했을 때 비자이토 고래 아이콘과 이름이 뜨게 한다.
 * - start_url은 사이트 첫 화면이다. 어떤 화면에서 설치해도 앱은 홈부터 열린다.
 * - 아이콘은 루트 레이아웃 파비콘과 같은 고래 PNG(brand/bizaito-mark-*)를 쓴다.
 * - 서비스 워커는 두지 않는다(오프라인 캐시로 잘못된 화면이 남는 위험을 피한다).
 *   그래서 일부 브라우저는 자동 설치 창 대신 "홈 화면에 추가" 안내를 보여 준다.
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
