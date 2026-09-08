import type { Metadata } from "next";

import { ServicePageShell } from "@/components/service-page-shell";

export const metadata: Metadata = {
  title: "AI 프로젝트",
  description: "기업과 의뢰자를 AI 전문가와 연결하여 실제 프로젝트와 비즈니스 기회를 만듭니다.",
};

export default function ProjectsPage() {
  return (
    <ServicePageShell
      eyebrow="PROJECTS"
      title="AI 프로젝트"
      description={"기업과 의뢰자를 AI 전문가와 연결하여\n실제 프로젝트와 비즈니스 기회를 만듭니다."}
      status="PREVIEW · 계약과 지원 기능 연결 전"
      statusDescription="실제 프로젝트, 발주, 지원, 계약 또는 거래를 생성하지 않습니다. 공개된 시작점만 안내합니다."
      actions={[{ href: "/opportunity-maker", label: "사업기회 찾기", description: "보유한 기술과 경험을 기준으로 적합한 기회 유형을 정리합니다." }, { href: "/customer-maker", label: "의뢰할 고객 문제 정리", description: "누구의 어떤 문제를 해결할지 먼저 확인합니다." }]}
    />
  );
}
