/** Command Center 진입 경로 정의. 공개 메인·푸터에는 어떤 경로도 노출하지 않는다. */
export const COMMAND_CENTER_PATHS = {
  pagePrefixes: ["/command", "/sponsor-admin"] as const,
  apiPrefixes: ["/api/admin"] as const,
  loginPath: "/command-center",
};
