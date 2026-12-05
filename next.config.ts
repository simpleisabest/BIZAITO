import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 70개국어 공통 엔진(packages/global-i18n-70)은 TS 소스를 그대로 배포한다. Next가 함께 컴파일한다.
  transpilePackages: ["global-i18n-70"],
  // 스토어 다운로드 라우트가 저장소의 전자책 파일을 읽는다. 서버리스 번들에 포함시킨다.
  outputFileTracingIncludes: {
    "/store/download": ["./assets/store/**/*"],
  },
  // 2026-12-05: /market과 /store를 /store 하나로 통합했다. 예전 주소는 영구 이동(308)한다.
  async redirects() {
    return [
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
    ];
  },
};

export default nextConfig;
