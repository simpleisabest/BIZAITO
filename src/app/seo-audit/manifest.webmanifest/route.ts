/**
 * `/seo-audit/manifest.webmanifest` — 진단 도구 전용 PWA 매니페스트.
 *
 * 2026-12-10 대표님 지시
 *  - 홈 화면에 설치하면 3D 노트북·돋보기 아이콘과 "홈페이지 진단" 이름으로 뜬다.
 *  - 아이콘은 주신 원본의 바깥 흰 여백을 잘라 꽉 차게(full-bleed) 가공한 것을 쓴다
 *    (안드로이드 홈 화면에서 흰 테두리가 겹쳐 보이지 않게).
 *  - start_url 은 /seo-audit — seo.bizaito.com 에서도 www.bizaito.com 에서도 같은 화면이 열린다.
 *  - 초기 경로(/)의 매니페스트는 손대지 않는다(사이트 전체 앱은 비자이토 고래 그대로).
 */
const MANIFEST = {
  name: "비자이토 무료 홈페이지 진단",
  short_name: "홈페이지 진단",
  description:
    "주소만 넣으면 5초. 한글 표시·검색 노출·휴대폰 화면·공유 설정을 실제로 확인해 100점 만점 점수와 고칠 점을 알려 드립니다.",
  start_url: "/seo-audit",
  scope: "/",
  display: "standalone",
  orientation: "portrait",
  lang: "ko",
  dir: "ltr",
  background_color: "#f7f9fc",
  theme_color: "#123a8c",
  categories: ["business", "productivity", "utilities"],
  icons: [
    { src: "/seo-audit/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
    { src: "/seo-audit/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    { src: "/seo-audit/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
  ],
} as const;

export function GET() {
  return new Response(JSON.stringify(MANIFEST), {
    headers: {
      "Content-Type": "application/manifest+json; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
      "X-Robots-Tag": "noindex",
    },
  });
}
