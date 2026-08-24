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
      roadmap="향후 LESSON 09에서 등록, 승인, 목록, 상세, 검색 기능을 구현할 예정입니다."
    />
  );
}
