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
      roadmap="Physical AI 제품·파트너·데이터 연결은 단계적으로 준비됩니다. 현재는 사업 영역과 운영 구조를 정의하는 foundation preview입니다."
    />
  );
}
