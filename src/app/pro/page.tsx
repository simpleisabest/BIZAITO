import type { Metadata } from "next";

import { ServicePageShell } from "@/components/service-page-shell";

export const metadata: Metadata = {
  title: "AI 전문가",
  description: "검증된 AI 전문가를 찾고 비즈니스에 필요한 역량과 연결합니다.",
};

export default function ProPage() {
  return (
    <ServicePageShell
      eyebrow="PRO"
      title="AI 전문가"
      description={"검증된 AI 전문가를 찾고\n비즈니스에 필요한 역량과 연결합니다."}
      status="PREVIEW · 검증 전문가 데이터 연결 전"
      statusDescription="등록·승인·검색 Backend가 연결되기 전에는 전문가 자격, 후기 또는 성과를 만들어 표시하지 않습니다."
      actions={[{ href: "/search?category=PRO", label: "공개 전문가 결과 확인", description: "현재 검색 가능한 공개 서비스 범위에서 확인합니다." }, { href: "/opportunity-maker", label: "내 역량의 기회 찾기", description: "경험과 기술을 프로젝트·교육 기회 시작점에 연결합니다." }]}
    />
  );
}
