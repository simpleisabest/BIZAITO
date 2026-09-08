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
      status="PREVIEW · 실제 수강 신청 전"
      statusDescription="과정·수강·진도·평가 데이터는 아직 연결되지 않았습니다. 실제 교육 성과나 자격처럼 표시하지 않습니다."
      actions={[{ href: "/search?q=교육", label: "교육 콘텐츠 찾기", description: "현재 공개된 교육 관련 콘텐츠와 기능을 검색합니다." }, { href: "/pro", label: "전문가 살펴보기", description: "전문가 영역의 현재 준비 상태와 연결 경로를 확인합니다." }]}
    />
  );
}
