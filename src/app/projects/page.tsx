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
      roadmap="향후 LESSON 15에서 등록, 목록, 상세, 전문가 지원 또는 연결 기능을 구현할 예정입니다."
    />
  );
}
