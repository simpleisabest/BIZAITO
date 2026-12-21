import type { NextConfig } from "next";

/**
 * 2026-12-09: 매거진 카테고리를 5개 디렉토리(/news/ai … /news/life)로 바꿨다.
 * 예전 `?category=` 링크(검색에 남아 있는 주소 포함)는 새 디렉토리로 308 이동한다.
 * 예전 이름: funnel · automation · commerce · ebook · solo
 */
const legacyMagazineCategories: readonly { from: string; to: string }[] = [
  { from: "funnel", to: "marketing" },
  { from: "automation", to: "ai" },
  { from: "commerce", to: "business" },
  { from: "ebook", to: "business" },
  { from: "solo", to: "business" },
];

const magazineDirectories = ["ai", "it", "marketing", "business", "life"] as const;

const nextConfig: NextConfig = {
  // 빌드 메모리 제한(2GB 호스트) — 정적 생성 워커를 1개로 제한해 OOM을 막는다(2026-12-15).
  experimental: { cpus: 1, webpackMemoryOptimizations: true },
  // OpenNext(Cloudflare) 번들용 — standalone 산출물을 만든다.
  output: "standalone",
  // 다국어 공통 엔진(packages/global-i18n-70)은 TS 소스를 그대로 배포한다. Next가 함께 컴파일한다.
  transpilePackages: ["global-i18n-70"],
  // 스토어 다운로드 라우트가 저장소의 전자책 파일을 읽는다. 서버리스 번들에 포함시킨다.
  outputFileTracingIncludes: {
    "/store/download": ["./assets/store/**/*"],
  },
  async redirects() {
    return [
      // 2026-12-22: /ko는 한국어 홈(/)과 같은 내용이라 중복 색인을 막기 위해 홈으로 영구 이동한다.
      {
        source: "/ko",
        destination: "/",
        permanent: true,
      },
      // 2026-12-05: /market과 /store를 /store 하나로 통합했다. 예전 주소는 영구 이동(308)한다.
      {
        source: "/market",
        destination: "/store",
        permanent: true,
      },
      {
        source: "/market/:path*",
        destination: "/store",
        permanent: true,
      },
      // 매거진: 예전 카테고리 쿼리 → 새 디렉토리 화면
      ...legacyMagazineCategories.map((category) => ({
        source: "/news",
        has: [{ type: "query" as const, key: "category", value: category.from }],
        destination: `/news/${category.to}`,
        permanent: true,
      })),
      // 새 디렉토리도 쿼리 대신 정식 주소 하나만 남긴다.
      ...magazineDirectories.map((directory) => ({
        source: "/news",
        has: [{ type: "query" as const, key: "category", value: directory }],
        destination: `/news/${directory}`,
        permanent: true,
      })),
    ];
  },
};

export default nextConfig;
