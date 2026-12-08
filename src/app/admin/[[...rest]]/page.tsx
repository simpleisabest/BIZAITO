import { permanentRedirect } from "next/navigation";

/**
 * 예전 커맨드 센터 주소(`/admin`)는 `/command`로 영구 이동한다.
 * (2026-12-08 대표님 지시: 니오라 `neora.bizaito.com/admin`과 헷갈리지 않게
 *  비자이토 총괄 관리 공간의 경로를 `/command` 로 분리)
 *
 * 기존 북마크·메일 링크가 끊기지 않도록 남겨 두는 리다이렉트 전용 라우트다.
 */
export default async function LegacyAdminRedirect({
  params,
}: {
  params: Promise<{ rest?: string[] }>;
}) {
  const { rest } = await params;
  const suffix = rest && rest.length > 0 ? `/${rest.join("/")}` : "";
  permanentRedirect(`/command${suffix}`);
}
