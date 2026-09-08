import type { Metadata } from "next";

import { ServicePageShell } from "@/components/service-page-shell";

export const metadata: Metadata = {
  title: "PHYSICAL AI",
  description: "BIZAITO Physical AI and intelligent device ecosystem foundation",
};

export default function PhysicalAiPage() {
  return (
    <ServicePageShell
      eyebrow="BIZAITO PHYSICAL AI"
      title="현실 세계에서 작동하는 AI"
      description="Robotics, Humanoid, Drone, Autonomous Systems, Smart Factory, AI Devices, Sensors, Edge AI와 Industrial Automation을 연결하는 BIZAITO Physical AI 축입니다."
      status="PREVIEW · 제품과 파트너 연결 전"
      statusDescription="Physical AI 제품·파트너·데이터는 아직 연결되지 않았습니다. 검증되지 않은 제품 성능이나 사업 성과를 표시하지 않습니다."
      actions={[{ href: "/news", label: "Physical AI 정보 보기", description: "공개 콘텐츠에서 개념과 산업 정보를 먼저 확인합니다." }, { href: "/opportunity-maker", label: "내 기술의 기회 찾기", description: "보유한 기술을 프로젝트·교육·컨설팅 시작점과 연결합니다." }]}
    />
  );
}
