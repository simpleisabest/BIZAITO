import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 스토어 다운로드 라우트가 저장소의 전자책 파일을 읽는다. 서버리스 번들에 포함시킨다.
  outputFileTracingIncludes: {
    "/store/download": ["./assets/store/**/*"],
  },
};

export default nextConfig;
