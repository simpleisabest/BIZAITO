import type { Metadata } from "next";

import { ServicePageShell } from "@/components/service-page-shell";

export const metadata: Metadata = {
  title: "Academy",
  description: "AI를 배우는 것에서 끝나지 않고 실제 비즈니스 역량으로 연결합니다.",
};

export default function AcademyPage() {
  return (
    <ServicePageShell
      eyebrow="ACADEMY"
      title="Academy"
      description={"AI를 배우는 것에서 끝나지 않고\n실제 비즈니스 역량으로 연결합니다."}
      roadmap="향후 LESSON 12~14에서 과정, 수강, 진도, 평가, 완료 처리와 BADGES를 구현할 예정입니다."
    />
  );
}
