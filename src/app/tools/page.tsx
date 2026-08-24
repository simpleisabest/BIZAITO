import type { Metadata } from "next";

import { ServicePageShell } from "@/components/service-page-shell";

export const metadata: Metadata = {
  title: "AI 도구",
  description: "비즈니스와 업무에 필요한 AI 도구를 발견하고 비교합니다.",
};

export default function ToolsPage() {
  return (
    <ServicePageShell
      eyebrow="TOOLS"
      title="AI 도구"
      description={"비즈니스와 업무에 필요한\nAI 도구를 발견하고 비교합니다."}
      roadmap="향후 LESSON 10에서 등록, 카테고리, 목록, 상세, 검색 기능을 구현할 예정입니다."
    />
  );
}
