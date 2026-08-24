import type { Metadata } from "next";

import { ServicePageShell } from "@/components/service-page-shell";

export const metadata: Metadata = {
  title: "AI 뉴스",
  description: "AI와 비즈니스의 중요한 변화와 실무에 필요한 정보를 확인합니다.",
};

export default function NewsPage() {
  return (
    <ServicePageShell
      eyebrow="NEWS"
      title="AI 뉴스"
      description={"AI와 비즈니스의 중요한 변화와\n실무에 필요한 정보를 확인합니다."}
      roadmap="향후 LESSON 11에서 등록, 출처, 작성자, 수정 이력, 목록, 상세 기능을 구현할 예정입니다."
    />
  );
}
